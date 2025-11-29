"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type BillItem = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
};

type Bill = {
  id: string;
  billNumber: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  grandTotal: number;
  createdAt: string;
};

export default function SalesLogPage() {
  const { toast } = useToast();
  const [bills, setBills] = React.useState<Bill[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const BACKEND_URL = "http://localhost:4000";

  React.useEffect(() => {
    const fetchBills = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${BACKEND_URL}/api/bills`);
        
        if (!res.ok) {
          const errorText = await res.text();
          let errorMessage = "Failed to fetch bills";
          try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorMessage;
          } catch {
            errorMessage = `Server error: ${res.status} ${res.statusText}`;
          }
          throw new Error(errorMessage);
        }

        const data: Bill[] = await res.json();
        setBills(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error("Error fetching bills:", err);
        toast({
          title: "Error",
          description: err?.message || "Failed to load sales log. Please ensure the backend server is running.",
          variant: "destructive",
        });
        setBills([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, [toast]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Sales Log</h1>
        <Button asChild>
          <Link href="/billing">Create New Bill</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bills History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground py-8">Loading bills...</p>
          ) : bills.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {bills.map((bill) => (
                <AccordionItem key={bill.id} value={bill.id} className="border-b">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex justify-between items-center w-full pr-4">
                      <div className="text-left">
                        <div className="font-semibold">{bill.billNumber}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(bill.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">₹{bill.grandTotal.toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">
                          {bill.items.length} item{bill.items.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pt-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product Name</TableHead>
                            <TableHead className="text-center">Quantity</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {bill.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.productName}</TableCell>
                              <TableCell className="text-center">{item.quantity}</TableCell>
                              <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-semibold">
                                ₹{item.total.toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))}
                          <TableRow className="border-t">
                            <TableCell colSpan={3} className="text-right font-semibold">
                              Subtotal
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              ₹{bill.subtotal.toFixed(2)}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={3} className="text-right font-semibold">
                              Tax (5%)
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              ₹{bill.tax.toFixed(2)}
                            </TableCell>
                          </TableRow>
                          <TableRow className="border-t-2 border-primary">
                            <TableCell colSpan={3} className="text-right font-bold text-lg">
                              Grand Total
                            </TableCell>
                            <TableCell className="text-right font-bold text-lg">
                              ₹{bill.grandTotal.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-center text-muted-foreground py-8">No bills found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
