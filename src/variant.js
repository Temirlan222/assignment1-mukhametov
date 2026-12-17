import { HttpError } from './http.js';

export const resource = 'books';
export const collectionPath = '/api/books';

const nonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const fields = {
  title: {
    required: true,
    valid: nonEmptyString,
    message: 'title must be a non-empty string'
  },
  author: {
    required: true,
    valid: nonEmptyString,
    message: 'author must be a non-empty string'
  },
  year: {
    valid: (value) => Number.isInteger(value) && value >= 1450 && value <= new Date().getFullYear(),
    message: 'year must be an integer from 1450 to the current year'
  },
  isRead: {
    valid: (value) => typeof value === 'boolean',
    message: 'isRead must be a boolean'
  }
};

export function validateBook(body, partial) {
  const book = {};
  const details = [];

  for (const [name, rule] of Object.entries(fields)) {
    if (!Object.hasOwn(body, name)) {
      if (rule.required && !partial) {
        details.push(`${name} is required`);
      }
    } else if (rule.valid(body[name])) {
      book[name] = body[name];
    } else {
      details.push(rule.message);
    }
  }

  if (details.length) {
    throw new HttpError(400, 'Validation failed', details);
  }
  return book;
}
