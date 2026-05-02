#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const projectRoot = path.resolve(__dirname, "..");
const inputDir = path.join(projectRoot, "input");
const outputDir = path.join(projectRoot, "diplomas");
const csvPath = path.join(projectRoot, "codes.csv");
const manifestPath = path.join(projectRoot, "generated-manifest.csv");

function normalizePassword(value) {
  return String(value).trim().toLowerCase();
}

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && next === '"' && insideQuotes) {
      current += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === "," && !insideQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function parseCsv(content) {
  const lines = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("codes.csv needs a header and at least one row.");
  }

  const header = parseCsvLine(lines[0]);
  const fileIndex = header.indexOf("file");
  const passwordIndex = header.indexOf("password");

  if (fileIndex === -1 || passwordIndex === -1) {
    throw new Error('codes.csv must contain columns named "file" and "password".');
  }

  return lines.slice(1).map((line, index) => {
    const cells = parseCsvLine(line);
    return {
      rowNumber: index + 2,
      file: cells[fileIndex],
      password: cells[passwordIndex]
    };
  });
}

function cleanOutputFolder() {
  fs.mkdirSync(outputDir, { recursive: true });

  for (const item of fs.readdirSync(outputDir)) {
    if (item === ".gitkeep") {
      continue;
    }

    fs.rmSync(path.join(outputDir, item), { recursive: true, force: true });
  }
}

function main() {
  if (!fs.existsSync(csvPath)) {
    throw new Error("Missing codes.csv. Copy codes.example.csv to codes.csv and fill it in.");
  }

  if (!fs.existsSync(inputDir)) {
    throw new Error("Missing input folder.");
  }

  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
  const seenPasswords = new Set();
  const manifestRows = ["source_file,password,hash,generated_file"];

  cleanOutputFolder();

  let copied = 0;

  for (const row of rows) {
    if (!row.file || !row.password) {
      console.warn(`Skipping row ${row.rowNumber}: missing file or password.`);
      continue;
    }

    const normalizedPassword = normalizePassword(row.password);

    if (seenPasswords.has(normalizedPassword)) {
      throw new Error(`Duplicate password at row ${row.rowNumber}: ${row.password}`);
    }

    seenPasswords.add(normalizedPassword);

    const source = path.join(inputDir, row.file);

    if (!fs.existsSync(source)) {
      console.warn(`Skipping row ${row.rowNumber}: missing file input/${row.file}`);
      continue;
    }

    const hash = sha256(normalizedPassword);
    const outputFile = `${hash}.pdf`;
    const target = path.join(outputDir, outputFile);

    fs.copyFileSync(source, target);
    copied += 1;

    manifestRows.push([
      row.file,
      row.password,
      hash,
      `diplomas/${outputFile}`
    ].map(value => `"${String(value).replace(/"/g, '""')}"`).join(","));

    console.log(`${row.file} -> diplomas/${outputFile}`);
  }

  fs.writeFileSync(manifestPath, `${manifestRows.join("\n")}\n`);

  console.log(`\nDone. Generated ${copied} diploma file(s).`);
  console.log(`Manifest: generated-manifest.csv`);
}

try {
  main();
} catch (error) {
  console.error(`\nError: ${error.message}`);
  process.exit(1);
}
