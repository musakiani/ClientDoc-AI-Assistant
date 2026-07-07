import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IClientDocument extends Document {
  name: string;
  slug: string;
  description?: string;
  contactPerson?: string;
  companyEmail?: string;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClientDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    companyEmail: { type: String, trim: true, lowercase: true },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const Client: Model<IClientDocument> =
  mongoose.models.Client || mongoose.model<IClientDocument>('Client', ClientSchema);

export default Client;
