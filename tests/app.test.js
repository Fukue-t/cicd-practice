import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

describe('API', () => {
  it('/health は status: ok を返す', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('/hello は名前入りのあいさつを返す', async () => {
    const res = await request(app).get('/hello?name=tanaka');
    expect(res.body.message).toBe('Hello, tanaka!');
  });

  it('/hello は名前がないと world を使う', async () => {
    const res = await request(app).get('/hello');
    expect(res.body.message).toBe('Hello, world!');
  });
  
    it('GET /version は version を返す', async () => {
    const res = await request(app).get('/version');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ version: '3' });
  });
  
});