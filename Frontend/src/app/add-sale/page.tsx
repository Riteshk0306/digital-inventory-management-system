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
import React from "react";

type Product = { id: string; name: string; quantity: number };

const saleFormSchema = z.object({
  productId: z.string({ required_error: "Please select a product." }),
  quantitySold: z.coerce.number().int().positive({ message: "Quantity sold must be a positive integer." }),
  date: z.date({ required_error: "Please select a sale date." }),
});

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

  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    setLoading(true);
    fetch("http://localhost:4000/api/products")
      .then((r) => r.json())
      .then((items) =>
        setProducts(
          (items || []).map((p: any) => ({
            id: String(p.id),
            name: p.name,
            quantity: Number(p.quantity) || 0,
          }))
        )
      )
      .catch(() => {
        toast({
          title: "Error loading products",
          description: "Could not fetch products list.",
          variant: "destructive",
        });
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [toast]);

  async function onSubmit(data: SaleFormValues) {
    const product = products.find((p) => p.id === data.productId);

    if (product && data.quantitySold > product.quantity) {
      form.setError("quantitySold", {
        message: `Only ${product.quantity} units available.`,
      });
      toast({
        title: "Insufficient Stock",
        description: `Cannot sell ${data.quantitySold} units of ${product.name}. Only ${product.quantity} available.`,
        variant: "destructive",
      });
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: data.productId,
          quantitySold: data.quantitySold,
          date: data.date?.toISOString?.() || new Date().toISOString(),
        }),
      });

      const out = await res.json();
      if (!res.ok) throw new Error(out?.message || "Failed");

      toast({
        title: "Sale Recorded",
        description: `Sold ${data.quantitySold} units of ${product?.name || "Unknown Product"}.`,
      });

      router.push("/sales-log");
    } catch (e: any) {
      toast({
        title: "Error",
        description: e?.message || "Failed to record sale",
        variant: "destructive",
      });
    }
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
              {/* Product Dropdown */}
              <FormField
                control={form.control}
                name="productId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={loading ? "Loading products..." : "Select a product"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name} (Stock: {product.quantity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quantity Field */}
              <FormField
                control={form.control}
                name="quantitySold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Sold</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 5" {...field} />
                    </FormControl>
                    <FormDescription>Enter the number of units sold.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date Picker */}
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
                            variant="outline"
                            className={cn(
                              "w-[240px] pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={!form.formState.isValid}
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Record Sale
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
