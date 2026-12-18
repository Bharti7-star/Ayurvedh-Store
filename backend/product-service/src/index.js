import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 4002;
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, default: '' },
  inStock: { type: Boolean, default: true },
  featured: { type: Boolean, default: false }
}, { timestamps: true });
const Product = mongoose.model('Product', productSchema);

const seed = [
  { name: 'Amla Wellness Capsules', category: 'Herbal Supplements', description: 'A simple daily wellness product made with amla.', price: 349, image: 'https://images.unsplash.com/photo-1603909223429-69bb7101f420?w=900', featured: true },
  { name: 'Neem Herbal Soap', category: 'Personal Care', description: 'Everyday cleansing bar with a neem-inspired formulation.', price: 129, image: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=900', featured: true },
  { name: 'Triphala Herbal Powder', category: 'Herbal Powders', description: 'Traditional three-fruit herbal powder.', price: 249, image: 'https://images.unsplash.com/photo-1603909223429-69bb7101f420?w=900' },
  { name: 'Aloe Vera Skin Gel', category: 'Personal Care', description: 'Lightweight aloe vera gel for external skin care.', price: 199, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900' },
  { name: 'Tulsi Herbal Tea', category: 'Herbal Teas', description: 'A fragrant herbal tea blend for your daily routine.', price: 179, image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=900' },
  { name: 'Herbal Hair Oil', category: 'Personal Care', description: 'Traditional-inspired hair oil for scalp massage.', price: 299, image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=900' }
];

app.get('/health', (_req, res) => res.json({ service: 'product-service', status: 'ok' }));
app.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: String(req.query.search), $options: 'i' };
    const products = await Product.find(filter).sort({ featured: -1, createdAt: -1 });
    res.json({ products });
  } catch { res.status(500).json({ message: 'Could not load products.' }); }
});
app.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch { res.status(400).json({ message: 'Invalid product id.' }); }
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ayurvedh_products')
  .then(async () => {
    if (await Product.countDocuments() === 0) await Product.insertMany(seed);
    app.listen(PORT, () => console.log(`Product service running on ${PORT}`));
  })
  .catch(err => { console.error('Mongo connection failed:', err.message); process.exit(1); });
