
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import React from 'react';


// Mock product list for selection - replace with actual data fetching
const products = [
  { id: "1", name: "Agarbatti (Sandalwood)" },
  { id: "2", name: "Pooja Thali (Brass)" },
  { id: "3", name: "Diya (Clay)" },
  { id: "4", name: "Camphor (Kapoor)" },
  { id: "5", name: "Ghee Wicks" },
];

const purchaseFormSchema = z.object({
  productId: z.string({ required_error: "Please select a product." }),
  quantity: z.coerce.number().int().positive({ message: "Quantity must be a positive integer." }),
  date: z.date({ required_error: "Please select a purchase date." }),
  supplier: z.string().optional(), // Add supplier field
});

type PurchaseFormValues = z.infer<typeof purchaseFormSchema>;

const defaultValues: Partial<PurchaseFormValues> = {
  quantity: 1,
  date: new Date(),
  supplier: "",
};

export default function AddPurchasePage() {
  const { toast } = useToast();
  const router = useRouter();
  const form = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseFormSchema),
    defaultValues,
    mode: "onChange",
  });

  function onSubmit(data: PurchaseFormValues) {
    // TODO: Implement actual API call to save the purchase and update inventory
    console.log("Purchase Entry:", data);
    const selectedProductName = products.find(p => p.id === data.productId)?.name || 'Unknown Product';
    toast({
      title: "Purchase Recorded",
      description: `Added ${data.quantity} units of ${selectedProductName}.`,
    });
    router.push('/purchase-log'); // Redirect back to purchase log
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Purchase Entry</h1>
      <Card>
        <CardHeader>
          <CardTitle>Purchase Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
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
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Purchased</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 50" {...field} />
                    </FormControl>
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
                      <Input placeholder="e.g., Supplier A" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Purchase Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-[240px] pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Record Purchase</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
