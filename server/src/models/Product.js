const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productUrl: {
      type: String,
      required: true,
    },
    productName: {
      type: String,
      default: "Unnamed Product",
    },
    image: {
      type: String,
      default: "",
    },
    currentPrice: {
      type: Number,
      default: null,
    },
    targetPrice: {
      type: Number,
      required: true,
    },
    // NEW: tracks whether we've already sent an alert for the
    // current "price <= target" state, so we don't spam repeated
    // emails on every cron run, but DO re-fire if the target is
    // raised/lowered later.
    targetReachedNotified: {
      type: Boolean,
      default: false,
    },
    lastChecked: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);