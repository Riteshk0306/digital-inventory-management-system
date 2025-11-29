
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

// Mock data for purchase log - replace with actual data fetching
const purchaseLog = [
  { id: 1, productName: "Agarbatti (Sandalwood)", quantity: 50, date: "2024-07-15", supplier: "Supplier A" },
  { id: 2, productName: "Pooja Thali (Brass)", quantity: 10, date: "2024-07-14", supplier: "Supplier B" },
  { id: 3, productName: "Diya (Clay)", quantity: 100, date: "2024-07-13", supplier: "Supplier C" },
];

export default function PurchaseLogPage() {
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
              {purchaseLog.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.productName}</TableCell>
                  <TableCell className="text-right">{entry.quantity}</TableCell>
                  <TableCell>{entry.date}</TableCell>
                  <TableCell>{entry.supplier}</TableCell>
                </TableRow>
              ))}
              {purchaseLog.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No purchase entries yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
