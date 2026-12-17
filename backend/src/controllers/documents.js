import fs from 'node:fs/promises';
import path from 'node:path';
import { Document, Chunk, Chat } from '../models/index.js';
import { indexDocument, answer, summarize, isSummaryType } from '../services/rag.js';
import { fail } from '../middleware/index.js';

// Every lookup includes the user id, so people only reach their own files
async function owned(req, fields = '') {
  const doc = await Document.findOne({ _id: req.params.id, user: req.userId }).select(fields);
  if (!doc) throw fail(404, 'Document not found');
  return doc;
}
function ready(doc) { if (doc.status !== 'ready') throw fail(409, 'Document is not ready yet'); return doc; }

export async function upload(req, res) {
  if (!req.file) throw fail(400, 'Choose a PDF file');
  const head = (await fs.readFile(req.file.path)).subarray(0, 5).toString();
  if (head !== '%PDF-') { await fs.unlink(req.file.path); throw fail(400, 'Not a valid PDF'); }
  const doc = await Document.create({ user: req.userId, name: req.file.originalname, path: req.file.path });
  indexDocument(doc, req.file.path).catch(console.error); // runs in background
  res.status(202).json({ _id: doc._id, name: doc.name, status: doc.status, createdAt: doc.createdAt });
}

export async function list(req, res) {
  const filter = { user: req.userId };
  if (typeof req.query.search === 'string')
    filter.name = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json(await Document.find(filter).sort('-createdAt'));
}

export async function file(req, res) {
  const doc = await owned(req, '+path');
  res.type('application/pdf').sendFile(path.resolve(doc.path));
}

export async function remove(req, res) {
  const doc = await owned(req, '+path');
  await Promise.all([Chunk.deleteMany({ document: doc._id }), Chat.deleteMany({ document: doc._id }),
    doc.deleteOne(), fs.rm(doc.path, { force: true })]);
  res.status(204).end();
}

export async function summary(req, res) {
  const type = req.body?.type || 'full';
  if (!isSummaryType(type)) throw fail(400, 'type must be full, sections, keypoints or takeaways');
  const doc = ready(await owned(req, '+pages'));
  res.json({ summary: await summarize(doc.pages, type) });
}

export async function chat(req, res) {
  const question = req.body?.question;
  if (typeof question !== 'string' || !question.trim() || question.length > 2000)
    throw fail(400, 'Enter a question of up to 2000 characters');
  const doc = ready(await owned(req));
  let conversation = new Chat({ user: req.userId, document: doc._id, title: question.slice(0, 60) });
  if (req.body.chatId) {
    conversation = await Chat.findOne({ _id: req.body.chatId, user: req.userId, document: doc._id });
    if (!conversation) throw fail(404, 'Chat not found');
  }
  const reply = await answer(doc, question, conversation.messages);
  conversation.messages.push({ role: 'user', text: question }, { role: 'ai', ...reply });
  await conversation.save();
  res.json({ chatId: conversation._id, ...reply });
}

export async function history(req, res) {
  res.json(await Chat.find({ user: req.userId }).select('-messages').populate('document', 'name').sort('-updatedAt'));
}

export async function oneChat(req, res) {
  const found = await Chat.findOne({ _id: req.params.id, user: req.userId });
  if (!found) throw fail(404, 'Chat not found');
  res.json(found);
}
