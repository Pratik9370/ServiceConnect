const express = require("express");
const categoryController = require("../controllers/categoryController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware, roleMiddleware("admin"));
router.post("/", categoryController.createCategory);
router.put("/:id", categoryController.updateCategory);
router.patch("/:id/status", categoryController.updateCategoryStatus);

module.exports = router;
