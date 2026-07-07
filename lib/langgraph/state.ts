import { ISource } from '@/types';

export interface GraphState {
  userId: string;
  chatId?: string;
  clientId: string;
  clientName: string;
  query: string;
  intent?: string;
  retrievedChunks?: Array<{ score: number; text: string; source: ISource }>;
  context?: string;
  answer?: string;
  sources?: ISource[];
  error?: string;
}

export const initialState: GraphState = {
  userId: '',
  clientId: '',
  clientName: '',
  query: '',
};
