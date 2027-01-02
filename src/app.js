import express from 'express';

export const app = express();

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/hello', (req, res) => {
  const name = req.query.name ?? 'world';
  res.json({ message: `Hello, ${name}!` });
});

app.get('/version', (req, res) => {
  res.json({ version: '2' });
});

// ⚠️ わざと危ない書き方（あとで消す）
app.get('/greet', (req, res) => {
  res.send(`<h1>Hello, ${req.query.name}!</h1>`);
});