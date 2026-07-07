// Re-export generateEmbedding from the unified embeddings module
// This keeps all existing imports working without changes
export { generateEmbedding } from '@/lib/embeddings';

export const OPENAI_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
export const OPENAI_EMBEDDING_MODEL = 'sentence-transformers/all-MiniLM-L6-v2';

// Legacy — kept for any code that imports getOpenAIClient
// Chat generation now uses Groq instead
export function getOpenAIClient() {
  throw new Error('OpenAI client removed — use getGroqClient() from @/lib/groq instead');
}
