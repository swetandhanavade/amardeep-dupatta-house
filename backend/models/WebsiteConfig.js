import mongoose from "mongoose";

const siteSnapshotSchema = new mongoose.Schema(
  {
    theme: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    businessInfo: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    navigation: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    homepageSections: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    }
  },
  { _id: false }
);

const websiteConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "main"
    },
    draft: {
      type: siteSnapshotSchema,
      default: () => ({})
    },
    published: {
      type: siteSnapshotSchema,
      default: () => ({})
    },
    lastDraftSavedAt: {
      type: Date,
      default: Date.now
    },
    lastPublishedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("WebsiteConfig", websiteConfigSchema);
