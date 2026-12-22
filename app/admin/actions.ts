"use server";

import { revalidatePath } from "next/cache";
import { createProductAdmin, updateProductAdmin } from "@/lib/admin";
import { setOrderStatus } from "@/lib/orders";
import { getUser } from "@/lib/session";

async function adminOnly() {
  const user = await getUser();
  if (!user || user.role !== "admin") throw new Error("forbidden");
}

export async function saveProductAction(formData: FormData) {
  await adminOnly();
  updateProductAdmin(Number(formData.get("id")), {
    price: Number(formData.get("price")),
    stock: Number(formData.get("stock")),
    active: formData.get("active") === "on",
  });
  revalidatePath("/admin/products");
}

export async function createProductAction(formData: FormData) {
  await adminOnly();
  createProductAdmin({
    name: String(formData.get("name") ?? ""),
    section: String(formData.get("section") ?? ""),
    category: String(formData.get("category") ?? ""),
    price: Number(formData.get("price")),
    stock: Number(formData.get("stock")),
  });
  revalidatePath("/admin/products");
}

export async function orderStatusAction(formData: FormData) {
  await adminOnly();
  setOrderStatus(Number(formData.get("id")), String(formData.get("status") ?? ""));
  revalidatePath("/admin/orders");
}
