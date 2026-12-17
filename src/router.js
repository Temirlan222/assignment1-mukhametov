import { URL } from 'node:url';
import { HttpError, sendJson } from './http.js';
import { info, list, get, create, update, remove } from './handlers.js';
import { resource } from './variant.js';

export const collectionPath = `/api/${resource}`;

const routes = {
  root: { GET: info },
  collection: { GET: list, POST: create },
  record: { GET: get, PUT: update, PATCH: update, DELETE: remove }
};

export async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname, searchParams } = url;
  const parts = pathname.split('/');

  let handlers;
  let id;
  if (pathname === '/') {
    handlers = routes.root;
  } else if (pathname === collectionPath) {
    handlers = routes.collection;
  } else if (parts.length === 4 && parts[1] === 'api' && parts[2] === resource && parts[3]) {
    handlers = routes.record;
    id = parts[3];
  } else {
    throw new HttpError(404, 'Route not found');
  }

  if (!Object.hasOwn(handlers, req.method)) {
    sendJson(res, 405, { error: { status: 405, message: 'Method not allowed' } }, {
      Allow: Object.keys(handlers).join(', ')
    });
    return;
  }

  await handlers[req.method](req, res, { id, searchParams });
}
