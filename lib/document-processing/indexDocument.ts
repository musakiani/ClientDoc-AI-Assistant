import { v4 as uuidv4 } from 'uuid';
import { upsertVectors, QDRANT_COLLECTION } from '@/lib/qdrant';
import { QdrantPayload } from '@/types';

export async function indexDocumentChunks(params: {
  documentId: string;
  documentTitle: string;
  clientId: string;
  clientName: string;
  sourceFilename: string;
  chunks: string[];
  embeddings: number[][];
}): Promise<void> {
  const { documentId, documentTitle, clientId, clientName, sourceFilename, chunks, embeddings } =
    params;

  if (chunks.length !== embeddings.length) {
    throw new Error('Chunks and embeddings arrays must have the same length');
  }

  const points = chunks.map((chunk, index) => {
    const payload: QdrantPayload = {
      clientId,
      clientName,
      documentId,
      documentTitle,
      chunkIndex: index,
      text: chunk,
      sourceFilename,
      createdAt: new Date().toISOString(),
    };

    return {
      id: uuidv4(),
      vector: embeddings[index],
      payload,
    };
  });

  await upsertVectors(points);
}

export { QDRANT_COLLECTION };
