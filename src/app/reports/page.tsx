
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function ReportsPage() {
  // Mock data or calculations for reports
  const totalItemsSold = 35; // Example value
  const lowStockItems = [ // Example value
    { name: "Pooja Thali (Brass)", quantity: 2 },
    { name: "Camphor (Kapoor)", quantity: 5 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Total Items Sold (Example)</CardTitle>
             <CardDescription>Total units sold across all products.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{totalItemsSold}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Alerts (Example)</CardTitle>
            <CardDescription>Items running low on stock (e.g., less than 10).</CardDescription>
          </CardHeader>
          <CardContent>
            {lowStockItems.length > 0 ? (
              <ul className="space-y-2">
                {lowStockItems.map((item, index) => (
                  <li key={index} className="flex items-center justify-between text-sm">
                    <span>
                       <AlertCircle className="inline-block w-4 h-4 mr-2 text-destructive" />
                      {item.name}
                    </span>
                     <span className="font-medium">{item.quantity} left</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No items are currently low on stock.</p>
            )}
          </CardContent>
        </Card>
      </div>

       <Card>
          <CardHeader>
            <CardTitle>More Reports Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Detailed sales trends, purchase summaries, and profit analysis will be available here in the future.</p>
          </CardContent>
        </Card>

    </div>
  );
}
