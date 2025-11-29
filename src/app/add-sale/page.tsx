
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
  { id: "1", name: "Agarbatti (Sandalwood)", stock: 100 }, // Include stock for validation later
  { id: "2", name: "Pooja Thali (Brass)", stock: 20 },
  { id: "3", name: "Diya (Clay)", stock: 200 },
  { id: "4", name: "Camphor (Kapoor)", stock: 50 },
  { id: "5", name: "Ghee Wicks", stock: 150 },
];

const saleFormSchema = z.object({
  productId: z.string({ required_error: "Please select a product." }),
  quantitySold: z.coerce.number().int().positive({ message: "Quantity sold must be a positive integer." }),
  date: z.date({ required_error: "Please select a sale date." }),
});
// We can add a refinement later to check against stock:
// .refine(data => {
//    const product = products.find(p => p.id === data.productId);
//    return !product || data.quantitySold <= product.stock;
// }, { message: "Quantity sold cannot exceed available stock.", path: ["quantitySold"] });


type SaleFormValues = z.infer<typeof saleFormSchema>;

const defaultValues: Partial<SaleFormValues> = {
  quantitySold: 1,
  date: new Date(),
};

export default function AddSalePage() {
  const { toast } = useToast();
  const router = useRouter();
  const form = useForm<SaleFormValues>({
    resolver: zodResolver(saleFormSchema),
    defaultValues,
    mode: "onChange",
  });

  function onSubmit(data: SaleFormValues) {
     // TODO: Add stock check validation before submitting
     const product = products.find(p => p.id === data.productId);
     if (product && data.quantitySold > product.stock) {
        form.setError("quantitySold", { message: `Only ${product.stock} units available.` });
        toast({
          title: "Insufficient Stock",
          description: `Cannot sell ${data.quantitySold} units of ${product.name}. Only ${product.stock} available.`,
          variant: "destructive",
        })
        return;
     }

    // TODO: Implement actual API call to save the sale and update inventory
    console.log("Sale Entry:", data);
    const selectedProductName = product?.name || 'Unknown Product';
    toast({
      title: "Sale Recorded",
      description: `Sold ${data.quantitySold} units of ${selectedProductName}.`,
    });
    router.push('/sales-log'); // Redirect back to sales log
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Sale Entry</h1>
      <Card>
        <CardHeader>
          <CardTitle>Sale Details</CardTitle>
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
                control={form.control}
                name="quantitySold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Sold</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} />
                    </FormControl>
                    <FormDescription>
                      Enter the number of units sold.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Sale Date</FormLabel>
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

              <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Record Sale</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
