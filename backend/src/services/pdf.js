import fs from 'node:fs/promises';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

// Returns one string per page, so answers can cite page numbers
export async function extractPages(path) {
  const pages = [];
  await pdfParse(await fs.readFile(path), {
    pagerender: async page => {
      const content = await page.getTextContent();
      const text = content.items.map(i => i.str).join(' ').replace(/\s+/g, ' ').trim();
      pages.push(text);
      return text;
    }
  });
  return pages;
}

// Overlapping chunks keep sentences that cross a boundary searchable
export function chunkPages(pages, size = 1200, overlap = 200) {
  return pages.flatMap((text, i) => {
    const chunks = [];
    for (let start = 0; start < text.length; start += size - overlap) {
      chunks.push({ page: i + 1, text: text.slice(start, start + size) });
      if (start + size >= text.length) break;
    }
    return chunks;
  });
}
