export const EMBEDDING_DIMENSIONS = 384;

export async function generateEmbedding(text: string): Promise<number[]> {
  const token = process.env.HF_TOKEN;
  const isReal = token && token.length > 10 && token.startsWith('hf_');

  if (isReal) {
    try {
      return await huggingFaceEmbedding(text, token!);
    } catch (e) {
      console.warn('[embeddings] HF failed, using fallback:', e);
      return deterministicEmbedding(text);
    }
  }

  return deterministicEmbedding(text);
}

async function huggingFaceEmbedding(text: string, token: string): Promise<number[]> {
  const clean = text.replace(/\n+/g, ' ').trim().slice(0, 512);
  const res = await fetch(
    'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: clean, options: { wait_for_model: true } }),
    }
  );

  if (!res.ok) {
    throw new Error(`HF API ${res.status}: ${await res.text()}`);
  }

  const result = await res.json();
  if (Array.isArray(result[0])) return result[0] as number[];
  return result as number[];
}

/**
 * Deterministic hash-based embedding — zero dependencies, works offline.
 * Good for testing. Add a real HF_TOKEN for semantic search.
 */
function deterministicEmbedding(text: string): number[] {
  const vec = new Float32Array(EMBEDDING_DIMENSIONS);
  const words = text.toLowerCase().split(/\W+/).filter(Boolean);

  for (const word of words) {
    let h = 5381;
    for (let i = 0; i < word.length; i++) {
      h = Math.imul(h, 33) ^ word.charCodeAt(i);
    }
    vec[((h >>> 0) % EMBEDDING_DIMENSIONS)] += 1;

    // Also add bigram context
    const bigram = word.slice(0, 3);
    let h2 = 0;
    for (let i = 0; i < bigram.length; i++) {
      h2 = Math.imul(h2, 31) ^ bigram.charCodeAt(i);
    }
    vec[((h2 >>> 0) % EMBEDDING_DIMENSIONS)] += 0.5;
  }

  // L2 normalize
  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  return Array.from(vec).map(v => v / norm);
}
