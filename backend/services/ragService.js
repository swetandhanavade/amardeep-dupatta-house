import KnowledgeChunk from "../models/KnowledgeChunk.js";
import { generateEmbedding } from "./aiService.js";

function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function keywordScore(query, chunk) {
  const words = String(query || "")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  if (words.length === 0) return 0;

  const haystack = `${chunk.title || ""} ${chunk.content || ""}`.toLowerCase();
  let hits = 0;
  for (const w of words) {
    if (haystack.includes(w)) hits += 1;
  }
  return hits / words.length;
}

export async function searchKnowledge({ query, limit = 6, settings = {} }) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) return [];

  const queryEmbedding = await generateEmbedding(cleanQuery, settings);

  // If we have a query embedding, rank chunks with embeddings by cosine similarity
  if (queryEmbedding.length > 0) {
    const embeddedChunks = await KnowledgeChunk.find({
      "embedding.0": { $exists: true }
    })
      .select("url title sourceType content embedding")
      .lean();

    if (embeddedChunks.length > 0) {
      const scored = embeddedChunks
        .map((chunk) => ({
          url: chunk.url,
          title: chunk.title,
          sourceType: chunk.sourceType,
          content: chunk.content,
          score: cosineSimilarity(queryEmbedding, chunk.embedding)
        }))
        .filter((c) => c.score > 0.15)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      if (scored.length > 0) return scored;
    }
  }

  // Fallback 1: MongoDB text search
  try {
    const textMatches = await KnowledgeChunk.find(
      { $text: { $search: cleanQuery } },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .select("url title sourceType content")
      .lean();

    if (textMatches.length > 0) {
      return textMatches.map((c) => ({
        url: c.url,
        title: c.title,
        sourceType: c.sourceType,
        content: c.content,
        score: c.score || 1
      }));
    }
  } catch {
    // Text index may not be ready; fall through to keyword scoring
  }

  // Fallback 2: In-memory keyword scoring
  const allChunks = await KnowledgeChunk.find({})
    .select("url title sourceType content")
    .limit(250)
    .lean();

  return allChunks
    .map((c) => ({
      url: c.url,
      title: c.title,
      sourceType: c.sourceType,
      content: c.content,
      score: keywordScore(cleanQuery, c)
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
