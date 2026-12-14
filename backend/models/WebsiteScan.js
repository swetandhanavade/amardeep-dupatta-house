import mongoose from "mongoose";

const pageResultSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    title: { type: String, default: "" },
    status: {
      type: String,
      enum: ["indexed", "failed", "skipped"],
      default: "indexed"
    },
    chunkCount: { type: Number, default: 0 },
    error: { type: String, default: "" },
    scannedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const websiteScanSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["idle", "scanning", "completed", "failed"],
      default: "idle"
    },
    targetUrl: { type: String, default: "" },
    totalPagesScanned: { type: Number, default: 0 },
    totalChunksIndexed: { type: Number, default: 0 },
    pages: { type: [pageResultSchema], default: [] },
    failedPages: {
      type: [
        {
          url: String,
          error: String
        }
      ],
      default: []
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
    error: { type: String, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("WebsiteScan", websiteScanSchema);
