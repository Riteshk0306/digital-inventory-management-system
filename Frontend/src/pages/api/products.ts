import type { NextApiRequest, NextApiResponse } from 'next';

// In-memory product store (for demo only)
let products: any[] = [];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { name, category, price, quantity, supplier, imageUrl } = req.body;
    const newProduct = {
      id: products.length + 1,
      name,
      category,
      price,
      quantity,
      supplier,
      imageUrl,
    };
    products.push(newProduct);
    return res.status(201).json({ message: 'Product added!', product: newProduct });
  }

  // For GET requests, return all products
  if (req.method === 'GET') {
    return res.status(200).json({ products });
  }

  res.status(405).json({ message: 'Method not allowed' });
}
