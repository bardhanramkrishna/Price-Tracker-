const User = require("../models/User");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

// ---------------- SYSTEM STATS ----------------
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalNotifications, emailsSent, targetsReached] =
      await Promise.all([
        User.countDocuments(),
        Product.countDocuments(),
        Notification.countDocuments(),
        Notification.countDocuments({ emailSent: true }),
        Product.countDocuments({ targetReachedNotified: true }),
      ]);

    res.status(200).json({
      totalUsers,
      totalProducts,
      totalNotifications,
      emailsSent,
      targetsReached,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- ALL USERS ----------------
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    // Attach product count per user
    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        const productCount = await Product.countDocuments({ user: user._id });
        return { ...user.toObject(), productCount };
      })
    );

    res.status(200).json(usersWithCounts);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- ALL PRODUCTS ----------------
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ---------------- RECENT NOTIFICATIONS ----------------
exports.getRecentNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate("user", "name email")
      .populate("product", "productName")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};