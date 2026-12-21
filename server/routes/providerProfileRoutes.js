const express = require("express");
const providerProfileController = require("../controllers/providerProfileController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware, roleMiddleware("provider"));

router.post("/", providerProfileController.createProviderProfile);
router.get("/me", providerProfileController.getMyProviderProfile);
router.put("/", providerProfileController.updateMyProviderProfile);

module.exports = router;
