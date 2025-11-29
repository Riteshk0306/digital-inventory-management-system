
"use client";

import React, { useState, useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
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
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter as BillTableFooter } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Trash2, FileText } from "lucide-react";

// Mock product list for selection - replace with actual data fetching
const mockProducts = [
  { id: "1", name: "Agarbatti (Sandalwood)", price: 50, stock: 100 },
  { id: "2", name: "Pooja Thali (Brass)", price: 500, stock: 20 },
  { id: "3", name: "Diya (Clay)", price: 20, stock: 200 },
  { id: "4", name: "Camphor (Kapoor)", price: 100, stock: 50 },
  { id: "5", name: "Ghee Wicks", price: 30, stock: 150 },
  { id: "6", name: "Pooja Bell (Medium)", price: 250, stock: 30 },
  { id: "7", name: "Sacred Thread (Moli)", price: 15, stock: 300 },
];

interface BillItem {
  id: string; // Unique ID for the bill item itself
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
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [billSubtotal, setBillSubtotal] = useState(0);
  const [billTax, setBillTax] = useState(0); // Example: fixed tax rate or 0
  const [billGrandTotal, setBillGrandTotal] = useState(0);

  const addItemForm = useForm<AddItemFormValues>({
    resolver: zodResolver(addItemFormSchema),
    defaultValues: defaultAddItemValues,
    mode: "onChange",
  });

  useEffect(() => {
    const subtotal = billItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 0.05; // Example 5% tax
    const taxAmount = subtotal * taxRate;
    const grandTotal = subtotal + taxAmount;

    setBillSubtotal(subtotal);
    setBillTax(taxAmount);
    setBillGrandTotal(grandTotal);
  }, [billItems]);

  function handleAddItem(data: AddItemFormValues) {
    const product = mockProducts.find(p => p.id === data.productId);
    if (!product) {
      toast({ title: "Error", description: "Selected product not found.", variant: "destructive" });
      return;
    }

    if (data.quantity > product.stock) {
      addItemForm.setError("quantity", { message: `Only ${product.stock} units available.`})
      toast({
        title: "Insufficient Stock",
        description: `Cannot add ${data.quantity} units of ${product.name}. Only ${product.stock} available.`,
        variant: "destructive",
      });
      return;
    }

    const newItem: BillItem = {
      id: Date.now().toString(), // Simple unique ID
      productId: product.id,
      productName: product.name,
      quantity: data.quantity,
      price: product.price,
      total: product.price * data.quantity,
    };

    setBillItems(prevItems => [...prevItems, newItem]);
    toast({
      title: "Item Added",
      description: `${data.quantity} x ${product.name} added to bill.`,
    });
    addItemForm.reset();
  }

  function handleRemoveItem(itemId: string) {
    setBillItems(prevItems => prevItems.filter(item => item.id !== itemId));
    toast({
      title: "Item Removed",
      description: "Item removed from bill.",
    });
  }

  function handleClearBill() {
    setBillItems([]);
    toast({
      title: "Bill Cleared",
      description: "All items removed from the current bill.",
    });
  }

  function handleFinalizeBill() {
    if (billItems.length === 0) {
      toast({
        title: "Empty Bill",
        description: "Cannot finalize an empty bill. Add some items first.",
        variant: "destructive",
      });
      return;
    }
    // TODO: Implement actual bill finalization (e.g., save to DB, print, update stock)
    console.log("Finalizing Bill:", { billItems, billSubtotal, billTax, billGrandTotal });
    toast({
      title: "Bill Finalized (Mock)",
      description: `Bill with ${billItems.length} items and total ₹${billGrandTotal.toFixed(2)} finalized.`,
    });
    // Optionally, clear the bill after finalization
    // setBillItems([]); 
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
                          {mockProducts.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} (Stock: {product.stock}, Price: ₹{product.price})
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
                    {billItems.map((item) => (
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
