
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

// Mock data for sales log - replace with actual data fetching
const salesLog = [
  { id: 1, productName: "Agarbatti (Sandalwood)", quantitySold: 10, date: "2024-07-20" },
  { id: 2, productName: "Diya (Clay)", quantitySold: 20, date: "2024-07-19" },
  { id: 3, productName: "Camphor (Kapoor)", quantitySold: 5, date: "2024-07-18" },
];

export default function SalesLogPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Sales Log</h1>
         <Button asChild>
          <Link href="/add-sale">New Sale Entry</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead className="text-right">Quantity Sold</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesLog.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.productName}</TableCell>
                  <TableCell className="text-right">{entry.quantitySold}</TableCell>
                  <TableCell>{entry.date}</TableCell>
                </TableRow>
              ))}
               {salesLog.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No sales entries yet.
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
