import { randomUUID } from 'node:crypto';
import { HttpError, parseBody, sendJson } from './http.js';
import { withBooks } from './storage.js';
import { collectionPath, resource, validateBook } from './variant.js';

function bookIndex(books, id) {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    throw new HttpError(404, 'Book not found');
  }
  return index;
}

export function info(req, res) {
  sendJson(res, 200, {
    fullName: 'Temirlan Mukhametov',
    group: 'SE-2532',
    variant: 1,
    resource,
    endpoints: [
      'GET /',
      `GET ${collectionPath}`,
      `GET ${collectionPath}/:id`,
      `POST ${collectionPath}`,
      `PUT ${collectionPath}/:id`,
      `PATCH ${collectionPath}/:id`,
      `DELETE ${collectionPath}/:id`
    ]
  });
}

export async function list(req, res, { searchParams }) {
  const author = searchParams.get('author')?.toLowerCase();
  const data = await withBooks((books) => {
    if (author === undefined) {
      return books;
    }
    return books.filter((book) => book.author.toLowerCase() === author);
  });
  sendJson(res, 200, { count: data.length, data });
}

export async function get(req, res, { id }) {
  const data = await withBooks((books) => books[bookIndex(books, id)]);
  sendJson(res, 200, { data });
}

export async function create(req, res) {
  const fields = validateBook(await parseBody(req), false);
  const now = new Date().toISOString();
  const data = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };

  await withBooks((books) => books.push(data), true);
  sendJson(res, 201, { data }, { Location: `${collectionPath}/${data.id}` });
}

export async function update(req, res, { id }) {
  await withBooks((books) => bookIndex(books, id));
  const partial = req.method === 'PATCH';
  const fields = validateBook(await parseBody(req), partial);

  const data = await withBooks((books) => {
    const index = bookIndex(books, id);
    const current = books[index];
    const { createdAt } = current;
    const updatedAt = new Date().toISOString();
    const updated = partial
      ? { ...current, ...fields, updatedAt }
      : { id, ...fields, createdAt, updatedAt };
    books[index] = updated;
    return updated;
  }, true);

  sendJson(res, 200, { data });
}

export async function remove(req, res, { id }) {
  await withBooks((books) => books.splice(bookIndex(books, id), 1), true);
  sendJson(res, 204);
}
