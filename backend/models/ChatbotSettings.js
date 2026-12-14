import mongoose from "mongoose";

const chatbotSettingsSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    provider: {
      type: String,
      enum: ["gemini", "openai"],
      default: "gemini"
    },
    model: { type: String, default: "gemini-3.5-flash-lite" },
    embeddingModel: { type: String, default: "gemini-embedding-001" },
    welcomeMessage: {
      type: String,
      default:
        "Namaste! Welcome to Amardeep Dupatta House. Ask me anything about our dupattas, fabrics, pricing, shipping, or store details."
    },
    suggestedQuestions: {
      type: [String],
      default: [
        "What bridal dupattas do you have?",
        "Do you offer free shipping and COD?",
        "Where is your Surat store located?",
        "What fabrics are available?"
      ]
    },
    maxContextChunks: { type: Number, default: 6, min: 1, max: 12 },
    temperature: { type: Number, default: 0.2, min: 0, max: 1 },
    allowedDomains: { type: [String], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model("ChatbotSettings", chatbotSettingsSchema);
