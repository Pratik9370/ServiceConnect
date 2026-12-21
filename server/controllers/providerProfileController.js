const Category = require("../models/Category");
const ProviderProfile = require("../models/ProviderProfile");

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

const getProfileFields = (body) => ({
  displayName: body.displayName,
  slug: body.slug,
  headline: body.headline,
  bio: body.bio,
  categoryIds: body.categoryIds,
  services: body.services,
  experienceYears: body.experienceYears,
  location: body.location,
  phone: body.phone,
  whatsappPhone: body.whatsappPhone,
  portfolio: body.portfolio,
});

const isCompleteProfile = (profile) =>
  Boolean(
    typeof profile.displayName === "string" &&
      profile.displayName.trim() &&
      typeof profile.slug === "string" &&
      profile.slug.trim() &&
      typeof profile.headline === "string" &&
      profile.headline.trim() &&
      typeof profile.bio === "string" &&
      profile.bio.trim() &&
      Array.isArray(profile.categoryIds) &&
      profile.categoryIds.length > 0 &&
      typeof profile.location?.city === "string" &&
      profile.location.city.trim() &&
      typeof profile.location?.area === "string" &&
      profile.location.area.trim() &&
      typeof profile.phone === "string" &&
      profile.phone.trim(),
  );

const validateProfileFields = (profile, requireAllFields) => {
  const requiredTextFields = ["displayName", "slug", "headline", "bio", "phone"];

  for (const field of requiredTextFields) {
    if (
      (requireAllFields || profile[field] !== undefined) &&
      (typeof profile[field] !== "string" || !profile[field].trim())
    ) {
      return `${field} is required and must be a non-empty string.`;
    }
  }

  if (profile.categoryIds !== undefined) {
    if (
      !Array.isArray(profile.categoryIds) ||
      profile.categoryIds.length === 0 ||
      profile.categoryIds.some((id) => !isValidObjectId(id))
    ) {
      return "categoryIds must contain at least one valid category ID.";
    }
  } else if (requireAllFields) {
    return "At least one category is required.";
  }

  if (profile.location !== undefined || requireAllFields) {
    if (
      !profile.location ||
      typeof profile.location.city !== "string" ||
      !profile.location.city.trim() ||
      typeof profile.location.area !== "string" ||
      !profile.location.area.trim()
    ) {
      return "Location city and area are required.";
    }
  }

  if (
    profile.experienceYears !== undefined &&
    (!Number.isFinite(profile.experienceYears) || profile.experienceYears < 0)
  ) {
    return "experienceYears must be a non-negative number.";
  }

  if (
    profile.services !== undefined &&
    (!Array.isArray(profile.services) ||
      profile.services.some(
        (service) => typeof service !== "string" || !service.trim(),
      ))
  ) {
    return "services must be an array of non-empty strings.";
  }

  if (
    profile.portfolio !== undefined &&
    (!Array.isArray(profile.portfolio) ||
      profile.portfolio.some(
        (item) =>
          !item ||
          typeof item.imageUrl !== "string" ||
          !item.imageUrl.trim() ||
          (item.caption !== undefined && typeof item.caption !== "string"),
      ))
  ) {
    return "portfolio must contain image URLs and optional captions.";
  }

  return null;
};

const validateActiveCategories = async (categoryIds) => {
  if (!categoryIds) {
    return true;
  }

  const activeCategoryIds = await Category.find({
    _id: { $in: categoryIds },
    isActive: true,
  }).distinct("_id");

  return activeCategoryIds.length === categoryIds.length;
};

const createProviderProfile = async (req, res) => {
  try {
    const profileFields = getProfileFields(req.body || {});
    const validationError = validateProfileFields(profileFields, true);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const categoriesAreActive = await validateActiveCategories(
      profileFields.categoryIds,
    );
    if (!categoriesAreActive) {
      return res.status(400).json({
        message: "One or more categories are invalid or inactive.",
      });
    }

    const existingProfile = await ProviderProfile.findOne({
      userId: req.user._id,
    });
    if (existingProfile) {
      return res.status(409).json({
        message: "A provider profile already exists for this account.",
      });
    }

    const profile = await ProviderProfile.create({
      ...profileFields,
      userId: req.user._id,
      isActive: true,
      isComplete: isCompleteProfile(profileFields),
    });

    return res.status(201).json({
      message: "Provider profile created successfully.",
      profile,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A provider profile with this account or slug already exists.",
      });
    }

    console.error("Create provider profile error:", error.message);
    return res.status(500).json({ message: "Unable to create provider profile." });
  }
};

const getMyProviderProfile = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({ userId: req.user._id })
      .populate("categoryIds", "name slug")
      .lean();

    if (!profile) {
      return res.status(404).json({ message: "Provider profile not found." });
    }

    return res.status(200).json({ profile });
  } catch (error) {
    console.error("Get provider profile error:", error.message);
    return res.status(500).json({ message: "Unable to get provider profile." });
  }
};

const updateMyProviderProfile = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({ userId: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: "Provider profile not found." });
    }

    const profileFields = getProfileFields(req.body || {});
    const updateFields = Object.fromEntries(
      Object.entries(profileFields).filter(([, value]) => value !== undefined),
    );

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        message: "Provide at least one profile field to update.",
      });
    }

    const validationError = validateProfileFields(updateFields, false);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (
      updateFields.categoryIds &&
      !(await validateActiveCategories(updateFields.categoryIds))
    ) {
      return res.status(400).json({
        message: "One or more categories are invalid or inactive.",
      });
    }

    profile.set(updateFields);
    profile.isComplete = isCompleteProfile(profile);
    await profile.save();
    await profile.populate("categoryIds", "name slug");

    return res.status(200).json({
      message: "Provider profile updated successfully.",
      profile,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A provider profile with this slug already exists.",
      });
    }

    console.error("Update provider profile error:", error.message);
    return res.status(500).json({ message: "Unable to update provider profile." });
  }
};

module.exports = {
  createProviderProfile,
  getMyProviderProfile,
  updateMyProviderProfile,
};
