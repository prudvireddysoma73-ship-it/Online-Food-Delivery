const path = require('path');
// Basic Express server for Online Food Ordering System
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
// Serve static files (frontend) from the project root
app.use(express.static(path.join(__dirname)));

// Connect to MongoDB (update URI as needed)
mongoose.connect('mongodb://localhost:27017/food_ordering', { useNewUrlParser: true, useUnifiedTopology: true });

// Schemas
const FoodItem = mongoose.model('FoodItem', new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  image: String,
  category: String,
  available: { type: Boolean, default: true }
}));

const Order = mongoose.model('Order', new mongoose.Schema({
  items: [{
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' },
    quantity: { type: Number, default: 1 }
  }],
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  total: Number,
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}));

const Customer = mongoose.model('Customer', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  address: String,
  phone: String
}));

// API: Get menu
app.get('/api/menu', async (req, res) => {
  const items = await FoodItem.find();
  res.json(items);
});

// API: Create order
app.post('/api/order', async (req, res) => {
  const order = new Order({ ...req.body, status: 'pending' });
  await order.save();
  res.json(order);
});

// API: Get orders (admin)
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

// API: Update order status (admin)
app.put('/api/order/:id', async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(order);
});

// Start server
app.listen(3000, () => {
  console.log('Backend running on http://localhost:3000');
});


// --- Admin FoodItem Endpoints ---

// Add a new food item
app.post('/api/fooditem', async (req, res) => {
  const item = new FoodItem(req.body);
  await item.save();
  res.json(item);
});

// Edit a food item
app.put('/api/fooditem/:id', async (req, res) => {
  const item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
});

// Delete a food item
app.delete('/api/fooditem/:id', async (req, res) => {
  await FoodItem.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// --- Customer Endpoint (for frontend checkout) ---
app.post('/api/customer', async (req, res) => {
  const customer = new Customer(req.body);
  await customer.save();
  res.json(customer);
});
