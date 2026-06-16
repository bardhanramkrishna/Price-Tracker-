const { chromium } = require("playwright-extra");
const StealthPlugin = require("playwright-extra-plugin-stealth");

chromium.use(StealthPlugin());

const extractPrice = (text) => {
  if (!text) return null;
  const match = text.replace(/,/g, "").match(/(\d+(\.\d{1,2})?)/);
  return match ? parseFloat(match[1]) : null;
};

const scrapeProduct = async (url) => {
  console.log("[scraper] Attempting to launch Chromium (stealth mode)...");

  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--no-first-run",
        "--no-zygote",
        "--single-process",
      ],
    });
    console.log("[scraper] Chromium launched successfully");
  } catch (launchErr) {
    console.error("[scraper] CHROMIUM LAUNCH FAILED:", launchErr.message);
    throw new Error("Chromium launch failed: " + launchErr.message);
  }

  const page = await browser.newPage({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  });

  // Set extra headers to look more like a real browser
  await page.setExtraHTTPHeaders({
    "Accept-Language": "en-IN,en;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  });

  try {
    console.log("[scraper] Navigating to:", url);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(4000);

    const pageTitle = await page.title();
    console.log("[scraper] Page title after load:", pageTitle);

    // Detect if Amazon served a bot-check page
    const isBotPage =
      pageTitle.includes("Robot Check") ||
      pageTitle.includes("CAPTCHA") ||
      pageTitle === "Amazon.in" ||
      pageTitle === "Amazon.com";

    if (isBotPage) {
      console.log("[scraper] Bot detection page served — Amazon blocked this request");
      throw new Error("Amazon blocked this request (bot detection). Try again later or use a Flipkart URL.");
    }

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

      // ---- IMAGE ----
      let image = getMeta("og:image");
      let imageVia = "og:image";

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
            if (image) { imageVia = `selector: ${sel}`; break; }
          }
        }
      }

      // ---- PRICE ----
      let priceText =
        getMeta("product:price:amount") ||
        getMeta("og:price:amount") ||
        getMeta("twitter:data1");
      let priceVia = "meta tag";

      if (!priceText) {
        const priceSelectors = [
          ".a-price .a-offscreen",
          "span.a-price-whole",
          "div._30jeq7",
          "div.Nx9bqj",
          "[class*='price']",
          "[id*='price']",
          "[data-price]",
        ];
        for (const sel of priceSelectors) {
          const el = document.querySelector(sel);
          if (el && el.innerText && /\d/.test(el.innerText)) {
            priceText = el.innerText;
            priceVia = `selector: ${sel}`;
            break;
          }
        }
      }

      if (!priceText) {
        const priceRegex = /^[₹$]\s?[\d,]+(\.\d{1,2})?$/;
        const candidates = Array.from(
          document.querySelectorAll("div, span, h1, h2, h3")
        ).filter((el) => priceRegex.test(el.innerText?.trim() || ""));
        if (candidates.length > 0) {
          priceText = candidates[0].innerText;
          priceVia = "currency-pattern scan";
        }
      }

      return { title, image, imageVia, priceText, priceVia };
    });

    console.log("\n========== SCRAPER DEBUG ==========");
    console.log("URL:", url);
    console.log("Title:", data.title);
    console.log("Image:", data.image, `(via ${data.imageVia})`);
    console.log("Price text:", JSON.stringify(data.priceText), `(via ${data.priceVia})`);
    console.log("Extracted price:", extractPrice(data.priceText));
    console.log("====================================\n");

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

module.exports = scrapeProduct;