import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_replace_me',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'replace_me_with_secret',
});

// Create Order Endpoint
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt = 'receipt_1' } = req.body;

    // SECURITY WARNING: In a production environment with a real database, 
    // NEVER trust the 'amount' sent by the frontend. You must recalculate
    // it here on the backend by fetching the product IDs and weights from your database.
    // Since this architecture proudly uses LocalStorage as its database, we are 
    // passing the amount for prototyping purposes.

    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt,
    };

    const order = await razorpay.orders.create(options);

    res.json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend Server running securely on port ${PORT}`);
});
