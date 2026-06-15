const Product = require("../models/Product");
const PriceHistory = require("../models/PriceHistory");
const Notification = require("../models/Notification");
const scrapeProduct = require("./scraper");
const sendEmail = require("./sendEmail");
const { priceDropEmail } = require("./emailTemplates");

// Checks a given list of products and updates prices/history/notifications
const checkProducts = async (products) => {
  let updatedCount = 0;
  let alertsCreated = 0;

  for (const product of products) {
    try {
      const scraped = await scrapeProduct(product.productUrl);
      const newPrice = scraped.currentPrice;

      if (newPrice === null) {
        console.log(`[checkPrices] Could not fetch price for "${product.productName}"`);
        continue;
      }

      // Always log the price point for history/charts
      await PriceHistory.create({
        product: product._id,
        price: newPrice,
      });

      product.currentPrice = newPrice;
      product.lastChecked = new Date();

      const isAtOrBelowTarget = newPrice <= product.targetPrice;

      if (isAtOrBelowTarget && !product.targetReachedNotified) {
        // Price is at/below target AND we haven't alerted for this yet
        product.targetReachedNotified = true;
        await product.save();
        updatedCount++;

        const notification = await Notification.create({
          user: product.user._id,
          product: product._id,
          message: `${product.productName} dropped to ₹${newPrice} — your target was ₹${product.targetPrice}!`,
        });
        alertsCreated++;
        console.log(`[checkPrices] Target reached: ${product.productName} (₹${newPrice})`);

        // Send email alert
        try {
          const html = priceDropEmail({
            userName: product.user.name,
            productName: product.productName,
            image: product.image,
            currentPrice: newPrice,
            targetPrice: product.targetPrice,
            productUrl: product.productUrl,
            dashboardUrl: `${process.env.CLIENT_URL}/dashboard`,
          });

          await sendEmail({
            to: product.user.email,
            subject: `Price Drop Alert: ${product.productName}`,
            html,
          });

          notification.emailSent = true;
          await notification.save();
          console.log(`[checkPrices] Email sent to ${product.user.email}`);
        } catch (emailErr) {
          console.error(`[checkPrices] Failed to send email:`, emailErr.message);
        }
      } else {
        // Either price is above target (reset the flag so a future
        // drop can notify again), or it's still below target but
        // we've already notified once — just save the new price.
        if (!isAtOrBelowTarget) {
          product.targetReachedNotified = false;
        }
        await product.save();
        updatedCount++;
      }
    } catch (err) {
      console.error(`[checkPrices] Error checking "${product.productName}":`, err.message);
    }
  }

  return { checked: products.length, updated: updatedCount, alerts: alertsCreated };
};

// Check every product in the database (used by the cron job)
const checkAllPrices = async () => {
  const products = await Product.find({}).populate("user", "name email");
  console.log(`[checkPrices] Running scheduled check on ${products.length} product(s)...`);
  const result = await checkProducts(products);
  console.log(`[checkPrices] Done. Updated: ${result.updated}, Alerts: ${result.alerts}`);
  return result;
};

// Check only one user's products (used by the "Check Now" button)
const checkPricesForUser = async (userId) => {
  const products = await Product.find({ user: userId }).populate("user", "name email");
  return checkProducts(products);
};

module.exports = { checkAllPrices, checkPricesForUser };