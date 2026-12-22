import { orderStatusAction } from "../actions";
import { formatINR } from "@/lib/money";
import { listAllOrders } from "@/lib/orders";
import { ORDER_FLOW } from "@/lib/types";

export const metadata = { title: "Admin orders" };

export default function AdminOrders() {
  const orders = listAllOrders();
  const statuses = [...ORDER_FLOW, "cancelled" as const];
  return (
    <div className="grid gap-3">
      {orders.length === 0 ? <p className="font-bold">No orders yet.</p> : null}
      {orders.map((order) => (
        <form key={order.id} action={orderStatusAction} className="chunk grid gap-2 p-4">
          <input type="hidden" name="id" value={order.id} />
          <p className="text-xl font-black">{order.publicId} · {formatINR(order.totalPaise)}</p>
          <p className="font-bold">{order.name} · {order.city} · {order.paymentMethod}</p>
          <p className="text-sm font-bold">{order.items.map((item) => `${item.name} × ${item.qty}`).join(", ")}</p>
          <div className="flex flex-wrap gap-2">
            <label className="font-bold">
              Status
              <select name="status" defaultValue={order.status} className="ml-2 rounded-full border-2 border-ink px-2 py-1">
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <button className="btn btn-ink" type="submit">Save</button>
          </div>
        </form>
      ))}
    </div>
  );
}
