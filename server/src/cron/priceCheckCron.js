const cron = require("node-cron");
const { checkAllPrices } = require("../utils/checkPrices");

// Default: every 6 hours. Override with CRON_SCHEDULE in .env for testing
// (e.g. "*/5 * * * *" runs every 5 minutes)
const startPriceCheckCron = () => {
  const schedule = process.env.CRON_SCHEDULE || "0 */6 * * *";

  cron.schedule(schedule, async () => {
    try {
      await checkAllPrices();
    } catch (err) {
      console.error("[cron] Price check failed:", err.message);
    }
  });

  console.log(`[cron] Price check job scheduled with pattern: ${schedule}`);
};

module.exports = startPriceCheckCron;