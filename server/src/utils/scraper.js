const { chromium } = require("playwright");
const fs = require("fs");

const extractPrice = (text) => {
  if (!text) return null;
  const match = text.replace(/,/g, "").match(/(\d+(\.\d{1,2})?)/);
  return match ? parseFloat(match[1]) : null;
};

const scrapeProduct = async (url) => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  });

  try {
    // Use "domcontentloaded", NOT "networkidle" — sites like Amazon
    // keep background requests running forever and networkidle
    // would time out.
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

      // ---- IMAGE ----
      let image = getMeta("og:image");
      let imageVia = "og:image";

      if (!image) {
        const imageSelectors = [
          "#landingImage", // Amazon main product image
          "#imgBlkFront", // Amazon (books/some categories)
          "img.a-dynamic-image", // Amazon
          "img._396cs4", // Flipkart
          "img._2r_T1I", // Flipkart (alt layout)
        ];
        for (const sel of imageSelectors) {
          const el = document.querySelector(sel);
          if (el) {
            image = el.getAttribute("src") || el.getAttribute("data-src");
            if (image) {
              imageVia = `selector: ${sel}`;
              break;
            }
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
          ".a-price .a-offscreen", // Amazon
          "span.a-price-whole", // Amazon (older)
          "div._30jeq7", // Flipkart (older layout)
          "div.Nx9bqj", // Flipkart (newer layout)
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
        const candidates = Array.from(document.querySelectorAll("div, span, h1, h2, h3"))
          .filter((el) => priceRegex.test(el.innerText?.trim() || ""));
        if (candidates.length > 0) {
          priceText = candidates[0].innerText;
          priceVia = "currency-pattern scan";
        }
      }

      return { title, image, imageVia, priceText, priceVia };
    });

    // ---- DEBUG OUTPUT ----
    console.log("\n========== SCRAPER DEBUG ==========");
    console.log("URL:", url);
    console.log("Title found:", data.title);
    console.log("Image found:", data.image, `(via ${data.imageVia})`);
    console.log("Raw priceText found:", JSON.stringify(data.priceText), `(via ${data.priceVia})`);
    console.log("Extracted price:", extractPrice(data.priceText));
    console.log("====================================\n");

    // Safe debug file writes — never let this crash the scrape
    try {
      await page.screenshot({ path: "debug-screenshot.png", fullPage: false });
      fs.writeFileSync("debug-page.html", await page.content());
    } catch (debugErr) {
      console.log("[scraper] Skipped debug file write:", debugErr.message);
    }
    // ------------------------------------------------------

    return {
      productName: data.title?.trim() || "Unnamed Product",
      image: data.image || "",
      currentPrice: extractPrice(data.priceText),
    };
  } finally {
    await browser.close();
  }
};

module.exports = scrapeProduct;