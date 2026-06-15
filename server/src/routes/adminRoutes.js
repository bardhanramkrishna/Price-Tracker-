const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");
const {
  getStats,
  getAllUsers,
  getAllProducts,
  getRecentNotifications,
} = require("../controllers/adminController");

router.use(protect, isAdmin);

router.get("/stats", getStats);
router.get("/users", getAllUsers);
router.get("/products", getAllProducts);
router.get("/notifications", getRecentNotifications);

module.exports = router;