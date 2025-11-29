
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
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from "react";

const productFormSchema = z.object({
  name: z.string().min(2, { message: "Product name must be at least 2 characters." }),
  category: z.string().min(2, { message: "Category must be at least 2 characters." }),
  price: z.coerce.number().positive({ message: "Price must be a positive number." }),
  quantity: z.coerce.number().int().nonnegative({ message: "Quantity must be a non-negative integer." }),
  supplier: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

// Mock data fetching function - replace with actual API call
async function fetchProduct(id: string | string[] | undefined) {
   // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  // In a real app, fetch from your backend:
  // const response = await fetch(`/api/products/${id}`);
  // const data = await response.json();
  // return data;

  // Mock data:
   const products = [
    { id: "1", name: "Agarbatti (Sandalwood)", category: "Incense", price: 50, quantity: 100, supplier: "Supplier A" },
    { id: "2", name: "Pooja Thali (Brass)", category: "Utensils", price: 500, quantity: 20, supplier: "Supplier B" },
    { id: "3", name: "Diya (Clay)", category: "Lamps", price: 20, quantity: 200, supplier: "Supplier C" },
    { id: "4", name: "Camphor (Kapoor)", category: "Essentials", price: 100, quantity: 50, supplier: "Supplier A" },
    { id: "5", name: "Ghee Wicks", category: "Essentials", price: 30, quantity: 150, supplier: "Supplier D" },
  ];
  return products.find(p => p.id === id);
}


export default function EditProductPage() {
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const productId = params.id;
  const [loading, setLoading] = useState(true);
  const [productNotFound, setProductNotFound] = useState(false);

   const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {}, // Default values will be set after fetching data
    mode: "onChange",
  });

   useEffect(() => {
    if (productId) {
      setLoading(true);
      fetchProduct(productId)
        .then(productData => {
          if (productData) {
            form.reset(productData); // Set form values
          } else {
             setProductNotFound(true);
          }
        })
        .catch(error => {
          console.error("Failed to fetch product:", error);
           toast({
            title: "Error",
            description: "Failed to load product data.",
            variant: "destructive",
          });
           setProductNotFound(true); // Treat fetch errors as not found for simplicity
        })
        .finally(() => setLoading(false));
    }
   }, [productId, form, toast]);


  function onSubmit(data: ProductFormValues) {
    // TODO: Implement actual API call to update the product
    console.log("Updating product:", productId, data);
    toast({
      title: "Product Updated",
      description: `Successfully updated ${data.name}.`,
    });
    router.push('/products'); // Redirect back to products list
  }

   if (loading) {
    return <div>Loading product details...</div>; // Replace with Skeleton loader if desired
  }

   if (productNotFound) {
     return (
       <div className="text-center">
         <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
         <p>The product you are looking for does not exist.</p>
          <Button onClick={() => router.push('/products')} className="mt-4">Back to Products</Button>
       </div>
     );
   }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Edit Product</h1>
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Quantity</FormLabel>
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
              <div className="flex gap-2">
                 <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Save Changes</Button>
                 <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
               </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
