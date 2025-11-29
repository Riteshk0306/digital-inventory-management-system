
"use client";

import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
// Removed GeistMono import as it was causing an error and not explicitly used for now.
// import { GeistMono } from 'geist/font/mono'; 
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset, SidebarHeader, SidebarTrigger, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator, SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar';
import { Toaster } from "@/components/ui/toaster";
import Link from 'next/link';
import { Package, ShoppingCart, Receipt, PlusCircle, BarChart, LogIn, FileText } from 'lucide-react';
import { usePathname } from 'next/navigation';

// Metadata needs to be exported statically if possible, or generated dynamically
// For now, we keep it simple as it was. If dynamic metadata is needed based on client-side
// rendering, it would require a different approach.
// export const metadata: Metadata = {
// title: 'Shree Hari Inventory',
// description: 'Inventory management for Pooja accessories and temple products',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <html lang="en">
      <head>
        {/* Metadata can be placed here or managed via Next.js head component in pages */}
        <title>Shree Hari Inventory</title>
        <meta name="description" content="Inventory management for Pooja accessories and temple products" />
      </head>
      <body className={`${GeistSans.variable} font-sans antialiased`}>
        {isLoginPage ? (
          <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
            {children}
          </main>
        ) : (
          <SidebarProvider defaultOpen>
            <Sidebar>
              <SidebarHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Shree Hari</h2>
                  <SidebarTrigger className="hidden md:flex" />
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/products">
                        <Package />
                        <span>Products</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/purchase-log">
                        <ShoppingCart />
                        <span>Purchase Log</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/sales-log">
                        <Receipt />
                        <span>Sales Log</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/billing">
                        <FileText />
                        <span>Billing</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/add-product">
                        <PlusCircle />
                        <span>Add Product</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/reports">
                        <BarChart />
                        <span>Reports</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarSeparator />
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link href="/login">
                        <LogIn />
                        <span>Login</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
              <SidebarFooter>
                {/* Optional Footer Content */}
              </SidebarFooter>
            </Sidebar>
            <SidebarInset className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-6 md:hidden">
                <h2 className="text-xl font-semibold text-foreground">Shree Hari</h2>
                <SidebarTrigger />
              </div>
              {children}
            </SidebarInset>
          </SidebarProvider>
        )}
        <Toaster />
      </body>
    </html>
  );
}
