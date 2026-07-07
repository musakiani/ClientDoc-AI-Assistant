import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clientdoc-ai';

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  passwordHash: String,
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const User = mongoose.models.User || mongoose.model('User', UserSchema);

  const adminHash = await bcrypt.hash('Admin@123456', 12);
  await User.findOneAndUpdate(
    { email: 'admin@example.com' },
    { name: 'Admin User', email: 'admin@example.com', passwordHash: adminHash, role: 'admin', isActive: true },
    { upsert: true, new: true }
  );
  console.log('✅ Admin: admin@example.com / Admin@123456');

  const userHash = await bcrypt.hash('User@123456', 12);
  await User.findOneAndUpdate(
    { email: 'user@example.com' },
    { name: 'Demo User', email: 'user@example.com', passwordHash: userHash, role: 'user', isActive: true },
    { upsert: true, new: true }
  );
  console.log('✅ User:  user@example.com / User@123456');

  await mongoose.disconnect();
  console.log('✅ Seed complete!');
}

seed().catch(err => { console.error(err); process.exit(1); });
