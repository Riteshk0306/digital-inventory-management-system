
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Trash2 } from "lucide-react";

// Mock data for products - replace with actual data fetching later
const products = [
  { id: 1, name: "Agarbatti (Sandalwood)", category: "Incense", price: 50, quantity: 100, supplier: "Supplier A", imageUrl: "https://in.images.search.yahoo.com/search/images?p=agarbatti+png&fr=mcafee&type=E210IN885G0&imgurl=https%3A%2F%2Fallpngfree.com%2Fpng%2Fagarbatti-png-images-download-thumbnail-1645987779.png#id=0&iurl=https%3A%2F%2Fwww.pikpng.com%2Fpngl%2Fm%2F205-2054347_sticks-png.png&action=click", imageHint: "incense sticks" },
  { id: 2, name: "Pooja Thali (Brass)", category: "Utensils", price: 500, quantity: 20, supplier: "Supplier B", imageUrl: "https://picsum.photos/150/100", imageHint: "brass plate" },
  { id: 3, name: "Diya (Clay)", category: "Lamps", price: 20, quantity: 200, supplier: "Supplier C", imageUrl: "https://picsum.photos/150/100", imageHint: "clay lamp" },
  { id: 4, name: "Camphor (Kapoor)", category: "Essentials", price: 100, quantity: 50, supplier: "Supplier A", imageUrl: "https://picsum.photos/150/100", imageHint: "camphor" },
  { id: 5, name: "Ghee Wicks", category: "Essentials", price: 30, quantity: 150, supplier: "Supplier D", imageUrl: "https://picsum.photos/150/100", imageHint: "cotton wicks" },
];

export default function ProductsPage() {
  return (
   
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/add-product">Add New Product</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map((product) => (
          <Card key={product.id} className="flex flex-col justify-between">
            <CardHeader className="p-4 pb-2">
               <Image
                 src={product.imageUrl}
                 alt={product.name}
                 width={150}
                 height={100}
                 className="w-full h-32 object-cover rounded-md mb-2"
                 data-ai-hint={product.imageHint}
               />
              <CardTitle className="text-lg">{product.name}</CardTitle>
              <CardDescription>{product.category}</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-1 text-sm">
              <p>Price: ₹{product.price}</p>
              <p>Quantity: {product.quantity}</p>
              <p>Supplier: {product.supplier}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex justify-end gap-2">
               <Button variant="outline" size="icon" asChild>
                 <Link href={`/edit-product/${product.id}`}>
                   <Pencil className="h-4 w-4" />
                   <span className="sr-only">Edit</span>
                 </Link>
               </Button>
               <Button variant="destructive" size="icon">
                 <Trash2 className="h-4 w-4" />
                 <span className="sr-only">Delete</span>
               </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
   
  );
}
