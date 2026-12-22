import { createProductAction, saveProductAction } from "../actions";
import { listProducts } from "@/lib/db";

export const metadata = { title: "Admin products" };

export default function AdminProducts() {
  const products = listProducts(true);
  return (
    <div className="grid gap-4">
      <form action={createProductAction} className="chunk grid gap-2 p-4 md:grid-cols-5">
        <input name="name" required placeholder="Name" className="rounded-xl border-2 border-ink px-3 py-2 font-bold" />
        <select name="section" className="rounded-xl border-2 border-ink px-3 py-2 font-bold">
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
        </select>
        <input name="category" required placeholder="kurta" className="rounded-xl border-2 border-ink px-3 py-2 font-bold" />
        <input name="price" type="number" min={1} required placeholder="Price ₹" className="rounded-xl border-2 border-ink px-3 py-2 font-bold" />
        <input name="stock" type="number" min={0} required placeholder="Stock" className="rounded-xl border-2 border-ink px-3 py-2 font-bold" />
        <button className="btn md:col-span-5" type="submit">Add product</button>
      </form>
      <div className="grid gap-2">
        {products.map((product) => (
          <form key={product.id} action={saveProductAction} className="chunk grid items-center gap-2 p-3 md:grid-cols-[1fr_8rem_6rem_auto_auto]">
            <input type="hidden" name="id" value={product.id} />
            <span className="font-extrabold">{product.name.en}</span>
            <input name="price" type="number" min={1} defaultValue={product.pricePaise / 100} aria-label={`Price for ${product.name.en}`} className="rounded-xl border-2 border-ink px-2 py-1 font-bold" />
            <input name="stock" type="number" min={0} defaultValue={product.stock} aria-label={`Stock for ${product.name.en}`} className="rounded-xl border-2 border-ink px-2 py-1 font-bold" />
            <label className="font-bold"><input type="checkbox" name="active" defaultChecked={product.active} /> Visible</label>
            <button className="btn btn-ink" type="submit">Save</button>
          </form>
        ))}
      </div>
    </div>
  );
}
