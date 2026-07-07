import { QdrantClient } from '@qdrant/js-client-rest';
import { QdrantPayload } from '@/types';

const QDRANT_URL = process.env.QDRANT_URL || 'http://localhost:6333';
const QDRANT_API_KEY = process.env.QDRANT_API_KEY;
export const QDRANT_COLLECTION = process.env.QDRANT_COLLECTION || 'client_documents';
const VECTOR_SIZE = 384; // sentence-transformers/all-MiniLM-L6-v2 dimensions

let qdrantClient: QdrantClient | null = null;

export function getQdrantClient(): QdrantClient {
  if (!qdrantClient) {
    qdrantClient = new QdrantClient({
      url: QDRANT_URL,
      apiKey: QDRANT_API_KEY,
    });
  }
  return qdrantClient;
}

export async function ensureCollection(): Promise<void> {
  const client = getQdrantClient();
  try {
    await client.getCollection(QDRANT_COLLECTION);
  } catch {
    await client.createCollection(QDRANT_COLLECTION, {
      vectors: {
        size: VECTOR_SIZE,
        distance: 'Cosine',
      },
    });
  }
}

export async function upsertVectors(
  points: Array<{
    id: string;
    vector: number[];
    payload: QdrantPayload;
  }>
): Promise<void> {
  const client = getQdrantClient();
  await ensureCollection();

  await client.upsert(QDRANT_COLLECTION, {
    points: points.map((p) => ({
      id: p.id,
      vector: p.vector,
      payload: p.payload as unknown as Record<string, unknown>,
    })),
  });
}

export async function searchVectors(
  queryVector: number[],
  clientId: string,
  limit: number = 5
): Promise<Array<{ score: number; payload: QdrantPayload }>> {
  const client = getQdrantClient();

  const results = await client.search(QDRANT_COLLECTION, {
    vector: queryVector,
    limit,
    filter: {
      must: [
        {
          key: 'clientId',
          match: { value: clientId },
        },
      ],
    },
    with_payload: true,
  });

  return results.map((r) => ({
    score: r.score,
    payload: r.payload as unknown as QdrantPayload,
  }));
}

export async function deleteDocumentVectors(documentId: string): Promise<void> {
  const client = getQdrantClient();
  await client.delete(QDRANT_COLLECTION, {
    filter: {
      must: [
        {
          key: 'documentId',
          match: { value: documentId },
        },
      ],
    },
  });
}
