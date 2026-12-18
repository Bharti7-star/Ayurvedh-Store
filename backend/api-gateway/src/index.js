import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
app.use(cors());
app.get('/health', (_req, res) => res.json({ service: 'api-gateway', status: 'ok' }));
const proxy = (target, pathRewrite) => createProxyMiddleware({
  target, changeOrigin: true, pathRewrite,
  on: { error: (_err, _req, res) => res.status(502).json({ message: 'Service temporarily unavailable.' }) }
});
app.use('/api/users', proxy(process.env.USER_SERVICE_URL || 'http://localhost:4001', { '^/api/users': '' }));
app.use('/api/products', proxy(process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002', { '^/api/products': '' }));
app.use('/api/orders', proxy(process.env.ORDER_SERVICE_URL || 'http://localhost:4003', { '^/api/orders': '' }));
app.listen(process.env.PORT || 8080, () => console.log('API Gateway running on 8080'));
