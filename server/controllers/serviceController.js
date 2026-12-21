const mongoose = require("mongoose");
const Category = require("../models/Category");
const ProviderProfile = require("../models/ProviderProfile");
const Service = require("../models/Service");

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

const parsePrice = (price) => {
  if (typeof price === "number") {
    return price;
  }

  if (typeof price === "string" && price.trim()) {
    return Number(price);
  }

  return Number.NaN;
};

const getOwnedService = async (serviceId, providerId) => {
  return Service.findOne({ _id: serviceId, provider: providerId }).populate(
    "category",
    "name slug",
  );
};

const addService = async (req, res) => {
  try {
    const { title, description, category, price, priceType } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !category ||
      price === undefined ||
      !priceType
    ) {
      return res.status(400).json({
        message: "Title, description, category, price, and price type are required.",
      });
    }

    if (!isValidObjectId(category)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const parsedPrice = parsePrice(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: "Price must be a non-negative number." });
    }

    if (!["fixed", "startingFrom"].includes(priceType)) {
      return res.status(400).json({
        message: "Price type must be fixed or startingFrom.",
      });
    }

    const categoryExists = await Category.exists({
      _id: category,
      isActive: true,
    });
    if (!categoryExists) {
      return res.status(400).json({ message: "Category not found or inactive." });
    }

    const providerProfile = await ProviderProfile.findOne({
      userId: req.user._id,
      isActive: true,
      isComplete: true,
    });

    if (!providerProfile) {
      return res.status(400).json({
        message: "Please complete your provider profile before adding services.",
      });
    }

    const service = await Service.create({
      title: title.trim(),
      description: description.trim(),
      category,
      price: parsedPrice,
      priceType,
      provider: req.user._id,
    });

    const populatedService = await Service.findById(service._id).populate(
      "category",
      "name slug",
    );

    return res.status(201).json({
      message: "Service created successfully.",
      service: populatedService,
    });
  } catch (error) {
    console.error("Create service error:", error.message);
    return res.status(500).json({ message: "Unable to create service." });
  }
};

const getMyServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user._id })
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({ services });
  } catch (error) {
    console.error("Get services error:", error.message);
    return res.status(500).json({ message: "Unable to get services." });
  }
};

const getServiceDetails = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const service = await getOwnedService(req.params.id, req.user._id);
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    return res.status(200).json({ service });
  } catch (error) {
    console.error("Get service details error:", error.message);
    return res.status(500).json({ message: "Unable to get service details." });
  }
};

const updateService = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const service = await Service.findOne({
      _id: req.params.id,
      provider: req.user._id,
    });
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    const { title, description, category, price, priceType } = req.body || {};
    if (
      title === undefined &&
      description === undefined &&
      category === undefined &&
      price === undefined &&
      priceType === undefined
    ) {
      return res.status(400).json({ message: "Provide at least one field to update." });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ message: "Title cannot be empty." });
      }
      service.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({ message: "Description cannot be empty." });
      }
      service.description = description.trim();
    }

    if (category !== undefined) {
      if (!isValidObjectId(category)) {
        return res.status(400).json({ message: "Invalid category ID." });
      }

      const categoryExists = await Category.exists({
        _id: category,
        isActive: true,
      });
      if (!categoryExists) {
        return res.status(400).json({ message: "Category not found or inactive." });
      }
      service.category = category;
    }

    if (price !== undefined) {
      const parsedPrice = parsePrice(price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: "Price must be a non-negative number." });
      }
      service.price = parsedPrice;
    }

    if (priceType !== undefined) {
      if (!["fixed", "startingFrom"].includes(priceType)) {
        return res.status(400).json({
          message: "Price type must be fixed or startingFrom.",
        });
      }
      service.priceType = priceType;
    }

    await service.save();
    await service.populate("category", "name slug");

    return res.status(200).json({
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    console.error("Update service error:", error.message);
    return res.status(500).json({ message: "Unable to update service." });
  }
};

const deleteService = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      provider: req.user._id,
    });
    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    return res.status(200).json({ message: "Service deleted successfully." });
  } catch (error) {
    console.error("Delete service error:", error.message);
    return res.status(500).json({ message: "Unable to delete service." });
  }
};

module.exports = {
  addService,
  getMyServices,
  getServiceDetails,
  updateService,
  deleteService,
};
