export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'user';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IClient {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  contactPerson?: string;
  companyEmail?: string;
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDocument {
  _id: string;
  clientId: string;
  uploadedBy: string;
  title: string;
  originalFilename: string;
  fileType: 'pdf' | 'docx' | 'txt';
  fileSize: number;
  storagePath: string;
  extractedText?: string;
  status: 'uploaded' | 'parsing' | 'chunking' | 'embedding' | 'indexed' | 'failed';
  qdrantCollectionName?: string;
  chunkCount?: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  sources?: ISource[];
  createdAt: Date;
}

export interface ISource {
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  text: string;
  sourceFilename: string;
}

export interface IChatSession {
  _id: string;
  userId: string;
  clientId: string;
  title: string;
  messages: IMessage[];
  isShared: boolean;
  shareId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user';
  iat?: number;
  exp?: number;
}

export interface QdrantPayload {
  clientId: string;
  clientName: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  text: string;
  sourceFilename: string;
  createdAt: string;
}

export interface AdminStats {
  totalClients: number;
  totalDocuments: number;
  totalUsers: number;
  totalChats: number;
}
