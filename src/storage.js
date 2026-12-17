import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDir = fileURLToPath(new URL('../data/', import.meta.url));
const dataFile = join(dataDir, 'books.json');
const temporaryFile = join(dataDir, 'books.json.tmp');

// Queue file operations so simultaneous requests cannot overwrite each other's changes.
let pending = Promise.resolve();

async function writeAll(books) {
  await writeFile(temporaryFile, JSON.stringify(books, null, 2) + '\n', 'utf8');
  await rename(temporaryFile, dataFile);
}

async function readAll() {
  try {
    const books = JSON.parse(await readFile(dataFile, 'utf8'));
    if (!Array.isArray(books)) {
      throw new Error('Expected an array in books.json');
    }
    return books;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    await mkdir(dataDir, { recursive: true });
    await writeAll([]);
    return [];
  }
}

export function withBooks(action, save = false) {
  const operation = pending.then(async () => {
    const books = await readAll();
    const result = await action(books);
    if (save) {
      await writeAll(books);
    }
    return result;
  });

  pending = operation.catch(() => {});
  return operation;
}
