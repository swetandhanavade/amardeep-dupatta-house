import mongoose from "mongoose";

const contentSectionSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      required: true,
      trim: true
    },
    body: {
      type: String,
      required: true,
      trim: true
    }
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    icon: {
      type: String,
      default: "Award",
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    }
  },
  { _id: false }
);

const contentPageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    eyebrow: {
      type: String,
      default: "",
      trim: true
    },
    subtitle: {
      type: String,
      default: "",
      trim: true
    },
    heroImage: {
      type: String,
      default: "",
      trim: true
    },
    content: {
      type: String,
      default: ""
    },
    sections: {
      type: [contentSectionSchema],
      default: []
    },
    highlights: {
      type: [highlightSchema],
      default: []
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("ContentPage", contentPageSchema);
