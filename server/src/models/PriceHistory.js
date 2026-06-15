const mongoose = require("mongoose");

const priceHistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// Useful for fast lookups when building charts in Phase 5
priceHistorySchema.index({ product: 1, checkedAt: 1 });

module.exports = mongoose.model("PriceHistory", priceHistorySchema);