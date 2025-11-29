"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface PurchaseEntry {
  id: number | string;
  productName: string;
  quantity: number;
  date: string;
  supplier: string;
}

export default function PurchaseLogPage() {
  const { toast } = useToast();
  const [purchaseLog, setPurchaseLog] = useState<PurchaseEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPurchaseLog() {
      try {
        const res = await fetch("http://localhost:4000/api/purchase-log");
        if (!res.ok) throw new Error("Failed to fetch purchase log");
        const data: PurchaseEntry[] = await res.json();
        setPurchaseLog(data);
      } catch (err) {
        toast({
          title: "Error",
          description: "Failed to load purchase log",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchPurchaseLog();
  }, [toast]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Purchase Log</h1>
        <Button asChild>
          <Link href="/add-purchase">New Purchase Entry</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Supplier</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    Loading purchase entries...
                  </TableCell>
                </TableRow>
              ) : purchaseLog.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No purchase entries yet.
                  </TableCell>
                </TableRow>
              ) : (
                purchaseLog.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.productName}</TableCell>
                    <TableCell className="text-right">{entry.quantity}</TableCell>
                    <TableCell>{entry.date}</TableCell>
                    <TableCell>{entry.supplier}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
