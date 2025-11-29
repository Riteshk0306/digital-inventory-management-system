import type { NextApiRequest, NextApiResponse } from 'next';

// In-memory purchase store (replace with DB in production)
let purchases: Array<{ id: number; productName: string; quantity: number; cost: number; date: string }> = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { productName, quantity, cost, date } = req.body;
    const newPurchase = { id: purchases.length + 1, productName, quantity, cost, date };
    purchases.push(newPurchase);
    return res.status(201).json({ message: 'Purchase added!', purchase: newPurchase });
  }
  if (req.method === 'GET') {
    return res.status(200).json({ purchases });
  }
  res.status(405).json({ message: 'Method not allowed' });
}
