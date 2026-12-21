const Category = require("../models/Category");

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

const createSlug = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const isObjectBody = (body) =>
  Boolean(body && typeof body === "object" && !Array.isArray(body));

const hasDuplicateCategory = async (name, slug, excludeId) => {
  const query = { $or: [{ name }, { slug }] };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Category.exists(query);
};

const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select("_id name slug description sortOrder")
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return res.status(200).json({ categories });
  } catch (error) {
    console.error("Get categories error:", error.message);
    return res.status(500).json({ message: "Unable to get categories." });
  }
};

const getCategoryDetails = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category ID." });
  }

  try {
    const category = await Category.findOne({
      _id: req.params.id,
      isActive: true,
    })
      .select("_id name slug description sortOrder")
      .lean();

    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.status(200).json({ category });
  } catch (error) {
    console.error("Get category error:", error.message);
    return res.status(500).json({ message: "Unable to get category." });
  }
};

const createCategory = async (req, res) => {
  if (!isObjectBody(req.body)) {
    return res.status(400).json({ message: "A category request body is required." });
  }

  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const description = req.body.description;
  const sortOrder = req.body.sortOrder;

  if (!name) {
    return res.status(400).json({ message: "Category name is required." });
  }

  if (description !== undefined && typeof description !== "string") {
    return res.status(400).json({ message: "Description must be a string." });
  }

  if (
    sortOrder !== undefined &&
    (!Number.isFinite(sortOrder) || sortOrder < 0)
  ) {
    return res.status(400).json({ message: "sortOrder must be a non-negative number." });
  }

  const slug = createSlug(name);
  if (!slug) {
    return res.status(400).json({ message: "Category name cannot create a valid slug." });
  }

  try {
    if (await hasDuplicateCategory(name, slug)) {
      return res.status(409).json({
        message: "A category with this name or slug already exists.",
      });
    }

    const category = await Category.create({
      name,
      slug,
      description,
      sortOrder,
      isActive: true,
    });

    return res.status(201).json({ message: "Category created successfully.", category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A category with this name or slug already exists.",
      });
    }

    console.error("Create category error:", error.message);
    return res.status(500).json({ message: "Unable to create category." });
  }
};

const updateCategory = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category ID." });
  }

  if (!isObjectBody(req.body)) {
    return res.status(400).json({ message: "A category request body is required." });
  }

  const updateFields = {};

  if (req.body.name !== undefined) {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) {
      return res.status(400).json({ message: "Category name must be a non-empty string." });
    }

    updateFields.name = req.body.name.trim();
    updateFields.slug = createSlug(updateFields.name);

    if (!updateFields.slug) {
      return res.status(400).json({ message: "Category name cannot create a valid slug." });
    }
  }

  if (req.body.description !== undefined) {
    if (typeof req.body.description !== "string") {
      return res.status(400).json({ message: "Description must be a string." });
    }

    updateFields.description = req.body.description;
  }

  if (req.body.sortOrder !== undefined) {
    if (!Number.isFinite(req.body.sortOrder) || req.body.sortOrder < 0) {
      return res.status(400).json({ message: "sortOrder must be a non-negative number." });
    }

    updateFields.sortOrder = req.body.sortOrder;
  }

  if (Object.keys(updateFields).length === 0) {
    return res.status(400).json({
      message: "Provide a category name, description, or sortOrder to update.",
    });
  }

  try {
    const existingCategory = await Category.findById(req.params.id);
    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found." });
    }

    if (
      updateFields.name &&
      (await hasDuplicateCategory(
        updateFields.name,
        updateFields.slug,
        req.params.id,
      ))
    ) {
      return res.status(409).json({
        message: "A category with this name or slug already exists.",
      });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true },
    ).select("_id name slug description sortOrder isActive");

    return res.status(200).json({ message: "Category updated successfully.", category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A category with this name or slug already exists.",
      });
    }

    console.error("Update category error:", error.message);
    return res.status(500).json({ message: "Unable to update category." });
  }
};

const updateCategoryStatus = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid category ID." });
  }

  if (!isObjectBody(req.body) || typeof req.body.isActive !== "boolean") {
    return res.status(400).json({ message: "isActive must be a boolean." });
  }

  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: req.body.isActive } },
      { new: true, runValidators: true },
    ).select("_id name slug description sortOrder isActive");

    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.status(200).json({ message: "Category status updated successfully.", category });
  } catch (error) {
    console.error("Update category status error:", error.message);
    return res.status(500).json({ message: "Unable to update category status." });
  }
};

module.exports = {
  getCategories,
  getCategoryDetails,
  createCategory,
  updateCategory,
  updateCategoryStatus,
};
