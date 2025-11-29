"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useRef, useState } from "react";
import axios from "axios";

// ✅ Schema definition
const productFormSchema = z.object({
  name: z.string().min(2, { message: "Product name must be at least 2 characters." }),
  category: z.string().min(2, { message: "Category must be at least 2 characters." }),
  price: z.coerce.number().positive({ message: "Price must be a positive number." }),
  costPrice: z.coerce.number().nonnegative().optional(),
  quantity: z.coerce.number().int().nonnegative({ message: "Quantity must be a non-negative integer." }),
  supplier: z.string().optional(),
  lowStockThreshold: z.coerce.number().int().nonnegative().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const defaultValues: Partial<ProductFormValues> = {
  name: "",
  category: "",
  price: 0,
  costPrice: 0,
  quantity: 0,
  supplier: "",
  lowStockThreshold: 0,
};

export default function AddProductPage() {
  const { toast } = useToast();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
    mode: "onChange",
  });

  const [images, setImages] = useState<Array<{ file: File; url: string; description: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImages = files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        description: "",
      }));
      setImages((prev) => [...prev, ...newImages]);
    }
  };

  const handleImageDescriptionChange = (idx: number, desc: string) => {
    setImages((prev) => prev.map((img, i) => (i === idx ? { ...img, description: desc } : img)));
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleClickPhoto = () => {
    fileInputRef.current?.click();
  };

  // ✅ Submit form to Express backend
  async function onSubmit(data: ProductFormValues) {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) formData.append(key, value.toString());
      });

      images.forEach((img) => {
        formData.append("images", img.file);
        formData.append("imageDescriptions", img.description);
      });

      // ⚙️ Change this URL to your backend server
      const API_URL = "http://localhost:4000/api/products";

      const res = await axios.post(API_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.status === 201) {
        toast({ title: "✅ Product Added", description: res.data.message });
        form.reset();
        setImages([]);
      } else {
        toast({
          title: "❌ Error",
          description: res.data.message || "Failed to add product.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error(error);
      toast({
        title: "❌ Error",
        description: error.response?.data?.message || "Network error. Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Add New Product</h1>
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sandalwood Agarbatti" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Incense" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 50" {...field} />
                      </FormControl>
                      <FormDescription>Enter the selling price per unit.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="costPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Price (₹)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 30" {...field} />
                      </FormControl>
                      <FormDescription>Enter the product’s purchase cost.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Initial Quantity</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 100" {...field} />
                      </FormControl>
                      <FormDescription>Enter the current stock quantity.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="supplier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supplier (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Pooja Supplies Inc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* 📸 Image Upload Section */}
              <div className="space-y-2">
                <label className="block font-medium">Product Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
                <Button type="button" onClick={handleClickPhoto} className="bg-blue-500 text-white">
                  Click Photo / Upload
                </Button>

                <div className="flex flex-wrap gap-4 mt-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="border rounded p-2 flex flex-col items-center">
                      <img src={img.url} alt={`Product ${idx + 1}`} className="w-24 h-24 object-cover mb-2" />
                      <Input
                        type="text"
                        placeholder="Description for this photo"
                        value={img.description}
                        onChange={(e) => handleImageDescriptionChange(idx, e.target.value)}
                        className="mb-2"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemoveImage(idx)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="bg-green-600 text-white hover:bg-green-700 mt-4">
                Add Product
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
