import { OpenAIEmbeddings } from '@langchain/openai';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

export function getEmbeddings(): OpenAIEmbeddings {
  return new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
  });
}

export function getTextSplitter(
  chunkSize: number = 1000,
  chunkOverlap: number = 200
): RecursiveCharacterTextSplitter {
  return new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
    separators: ['\n\n', '\n', '. ', '! ', '? ', ' ', ''],
  });
}

export async function splitTextIntoChunks(text: string): Promise<string[]> {
  const splitter = getTextSplitter();
  const docs = await splitter.createDocuments([text]);
  return docs.map((doc) => doc.pageContent);
}
