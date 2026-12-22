import { listProducts } from "@/lib/db";
import { listAllOrders } from "@/lib/orders";

export const metadata = { title: "Admin" };

export default function AdminHome() {
  const products = listProducts(true);
  const orders = listAllOrders();
  const stock = products.reduce((sum, product) => sum + product.stock, 0);
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <p className="chunk p-4 text-2xl font-black">{products.length} products</p>
      <p className="chunk p-4 text-2xl font-black">{orders.length} orders</p>
      <p className="chunk p-4 text-2xl font-black">{stock} pieces in stock</p>
    </div>
  );
}
