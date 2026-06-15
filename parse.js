#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const { marked } = require('marked');

async function parseDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

async function parsePdf(filePath) {
  const buffer = fs.readFileSync(filePath);
  const result = await pdfParse(buffer);
  return result.text;
}

function parseMd(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  // Strip HTML tags from the rendered markdown to get plain text
  const html = marked(raw);
  return html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

async function parseFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  switch (ext) {
    case '.docx':
      return await parseDocx(filePath);
    case '.pdf':
      return await parsePdf(filePath);
    case '.md':
    case '.markdown':
      return parseMd(filePath);
    default:
      throw new Error(`Nicht unterstütztes Format: ${ext}`);
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Verwendung: node parse.js <datei1> [datei2] ...');
    console.error('Unterstützte Formate: .docx, .pdf, .md, .markdown');
    process.exit(1);
  }

  for (const filePath of args) {
    if (!fs.existsSync(filePath)) {
      console.error(`Datei nicht gefunden: ${filePath}`);
      continue;
    }

    if (args.length > 1) {
      console.log(`\n--- ${filePath} ---\n`);
    }

    const text = await parseFile(filePath);
    console.log(text.trim());
  }
}

main().catch(err => {
  console.error('Fehler:', err.message);
  process.exit(1);
});
