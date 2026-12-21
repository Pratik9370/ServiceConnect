const mongoose = require("mongoose");

const portfolioItemSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const providerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    categoryIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    services: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      min: 0,
    },
    location: {
      city: {
        type: String,
        required: true,
        trim: true,
      },
      area: {
        type: String,
        required: true,
        trim: true,
      },
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    whatsappPhone: {
      type: String,
      trim: true,
    },
    portfolio: {
      type: [portfolioItemSchema],
      default: [],
    },
    isComplete: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

providerProfileSchema.index({
  isComplete: 1,
  isActive: 1,
  categoryIds: 1,
  "location.city": 1,
  "location.area": 1,
});

module.exports =
  mongoose.models.ProviderProfile ||
  mongoose.model("ProviderProfile", providerProfileSchema);
