import { handleWrapped } from '../server/handler.js';

export default function handler(req, res) {
  return handleWrapped(req, res);
}
