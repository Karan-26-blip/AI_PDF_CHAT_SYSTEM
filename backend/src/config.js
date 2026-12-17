import 'dotenv/config';
for (const key of ['MONGO_URI', 'JWT_SECRET', 'GEMINI_API_KEY'])
  if (!process.env[key]) throw new Error(`Missing ${key} in .env`);
export default {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  embeddingModel: process.env.EMBEDDING_MODEL || 'gemini-embedding-2',
  vectorStore: process.env.VECTOR_STORE || 'memory',
  maxFileMb: Number(process.env.MAX_FILE_MB) || 10
};
