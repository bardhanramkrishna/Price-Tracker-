const { chromium } = require("playwright");
const fs = require("fs");

const extractPrice = (text) => {
  if (!text) return null;
  const match = text.replace(/,/g, "").match(/(\d+(\.\d{1,2})?)/);
  return match ? parseFloat(match[1]) : null;
};

const scrapeProduct = async (url) => {
  console.log("[scraper] Attempting to launch Chromium...");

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
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  });

  try {
    console.log("[scraper] Navigating to:", url);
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

    // Only write debug files in local dev
    if (process.env.NODE_ENV !== "production") {
      try {
        await page.screenshot({ path: "debug-screenshot.png", fullPage: false });
        fs.writeFileSync("debug-page.html", await page.content());
      } catch (debugErr) {
        console.log("[scraper] Skipped debug file write:", debugErr.message);
      }
    }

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