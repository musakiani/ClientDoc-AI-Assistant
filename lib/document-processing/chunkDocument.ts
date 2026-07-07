import { splitTextIntoChunks } from '@/lib/langchain';

export async function chunkDocument(text: string): Promise<string[]> {
  if (!text || text.trim().length === 0) {
    throw new Error('Cannot chunk empty document text');
  }
  return await splitTextIntoChunks(text);
}
