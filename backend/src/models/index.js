import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true, index: true });
const opts = { timestamps: true };

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false }
}, opts));

export const Document = model('Document', new Schema({
  user: ref('User'), name: String,
  path: { type: String, select: false },
  pages: { type: [String], select: false },
  status: { type: String, enum: ['processing', 'ready', 'failed'], default: 'processing' },
  error: String
}, opts));

export const Chunk = model('Chunk', new Schema({
  user: ref('User'), document: ref('Document'),
  page: Number, text: String, embedding: [Number]
}));

export const Chat = model('Chat', new Schema({
  user: ref('User'), document: ref('Document'), title: String,
  messages: [{ role: { type: String, enum: ['user', 'ai'] }, text: String, sources: [{ _id: false, page: Number, snippet: String }] }]
}, opts));
