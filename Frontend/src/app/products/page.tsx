"use client";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  supplier?: string;
  images?: Array<{ path: string }>;
  lowStockThreshold?: number;
};

export default function ProductsPage() {
  const [apiMessage, setApiMessage] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const BACKEND_URL = "http://localhost:4000"; // make sure this matches your backend

  // Fetch all products
  const fetchAll = async () => {
    try {
      setLoading(true);
      setError("");
      const [helloRes, productsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/hello`).then((r) => (r.ok ? r.json() : { message: "" })),
        fetch(`${BACKEND_URL}/api/products`).then((r) => (r.ok ? r.json() : [])),
      ]);
      setApiMessage(helloRes?.message || "");
      setProducts(Array.isArray(productsRes) ? productsRes : []);
    } catch (e) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Delete product function
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${id}`, { method: "DELETE" });

      if (!res.ok) {
        const errData = await res.json();
        alert(`Failed to delete product: ${errData.message}`);
        return;
      }

      // Update UI without refetching all products
      setProducts((prev) => prev.filter((p) => p.id !== id));
      alert("Product deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Something went wrong while deleting the product.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/add-product">Add New Product</Link>
        </Button>
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded">{error}</div>}
      {loading && <div className="mb-2 text-sm text-muted-foreground">Loading…</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map((product) => (
          <Card key={product.id} className="flex flex-col justify-between">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <CardDescription>{product.category}</CardDescription>
            </CardHeader>

            <CardContent className="p-4 pt-0 space-y-2 text-sm">
              {/* Display product images */}
              {product.images && product.images.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {product.images.map((img, index) => (
                    <img
                      key={index}
                      src={`${BACKEND_URL}${img.path}`} // Correct full URL to display image
                      alt={product.name}
                      className="h-24 w-24 object-cover rounded border"
                    />
                  ))}
                </div>
              )}

              <p>Price: ₹{product.price}</p>
              <p>Quantity: {product.quantity}</p>
              <p>Status: {product.quantity > 0 ? "Available" : "Sold out"}</p>
              {typeof product.lowStockThreshold === "number" &&
                product.lowStockThreshold > 0 &&
                product.quantity <= product.lowStockThreshold && (
                  <p className="text-red-600 font-medium">Low stock</p>
                )}
              <p>Supplier: {product.supplier}</p>
            </CardContent>

            <CardFooter className="p-4 pt-0 flex justify-end gap-2">
              <Button variant="outline" size="icon" asChild>
                <Link href={`/edit-product/${product.id}`}>
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Edit</span>
                </Link>
              </Button>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => handleDelete(product.id)}
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
