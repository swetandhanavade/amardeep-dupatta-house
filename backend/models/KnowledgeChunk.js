import mongoose from "mongoose";

const knowledgeChunkSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    title: { type: String, default: "", trim: true },
    sourceType: {
      type: String,
      enum: ["webpage", "product", "page", "policy", "category"],
      default: "webpage"
    },
    content: { type: String, required: true },
    contentHash: { type: String, required: true, index: true },
    chunkIndex: { type: Number, default: 0 },
    embedding: { type: [Number], default: [] },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WebsiteScan"
    }
  },
  { timestamps: true }
);

knowledgeChunkSchema.index({ title: "text", content: "text" });

export default mongoose.model("KnowledgeChunk", knowledgeChunkSchema);
