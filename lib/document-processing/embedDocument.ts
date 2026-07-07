import { generateEmbedding } from '@/lib/embeddings';

export async function embedChunks(chunks: string[]): Promise<number[][]> {
  const embeddings: number[][] = [];

  // Process in small batches to avoid rate limits on HF free tier
  const batchSize = 5;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const batchEmbeddings = await Promise.all(batch.map((chunk) => generateEmbedding(chunk)));
    embeddings.push(...batchEmbeddings);

    // Small delay between batches to respect HF free tier rate limits
    if (i + batchSize < chunks.length) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  return embeddings;
}
