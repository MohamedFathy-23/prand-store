const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// إعدادات Middleware
app.use(express.json());
app.use(cors()); 

// --- رابط قاعدة البيانات المحدث ---
// تأكد من كتابة كلمة المرور الجديدة التي أنشأتها مكان كلمة 'Gemini2025'
const mongoURI = "mongodb+srv://ma0788519_db_user:Gemini2025@cluster0.kfa5sgv.mongodb.net/GeminiStore?retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(mongoURI)
  .then(() => console.log('✅ Connected to MongoDB Atlas - GeminiStore'))
  .catch(err => {
    console.error('❌ Connection Error:');
    console.error(err.message);
    console.log('--- تأكد من صحة كلمة المرور المكتوبة في الكود ---');
  });

// --- 1. موديل الطلبات (Orders) ---
const Order = mongoose.model('Order', new mongoose.Schema({
    order_id: String,
    items: String,
    total: String,
    date: { type: String, default: () => new Date().toLocaleString('ar-EG') }
}));

// --- 2. موديل المنتجات (Products) ---
const Product = mongoose.model('Product', new mongoose.Schema({
    name: String,
    price: Number,
    image: String,
    category: String,
    date: { type: Date, default: Date.now }
}));

// ==========================================
// أولاً: مسارات الطلبات (Orders Routes)
// ==========================================

app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ _id: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const newOrder = new Order({
            order_id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
            items: req.body.items,
            total: req.body.total,
            date: new Date().toLocaleString('ar-EG')
        });
        await newOrder.save();
        res.status(201).json({ success: true, message: "تم تسجيل الطلب بنجاح" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        const result = await Order.findByIdAndDelete(req.params.id);
        if (result) res.json({ success: true, message: "Order Deleted" });
        else res.status(404).json({ success: false, message: "Order not found" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ==========================================
// ثانياً: مسارات المنتجات (Products Routes)
// ==========================================

app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ date: -1 });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        await newProduct.save();
        res.status(201).json({ success: true, product: newProduct });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        const result = await Product.findByIdAndDelete(req.params.id);
        if (result) res.json({ success: true, message: "Product Deleted" });
        else res.status(404).json({ success: false, message: "Product not found" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// تشغيل السيرفر
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📡 Ready to receive orders and products data`);
});