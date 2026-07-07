import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDocumentModel extends Document {
  clientId: mongoose.Types.ObjectId;
  uploadedBy: mongoose.Types.ObjectId;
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

const DocumentSchema = new Schema<IDocumentModel>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    originalFilename: { type: String, required: true },
    fileType: { type: String, enum: ['pdf', 'docx', 'txt'], required: true },
    fileSize: { type: Number, required: true },
    storagePath: { type: String, required: true },
    extractedText: { type: String },
    status: {
      type: String,
      enum: ['uploaded', 'parsing', 'chunking', 'embedding', 'indexed', 'failed'],
      default: 'uploaded',
    },
    qdrantCollectionName: { type: String },
    chunkCount: { type: Number },
    errorMessage: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

const DocumentModel: Model<IDocumentModel> =
  mongoose.models.Document ||
  mongoose.model<IDocumentModel>('Document', DocumentSchema);

export default DocumentModel;
