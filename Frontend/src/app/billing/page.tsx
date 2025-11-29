"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter as BillTableFooter } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash2, FileText } from "lucide-react";

// Type for product fetched from backend
interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface BillItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

const addItemFormSchema = z.object({
  productId: z.string().min(1, "Please select a product."),
  quantity: z.coerce.number().int().positive("Quantity must be a positive integer."),
});

type AddItemFormValues = z.infer<typeof addItemFormSchema>;

const defaultAddItemValues: Partial<AddItemFormValues> = {
  productId: "",
  quantity: 1,
};

export default function BillingPage() {
  const { toast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [billSubtotal, setBillSubtotal] = useState(0);
  const [billTax, setBillTax] = useState(0);
  const [billGrandTotal, setBillGrandTotal] = useState(0);

  const addItemForm = useForm<AddItemFormValues>({
    resolver: zodResolver(addItemFormSchema),
    defaultValues: defaultAddItemValues,
    mode: "onChange",
  });

  // Fetch products from backend
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("http://localhost:4000/api/products");
        const data = await res.json();
        setProducts((data || []).map((p: any) => ({
          id: String(p.id),
          name: p.name,
          price: Number(p.price),
          stock: Number(p.quantity),
        })));
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to load products",
          variant: "destructive",
        });
        setProducts([]);
      }
    }
    fetchProducts();
  }, [toast]);

  // Recalculate totals whenever billItems change
  useEffect(() => {
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 0.05;
    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    setBillSubtotal(subtotal);
    setBillTax(taxAmount);
    setBillGrandTotal(grandTotal);
  }, [billItems]);

  function handleAddItem(data: AddItemFormValues) {
    const product = products.find(p => p.id === data.productId);
    if (!product) {
      toast({ title: "Error", description: "Selected product not found.", variant: "destructive" });
      return;
    }

    if (data.quantity > product.stock) {
      addItemForm.setError("quantity", { message: `Only ${product.stock} units available.`});
      toast({
        title: "Insufficient Stock",
        description: `Cannot add ${data.quantity} units of ${product.name}. Only ${product.stock} available.`,
        variant: "destructive",
      });
      return;
    }

    const newItem: BillItem = {
      id: Date.now().toString(),
      productId: product.id,
      productName: product.name,
      quantity: data.quantity,
      price: product.price,
      total: product.price * data.quantity,
    };

    setBillItems(prevItems => [...prevItems, newItem]);
    toast({
      title: "Item Added",
      description: `${data.quantity} × ${product.name} added to bill.`,
    });
    addItemForm.reset();
  }

  function handleRemoveItem(itemId: string) {
    setBillItems(prevItems => prevItems.filter(item => item.id !== itemId));
    toast({ title: "Item Removed", description: "Item removed from bill." });
  }

  function handleClearBill() {
    setBillItems([]);
    toast({ title: "Bill Cleared", description: "All items removed from the current bill." });
  }

  async function handleFinalizeBill() {
    if (billItems.length === 0) {
      toast({
        title: "Empty Bill",
        description: "Cannot finalize an empty bill. Add some items first.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Record each sale sequentially to avoid race conditions and ID collisions
      for (const item of billItems) {
        try {
          const response = await fetch("http://localhost:4000/api/sales", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              productId: item.productId,
              quantitySold: item.quantity,
              date: new Date().toISOString(),
            }),
          });

          if (!response.ok) {
            let errorMessage = `Failed to record sale for ${item.productName}`;
            try {
              const error = await response.json();
              errorMessage = error.message || errorMessage;
            } catch {
              errorMessage = `Server error (${response.status}): ${response.statusText}`;
            }
            throw new Error(errorMessage);
          }

          // Small delay to ensure unique IDs
          await new Promise(resolve => setTimeout(resolve, 10));
        } catch (itemError: any) {
          console.error(`Error recording sale for ${item.productName}:`, itemError);
          throw new Error(`Failed to record sale for ${item.productName}: ${itemError.message || itemError}`);
        }
      }

      // Save the complete bill
      const billNumber = `BILL-${Date.now()}`;
      const billResponse = await fetch("http://localhost:4000/api/bills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          billNumber,
          items: billItems,
          subtotal: billSubtotal,
          tax: billTax,
          grandTotal: billGrandTotal,
        }),
      });

      if (!billResponse.ok) {
        throw new Error("Failed to save bill record");
      }

      // Refresh products to get updated stock
      const res = await fetch("http://localhost:4000/api/products");
      const data = await res.json();
      setProducts((data || []).map((p: any) => ({
        id: String(p.id),
        name: p.name,
        price: Number(p.price),
        stock: Number(p.quantity),
      })));

      toast({
        title: "Bill Finalized",
        description: `Bill ${billNumber} with ${billItems.length} items and total ₹${billGrandTotal.toFixed(2)} finalized.`,
      });

      // Clear the bill after successful finalization
      setBillItems([]);
    } catch (err: any) {
      console.error("Error finalizing bill:", err);
      const errorMessage = err?.message || err?.toString() || "Failed to finalize bill. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <FileText className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Automatic Billing System</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Add Item to Bill</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...addItemForm}>
              <form onSubmit={addItemForm.handleSubmit(handleAddItem)} className="space-y-6">
                <FormField
                  control={addItemForm.control}
                  name="productId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} (Stock: {product.stock})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addItemForm.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  <PlusCircle className="mr-2 h-4 w-4" /> Add to Bill
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Current Bill</CardTitle>
          </CardHeader>
          <CardContent>
            {billItems.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No items in the bill yet. Add items using the form on the left.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-center">Qty</TableHead>
                      <TableHead className="text-right">Price/Unit</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-center">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {billItems.map(item => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell className="text-center">{item.quantity}</TableCell>
                        <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right">₹{item.total.toFixed(2)}</TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove Item</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <BillTableFooter>
                    <TableRow>
                      <TableCell colSpan={3} className="text-right font-semibold">Subtotal</TableCell>
                      <TableCell className="text-right font-semibold">₹{billSubtotal.toFixed(2)}</TableCell>
                      <TableCell />
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={3} className="text-right font-semibold">Tax (5%)</TableCell>
                      <TableCell className="text-right font-semibold">₹{billTax.toFixed(2)}</TableCell>
                      <TableCell />
                    </TableRow>
                    <TableRow className="border-t-2 border-primary">
                      <TableCell colSpan={3} className="text-right font-bold text-lg">Grand Total</TableCell>
                      <TableCell className="text-right font-bold text-lg">₹{billGrandTotal.toFixed(2)}</TableCell>
                      <TableCell />
                    </TableRow>
                  </BillTableFooter>
                </Table>
              </div>
            )}
          </CardContent>
          {billItems.length > 0 && (
            <CardFooter className="flex justify-end space-x-2 pt-4 border-t">
              <Button variant="outline" onClick={handleClearBill}>
                Clear Bill
              </Button>
              <Button onClick={handleFinalizeBill} className="bg-accent text-accent-foreground hover:bg-accent/90">
                Finalize Bill
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
