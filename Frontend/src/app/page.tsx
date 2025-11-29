
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to the products page as the main dashboard view
  redirect('/products');
}
