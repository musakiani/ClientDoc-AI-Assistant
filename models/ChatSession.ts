import mongoose, { Schema, Document, Model } from 'mongoose';

const MessageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    sources: [
      {
        documentId: String,
        documentTitle: String,
        chunkIndex: Number,
        text: String,
        sourceFilename: String,
      },
    ],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

export interface IChatSessionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  title: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    sources?: Array<{
      documentId: string;
      documentTitle: string;
      chunkIndex: number;
      text: string;
      sourceFilename: string;
    }>;
    createdAt: Date;
  }>;
  isShared: boolean;
  shareId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChatSessionSchema = new Schema<IChatSessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
    title: { type: String, default: 'New Chat' },
    messages: [MessageSchema],
    isShared: { type: Boolean, default: false },
    shareId: { type: String, sparse: true, unique: true },
  },
  { timestamps: true }
);

ChatSessionSchema.index({ userId: 1, createdAt: -1 });
ChatSessionSchema.index({ shareId: 1 });

const ChatSession: Model<IChatSessionDocument> =
  mongoose.models.ChatSession ||
  mongoose.model<IChatSessionDocument>('ChatSession', ChatSessionSchema);

export default ChatSession;
