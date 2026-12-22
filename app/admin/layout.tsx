import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/account/login?next=/admin");
  if (user.role !== "admin") redirect("/");
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">Studio desk</h1>
        <nav className="flex gap-3 font-extrabold">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/orders">Orders</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
