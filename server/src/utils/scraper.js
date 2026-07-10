const { chromium } = require("playwright");
const axios = require("axios");
const cheerio = require("cheerio");

// ─── Helpers ────────────────────────────────────────────────────────────────



const extractPrice = (text) => {
  if (!text) return null;

  text = text.replace(/[^\d.]/g, "");

  return text ? parseFloat(text) : null;
};
const isAmazonUrl = (url) => {
  try {
    const hostname = new URL(url).hostname;
    return hostname.includes("amazon.") || url.includes("amzn.in");
  } catch {
    return false;
  }
};

// ─── Expand short URLs (amzn.in) ────────────────────────────────────────────

const expandUrl = async (url) => {
  try {
    const response = await axios.get(url, {
      maxRedirects: 5,
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
    });
    const expanded = response.request?.res?.responseUrl || response.config?.url || url;
    console.log("[scraper] Expanded URL:", expanded);
    return expanded;
  } catch (e) {
    console.log("[scraper] Could not expand URL, using original:", e.message);
    return url;
  }
};

// ─── Amazon scraper via ScraperAPI ──────────────────────────────────────────

const scrapeAmazon = async (rawUrl) => {
  const apiKey = process.env.SCRAPER_API_KEY;
  console.log("API Key:", apiKey);
  if (!apiKey) {
    throw new Error("SCRAPER_API_KEY is not set.");
  }

  // Expand amzn.in short URLs
  const url = rawUrl.includes("amzn.in") ? await expandUrl(rawUrl) : rawUrl;

  console.log("[scraper] Using ScraperAPI for Amazon URL...");

  const scraperUrl = `http://api.scraperapi.com?api_key=${apiKey}&url=${encodeURIComponent(url)}&country_code=in`;

  const response = await axios.get(scraperUrl, { timeout: 60000 });
  const html = response.data;
  const $ = cheerio.load(html);

  // Title
  const title =
    $("#productTitle").text().trim() ||
    $("title").text().trim() ||
    "Unnamed Product";

  // Image
  const image =
    $("#landingImage").attr("src") ||
    $("#imgBlkFront").attr("src") ||
    $('meta[property="og:image"]').attr("content") ||
    "";

  // Price — collect all .a-offscreen, use last one (MRP is first, deal price is last)
  // ---------------- ACTUAL AMAZON PRODUCT PRICE ----------------
let priceText = "";

// 1. New Amazon layout (BEST)
priceText =
  $(".priceToPay .a-offscreen").first().text().trim() ||
  $(".apex-pricetopay-value .a-offscreen").first().text().trim() ||
  $(".reinventPricePriceToPayMargin .a-offscreen").first().text().trim();

// 2. Older Amazon layouts
if (!priceText) {
  priceText =
    $("#corePrice_feature_div .a-offscreen").first().text().trim() ||
    $("#corePriceDisplay_desktop_feature_div .a-offscreen")
      .first()
      .text()
      .trim() ||
    $("#apex_desktop .a-offscreen").first().text().trim() ||
    $("#priceblock_ourprice").text().trim() ||
    $("#priceblock_dealprice").text().trim();
}

// 3. Meta fallback
if (!priceText) {
  priceText =
    $('meta[property="product:price:amount"]').attr("content") ||
    $('meta[name="twitter:data1"]').attr("content") ||
    "";
}

// Debug only
const allPrices = [];
$(".a-price .a-offscreen").each((_, el) => {
  allPrices.push($(el).text().trim());
});

  const currentPrice = extractPrice(priceText);

  console.log("\n========== SCRAPER DEBUG (ScraperAPI) ==========");
  console.log("URL:", url);
  console.log("Title:", title);
  console.log("Image:", image ? image.substring(0, 60) + "..." : "null");
  console.log("All prices found:", allPrices);
  console.log("Raw priceText:", JSON.stringify(priceText));
  console.log("Extracted price:", currentPrice);
  console.log("=================================================\n");

  return { productName: title, image, currentPrice };
};

// ─── Generic scraper via Playwright (Flipkart, etc.) ────────────────────────

const scrapeWithPlaywright = async (url) => {
  console.log("[scraper] Using Playwright for non-Amazon URL...");

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    });
  } catch (launchErr) {
    console.error("[scraper] CHROMIUM LAUNCH FAILED:", launchErr.message);
    throw new Error("Chromium launch failed: " + launchErr.message);
  }

  const page = await browser.newPage({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  });

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(3000);

    const data = await page.evaluate(() => {
      const getMeta = (name) => {
        const el =
          document.querySelector(`meta[property="${name}"]`) ||
          document.querySelector(`meta[name="${name}"]`);
        return el ? el.getAttribute("content") : null;
      };

      const title =
        getMeta("og:title") ||
        document.querySelector("title")?.innerText ||
        document.title;

      let image = getMeta("og:image");
      if (!image) {
        const imageSelectors = [
          "#landingImage",
          "#imgBlkFront",
          "img.a-dynamic-image",
          "img._396cs4",
          "img._2r_T1I",
        ];
        for (const sel of imageSelectors) {
          const el = document.querySelector(sel);
          if (el) {
            image = el.getAttribute("src") || el.getAttribute("data-src");
            if (image) break;
          }
        }
      }

      let priceText =
        getMeta("product:price:amount") ||
        getMeta("og:price:amount") ||
        getMeta("twitter:data1");

      if (!priceText) {
        const priceSelectors = [
          // Flipkart — discounted price (has BOTH classes, MRP only has Nx9bqj)
          "div.Nx9bqj._4b5DiR",
          "div.hl05eU div.Nx9bqj",
          "div._30jeq7._16Jk6d",
          // Flipkart fallbacks
          "div._30jeq7",
          "div.Nx9bqj",
          // Amazon fallbacks
          ".a-price .a-offscreen",
          "span.a-price-whole",
          // Generic
          "[class*='price']",
          "[id*='price']",
          "[data-price]",
        ];
        for (const sel of priceSelectors) {
          const el = document.querySelector(sel);
          if (el && el.innerText && /\d/.test(el.innerText)) {
            priceText = el.innerText;
            break;
          }
        }
      }

      if (!priceText) {
        const priceRegex = /^[₹$]\s?[\d,]+(\.\d{1,2})?$/;
        const candidates = Array.from(
          document.querySelectorAll("div, span, h1, h2, h3")
        ).filter((el) => priceRegex.test(el.innerText?.trim() || ""));
        if (candidates.length > 0) priceText = candidates[0].innerText;
      }

      return { title, image, priceText };
    });

    console.log("\n========== SCRAPER DEBUG (Playwright) ==========");
    console.log("URL:", url);
    console.log("Title:", data.title);
    console.log("Image:", data.image);
    console.log("Price text:", JSON.stringify(data.priceText));
    console.log("Extracted price:", extractPrice(data.priceText));
    console.log("================================================\n");

    return {
      productName: data.title?.trim() || "Unnamed Product",
      image: data.image || "",
      currentPrice: extractPrice(data.priceText),
    };
  } finally {
    await browser.close();
    console.log("[scraper] Browser closed");
  }
};

// ─── Main export ─────────────────────────────────────────────────────────────

const scrapeProduct = async (url) => {
  if (isAmazonUrl(url)) {
    return scrapeAmazon(url);
  }
  return scrapeWithPlaywright(url);
};

module.exports = scrapeProduct;