"use client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from "react";

type SaleLog = { id: string; productName: string; quantitySold: number; date: string };
type Product = { id: string; name: string; price: number; costPrice: number };

function getMonth(dateStr: string) {
  return dateStr.slice(0, 7); // "YYYY-MM"
}

function getDay(dateStr: string) {
  return dateStr.slice(0, 10); // "YYYY-MM-DD"
}

export default function ReportsPage() {
  const [salesLog, setSalesLog] = useState<SaleLog[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("http://localhost:4000/api/sales-log").then(r => r.ok ? r.json() : []),
      fetch("http://localhost:4000/api/products").then(r => r.ok ? r.json() : []),
    ])
    .then(([salesData, productsData]) => {
      setSalesLog(salesData || []);
      setProducts(productsData || []);
      setLoading(false);
    })
    .catch(() => {
      setError("Failed to load data");
      setLoading(false);
    });
  }, []);

  // Create a map of product prices for calculations
  const productPriceMap = new Map(products.map(p => [p.name, { price: p.price, costPrice: p.costPrice }]));

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const today = new Date().toISOString().slice(0, 10);

  // Filter sales for current month
  const monthlySales = salesLog.filter(s => getMonth(s.date) === currentMonth);
  
  // Filter sales for today
  const dailySales = salesLog.filter(s => getDay(s.date) === today);

  // Calculate monthly totals
  const monthlyRevenue = monthlySales.reduce((sum, s) => {
    const productInfo = productPriceMap.get(s.productName);
    return sum + (productInfo?.price || 0) * s.quantitySold;
  }, 0);

  const monthlyCost = monthlySales.reduce((sum, s) => {
    const productInfo = productPriceMap.get(s.productName);
    return sum + (productInfo?.costPrice || 0) * s.quantitySold;
  }, 0);

  const monthlyProfit = monthlyRevenue - monthlyCost;

  // Calculate daily totals
  const dailyRevenue = dailySales.reduce((sum, s) => {
    const productInfo = productPriceMap.get(s.productName);
    return sum + (productInfo?.price || 0) * s.quantitySold;
  }, 0);

  const dailyCost = dailySales.reduce((sum, s) => {
    const productInfo = productPriceMap.get(s.productName);
    return sum + (productInfo?.costPrice || 0) * s.quantitySold;
  }, 0);

  const dailyProfit = dailyRevenue - dailyCost;

  // Group monthly sales by day
  const monthlySalesByDay: Record<string, { revenue: number; quantity: number }> = {};
  monthlySales.forEach(s => {
    const day = getDay(s.date);
    const productInfo = productPriceMap.get(s.productName);
    if (!monthlySalesByDay[day]) {
      monthlySalesByDay[day] = { revenue: 0, quantity: 0 };
    }
    monthlySalesByDay[day].revenue += (productInfo?.price || 0) * s.quantitySold;
    monthlySalesByDay[day].quantity += s.quantitySold;
  });

  const monthlyDays = Object.entries(monthlySalesByDay)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .reverse()
    .slice(0, 7); // Last 7 days

  // Top selling products this month
  const productSalesMap: Record<string, number> = {};
  monthlySales.forEach(s => {
    productSalesMap[s.productName] = (productSalesMap[s.productName] || 0) + s.quantitySold;
  });
  const topProducts = Object.entries(productSalesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Sales Reports</h1>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Sales</CardTitle>
                <CardDescription>Today's revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">₹{dailyRevenue.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {dailySales.length} transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Daily Profit</CardTitle>
                <CardDescription>Today's profit</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">₹{dailyProfit.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Revenue: ₹{dailyRevenue.toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Sales</CardTitle>
                <CardDescription>This month ({currentMonth})</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">₹{monthlyRevenue.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {monthlySales.length} transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Profit</CardTitle>
                <CardDescription>This month profit</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">₹{monthlyProfit.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Revenue: ₹{monthlyRevenue.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Daily Sales Breakdown (Last 7 Days) */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Sales Breakdown (Last 7 Days)</CardTitle>
              <CardDescription>Revenue and quantity sold per day</CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyDays.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Quantity Sold</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyDays.map(([day, data]) => (
                      <TableRow key={day}>
                        <TableCell className="font-medium">
                          {new Date(day).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </TableCell>
                        <TableCell className="text-right">{data.quantity}</TableCell>
                        <TableCell className="text-right font-semibold">
                          ₹{data.revenue.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-muted-foreground text-center py-4">No sales data available</p>
              )}
            </CardContent>
          </Card>

          {/* Top Selling Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products (This Month)</CardTitle>
              <CardDescription>Products with highest sales quantity</CardDescription>
            </CardHeader>
            <CardContent>
              {topProducts.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead className="text-right">Quantity Sold</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topProducts.map(([productName, quantity]) => (
                      <TableRow key={productName}>
                        <TableCell className="font-medium">{productName}</TableCell>
                        <TableCell className="text-right font-semibold">{quantity}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-muted-foreground text-center py-4">No sales this month</p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
