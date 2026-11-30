import express from 'express';
import { products } from './products.js';

const app = express();
const port = process.env.PORT || 5000;

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    message: 'VERRA backend is connected',
  });
});

app.listen(port, () => {
  console.log(`VERRA API running at http://localhost:${port}`);
});

app.get('/api/products', (_request, response) => {
  response.json(products);
});