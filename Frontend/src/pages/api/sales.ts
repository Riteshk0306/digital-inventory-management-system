import type { NextApiRequest, NextApiResponse } from 'next';

// In-memory sales store (replace with DB in production)
let sales = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { productName, quantitySold, price, date } = req.body;
    const newSale = { id: sales.length + 1, productName, quantitySold, price, date };
    sales.push(newSale);
    return res.status(201).json({ message: 'Sale added!', sale: newSale });
  }
  if (req.method === 'GET') {
    return res.status(200).json({ sales });
  }
  res.status(405).json({ message: 'Method not allowed' });
}
