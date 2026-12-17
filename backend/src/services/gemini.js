import { GoogleGenAI } from '@google/genai';
import config from '../config.js';
const ai = new GoogleGenAI({ apiKey: config.apiKey });

// Retry when Gemini is rate limited or briefly unavailable
async function retry(fn, tries = 4) {
  for (let i = 1; ; i++) {
    try { return await fn(); }
    catch (err) {
      if (i >= tries || ![429, 500, 503].includes(err.status)) throw err;
      await new Promise(r => setTimeout(r, 2000 * 2 ** i));
    }
  }
}

export async function embed(text) {
  const res = await retry(() => ai.models.embedContent({
    model: config.embeddingModel, contents: text, config: { outputDimensionality: 768 }
  }));
  return res.embeddings[0].values;
}

export async function generate(prompt, systemInstruction) {
  const res = await retry(() => ai.models.generateContent({
    model: config.model, contents: prompt, config: { systemInstruction }
  }));
  if (!res.text) throw new Error('Gemini returned an empty answer');
  return res.text;
}
