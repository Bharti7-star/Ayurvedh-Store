import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 4003;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002';

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  customerEmail: String,
  items: [{ productId: String, name: String, price: Number, quantity: Number }],
  total: Number,
  status: { type: String, default: 'Placed' },
  shippingAddress: { type: String, required: true }
}, { timestamps: true });
const Order = mongoose.model('Order', orderSchema);

function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { res.status(401).json({ message: 'Please log in to continue.' }); }
}
app.get('/health', (_req, res) => res.json({ service: 'order-service', status: 'ok' }));

app.post('/', auth, async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!Array.isArray(items) || !items.length || !shippingAddress?.trim()) {
      return res.status(400).json({ message: 'Cart items and shipping address are required.' });
    }
    const normalized = [];
    for (const item of items) {
      const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      const response = await fetch(`${PRODUCT_SERVICE_URL}/${item.productId}`);
      if (!response.ok) return res.status(400).json({ message: 'One of the selected products is unavailable.' });
      const { product } = await response.json();
      if (!product.inStock) return res.status(400).json({ message: `${product.name} is out of stock.` });
      normalized.push({ productId: product._id, name: product.name, price: product.price, quantity });
    }
    const total = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ userId: req.user.sub, customerEmail: req.user.email, items: normalized, total, shippingAddress });
    res.status(201).json({ order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not place order.' });
  }
});

app.get('/my', auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.sub }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch { res.status(500).json({ message: 'Could not load orders.' }); }
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ayurvedh_orders')
  .then(() => app.listen(PORT, () => console.log(`Order service running on ${PORT}`)))
  .catch(err => { console.error('Mongo connection failed:', err.message); process.exit(1); });
