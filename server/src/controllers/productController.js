const Product = require("../models/Product");
const PriceHistory = require("../models/PriceHistory");
const scrapeProduct = require("../utils/scraper");
const { checkPricesForUser } = require("../utils/checkPrices");

// ---------------- ADD PRODUCT ----------------
exports.addProduct = async (req, res) => {
  try {
    const { productUrl, targetPrice } = req.body;

    if (!productUrl || !targetPrice) {
      return res.status(400).json({ message: "Product URL and target price are required" });
    }

    if (isNaN(targetPrice) || Number(targetPrice) <= 0) {
      return res.status(400).json({ message: "Target price must be a positive number" });
    }

    let scraped;
    try {
      scraped = await scrapeProduct(productUrl);
    } catch (err) {
      return res.status(400).json({ message: "Could not fetch product details. Please check the URL." });
    }

    const targetReachedNotified =
      scraped.currentPrice !== null && scraped.currentPrice <= Number(targetPrice);

    const product = await Product.create({
      user: req.user._id,
      productUrl,
      targetPrice: Number(targetPrice),
      productName: scraped.productName,
      image: scraped.image,
      currentPrice: scraped.currentPrice,
      lastChecked: new Date(),
      // If the product already starts at/below target, mark as
      // "notified" so we don't immediately spam an email the
      // first time it's checked — the user just set this target
      // themselves and already knows the price.
      targetReachedNotified,
    });

    if (product.currentPrice !== null) {
      await PriceHistory.create({
        product: product._id,
        price: product.currentPrice,
      });
    }

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- GET ALL PRODUCTS FOR USER ----------------
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- UPDATE TARGET PRICE ----------------
exports.updateProduct = async (req, res) => {
  try {
    const { targetPrice } = req.body;

    if (targetPrice === undefined || isNaN(targetPrice) || Number(targetPrice) <= 0) {
      return res.status(400).json({ message: "Target price must be a positive number" });
    }

    const product = await Product.findOne({ _id: req.params.id, user: req.user._id });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.targetPrice = Number(targetPrice);

    // Reset the notification flag so the next check re-evaluates
    // against the NEW target price. This is what makes "raise the
    // target above current price, then Check Now" trigger an alert.
    product.targetReachedNotified = false;

    await product.save();

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- CHECK PRICES NOW (manual trigger) ----------------
exports.checkNow = async (req, res) => {
  try {
    const result = await checkPricesForUser(req.user._id);
    const products = await Product.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ result, products });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- DELETE PRODUCT ----------------
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user._id });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- PRODUCT ANALYTICS ----------------
exports.getProductAnalytics = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, user: req.user._id });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const history = await PriceHistory.find({ product: product._id }).sort({ checkedAt: 1 });

    if (history.length === 0) {
      return res.status(200).json({
        product,
        stats: {
          highest: null,
          lowest: null,
          average: null,
          current: product.currentPrice,
        },
        history: [],
      });
    }

    const prices = history.map((h) => h.price);
    const highest = Math.max(...prices);
    const lowest = Math.min(...prices);
    const average = prices.reduce((sum, p) => sum + p, 0) / prices.length;

    res.status(200).json({
      product,
      stats: {
        highest,
        lowest,
        average: Math.round(average * 100) / 100,
        current: product.currentPrice,
      },
      history: history.map((h) => ({ price: h.price, checkedAt: h.checkedAt })),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};