const express = require("express");
const serviceController = require("../controllers/serviceController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware, roleMiddleware("provider"));

router
  .route("/")
  .post(serviceController.addService)
  .get(serviceController.getMyServices);

router
  .route("/:id")
  .get(serviceController.getServiceDetails)
  .put(serviceController.updateService)
  .delete(serviceController.deleteService);

module.exports = router;
