# Assignment 1 — Books API

Temirlan Mukhametov, SE-2532  
Student ID last digit and variant number: 1 (Books)

## Run

Use Node.js 22 or newer with npm.

```sh
npm install
npm start
npm run dev
```

Run `npm start` for a normal launch or `npm run dev` for automatic restarts. The server uses the `PORT` environment variable and defaults to 3000.

## Endpoints

Set `BASE=http://localhost:3000` in Bash and replace `<id>` with a book ID from POST or GET.

| Method and path | Action | curl example |
| --- | --- | --- |
| `GET /` | Show student and API information | `curl "$BASE/"` |
| `GET /api/books` | List books or filter by exact author name, ignoring case | `curl "$BASE/api/books?author=jane%20austen"` |
| `GET /api/books/:id` | Get one book | `curl "$BASE/api/books/<id>"` |
| `POST /api/books` | Create a book | `curl -i -X POST "$BASE/api/books" -H 'Content-Type: application/json' -d '{"title":"Persuasion","author":"Jane Austen","year":1817}'` |
| `PUT /api/books/:id` | Replace a book's editable fields | `curl -X PUT "$BASE/api/books/<id>" -H 'Content-Type: application/json' -d '{"title":"Persuasion","author":"Jane Austen"}'` |
| `PATCH /api/books/:id` | Update supplied fields | `curl -X PATCH "$BASE/api/books/<id>" -H 'Content-Type: application/json' -d '{"isRead":true}'` |
| `DELETE /api/books/:id` | Delete a book | `curl -i -X DELETE "$BASE/api/books/<id>"` |

`title` and `author` are required for POST and PUT. Optional fields are `year` (integer from 1450 through the current year) and `isRead` (boolean). The server sets `id`, `createdAt`, and `updatedAt`. Extra fields are ignored.

## How it works

`server.js` receives and logs each request. `router.js` selects a handler using the HTTP method and URL. For writes, the handler reads the JSON body with `http.js`, checks the fields with `variant.js`, and saves the records through `storage.js`. The storage module uses `fs/promises`, so Node.js can run other callbacks while waiting for disk I/O. The handler sends the response and the server logs its final status.

Import `postman/assignment1.postman_collection.json` into Postman and run it in order. The create request saves the new book ID for the later requests, and the delete request removes that book.

## AI usage

OpenAI Codex was used to read the assignment, write and verify the implementation, and prepare the README and Postman collection.
