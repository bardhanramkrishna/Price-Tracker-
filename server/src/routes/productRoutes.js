const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  checkNow,
  getProductAnalytics,
} = require("../controllers/productController");

router.use(protect);

router.post("/", addProduct);
router.get("/", getProducts);
router.post("/check-now", checkNow);
router.get("/:id/analytics", getProductAnalytics);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;