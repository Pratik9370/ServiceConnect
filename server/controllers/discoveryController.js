const Category = require("../models/Category");
const ProviderProfile = require("../models/ProviderProfile");
const Service = require("../models/Service");
const User = require("../models/User");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;

const isValidObjectId = (id) =>
  typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getSearchExpression = (value, fieldName) => {
  if (value === undefined) {
    return { expression: null };
  }

  if (typeof value !== "string" || value.length > MAX_SEARCH_LENGTH) {
    return { error: `${fieldName} must be ${MAX_SEARCH_LENGTH} characters or fewer.` };
  }

  const search = value.trim();
  return {
    expression: search ? new RegExp(escapeRegex(search), "i") : null,
  };
};

const getLocationFilter = (location) => {
  const result = getSearchExpression(location, "Location");
  if (result.error) {
    return result;
  }

  return {
    expression: result.expression
      ? {
          $or: [
            { "location.city": result.expression },
            { "location.area": result.expression },
          ],
        }
      : null,
  };
};

const getPagination = (query) => {
  const page = query.page === undefined ? DEFAULT_PAGE : Number(query.page);
  const limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MAX_LIMIT
  ) {
    return null;
  }

  return { page, limit, skip: (page - 1) * limit };
};

const activeProviderIds = async () => {
  const profiles = await ProviderProfile.find({
    isComplete: true,
    isActive: true,
  }).select("userId");
  const profileUserIds = profiles.map((profile) => profile.userId);

  return User.find({
    _id: { $in: profileUserIds },
    isActive: true,
    role: "provider",
  }).distinct("_id");
};

const publicServiceFields = [
  "title",
  "description",
  "category",
  "price",
  "priceType",
  "provider",
  "createdAt",
];

const publicProfileFields =
  "userId displayName slug headline bio categoryIds services experienceYears location phone whatsappPhone portfolio";

const toPublicProvider = (profile, name) => {
  const { userId, ...publicProfile } = profile;
  return {
    ...publicProfile,
    categoryIds: profile.categoryIds.filter((category) => category),
    provider: {
      id: userId,
      name,
    },
  };
};

const getServices = async (req, res) => {
  try {
    const pagination = getPagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        message: "Page and limit must be positive integers; limit cannot exceed 50.",
      });
    }

    const query = {};
    const locationFilter = getLocationFilter(req.query.location);
    if (locationFilter.error) {
      return res.status(400).json({ message: locationFilter.error });
    }

    if (req.query.category !== undefined) {
      if (!isValidObjectId(req.query.category)) {
        return res.status(400).json({ message: "Invalid category ID." });
      }

      const activeCategory = await Category.exists({
        _id: req.query.category,
        isActive: true,
      });
      if (!activeCategory) {
        return res.status(404).json({ message: "Category not found." });
      }
      query.category = req.query.category;
    } else {
      const activeCategories = await Category.find({ isActive: true }).distinct(
        "_id",
      );
      query.category = { $in: activeCategories };
    }

    const searchFilter = getSearchExpression(req.query.search, "Search");
    if (searchFilter.error) {
      return res.status(400).json({ message: searchFilter.error });
    }

    const providerIds = await activeProviderIds();
    if (locationFilter.expression) {
      const locationProfiles = await ProviderProfile.find({
        userId: { $in: providerIds },
        isComplete: true,
        isActive: true,
        categoryIds: { $in: await Category.find({ isActive: true }).distinct("_id") },
        ...locationFilter.expression,
      }).select("userId");
      const matchingProviderIds = locationProfiles.map((profile) => profile.userId);
      query.provider = { $in: matchingProviderIds };
    } else {
      query.provider = { $in: providerIds };
    }

    if (searchFilter.expression) {
      query.$or = [
        { title: searchFilter.expression },
        { description: searchFilter.expression },
      ];
    }

    const [services, total] = await Promise.all([
      Service.find(query)
        .select(publicServiceFields.join(" "))
        .populate("category", "name slug")
        .populate({
          path: "provider",
          select: "name",
        })
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Service.countDocuments(query),
    ]);

    const providerIdsOnPage = services
      .map((service) => service.provider?._id)
      .filter(Boolean);
    const providerProfiles = await ProviderProfile.find({
      userId: { $in: providerIdsOnPage },
      isComplete: true,
      isActive: true,
    })
      .select("userId location")
      .lean();
    const locationsByProviderId = new Map(
      providerProfiles.map((profile) => [
        profile.userId.toString(),
        profile.location,
      ]),
    );
    services.forEach((service) => {
      if (service.provider) {
        service.provider.location = locationsByProviderId.get(
          service.provider._id.toString(),
        );
      }
    });

    return res.status(200).json({
      services,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        pages: Math.ceil(total / pagination.limit),
      },
    });
  } catch (error) {
    console.error("Get public services error:", error.message);
    return res.status(500).json({ message: "Unable to get services." });
  }
};

const getServiceDetails = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid service ID." });
    }

    const providerIds = await activeProviderIds();
    const activeCategories = await Category.find({ isActive: true }).distinct(
      "_id",
    );
    const service = await Service.findOne({
      _id: req.params.id,
      provider: { $in: providerIds },
      category: { $in: activeCategories },
    })
      .select(publicServiceFields.join(" "))
      .populate("category", "name slug")
      .populate("provider", "name")
      .lean();

    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    return res.status(200).json({ service });
  } catch (error) {
    console.error("Get public service details error:", error.message);
    return res.status(500).json({ message: "Unable to get service details." });
  }
};

const getProviders = async (req, res) => {
  try {
    const pagination = getPagination(req.query);
    if (!pagination) {
      return res.status(400).json({
        message: "Page and limit must be positive integers; limit cannot exceed 50.",
      });
    }

    const providerIds = await activeProviderIds();
    const activeCategories = await Category.find({ isActive: true }).distinct(
      "_id",
    );
    let matchingProviderIds = providerIds;

    const searchFilter = getSearchExpression(req.query.search, "Search");
    if (searchFilter.error) {
      return res.status(400).json({ message: searchFilter.error });
    }

    const locationFilter = getLocationFilter(req.query.location);
    if (locationFilter.error) {
      return res.status(400).json({ message: locationFilter.error });
    }

    if (searchFilter.expression) {
      matchingProviderIds = await User.find({
        _id: { $in: providerIds },
        name: searchFilter.expression,
      }).distinct("_id");
    }

    const profileQuery = {
      userId: { $in: matchingProviderIds },
      isComplete: true,
      isActive: true,
      categoryIds: { $in: activeCategories },
    };
    if (locationFilter.expression) {
      Object.assign(profileQuery, locationFilter.expression);
    }

    const [profiles, total] = await Promise.all([
      ProviderProfile.find(profileQuery)
        .select(publicProfileFields)
        .populate({
          path: "categoryIds",
          select: "name slug",
          match: { isActive: true },
        })
        .sort({ updatedAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      ProviderProfile.countDocuments(profileQuery),
    ]);

    const userNames = await User.find({
      _id: { $in: profiles.map((profile) => profile.userId) },
    })
      .select("name")
      .lean();
    const namesById = new Map(
      userNames.map((user) => [user._id.toString(), user.name]),
    );

    const providers = profiles.map((profile) =>
      toPublicProvider(profile, namesById.get(profile.userId.toString())),
    );

    return res.status(200).json({
      providers,
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        pages: Math.ceil(total / pagination.limit),
      },
    });
  } catch (error) {
    console.error("Get public providers error:", error.message);
    return res.status(500).json({ message: "Unable to get providers." });
  }
};

const getProviderDetails = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid provider ID." });
    }

    const providerId = req.params.id;
    const activeIds = await activeProviderIds();
    const providerIsActive = activeIds.some(
      (activeId) => activeId.toString() === providerId.toString(),
    );

    if (!providerIsActive) {
      return res.status(404).json({ message: "Provider not found." });
    }

    const activeCategories = await Category.find({ isActive: true }).distinct(
      "_id",
    );
    const [profile, user] = await Promise.all([
      ProviderProfile.findOne({
        userId: providerId,
        isComplete: true,
        isActive: true,
        categoryIds: { $in: activeCategories },
      })
        .select(publicProfileFields)
        .populate({
          path: "categoryIds",
          select: "name slug",
          match: { isActive: true },
        })
        .lean(),
      User.findOne({
        _id: providerId,
        isActive: true,
        role: "provider",
      })
        .select("name")
        .lean(),
    ]);

    if (!profile || !user) {
      return res.status(404).json({ message: "Provider not found." });
    }

    const services = await Service.find({
      provider: providerId,
      category: { $in: activeCategories },
    })
      .select(publicServiceFields.join(" "))
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      provider: {
        ...toPublicProvider(profile, user.name),
      },
      services,
    });
  } catch (error) {
    console.error("Get public provider details error:", error.message);
    return res.status(500).json({ message: "Unable to get provider details." });
  }
};

module.exports = {
  getServices,
  getServiceDetails,
  getProviders,
  getProviderDetails,
};
