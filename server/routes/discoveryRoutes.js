const express = require("express");
const discoveryController = require("../controllers/discoveryController");

const serviceRouter = express.Router();
const providerRouter = express.Router();

serviceRouter.get("/", discoveryController.getServices);
serviceRouter.get("/:id", discoveryController.getServiceDetails);

providerRouter.get("/", discoveryController.getProviders);
providerRouter.get("/:id", discoveryController.getProviderDetails);

module.exports = {
  serviceRouter,
  providerRouter,
};
