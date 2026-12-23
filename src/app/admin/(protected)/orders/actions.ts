"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function updateOrderStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id) redirect("/admin/orders");

  if (!STATUSES.includes(status)) {
    redirect(`/admin/orders/${id}?error=${encodeURIComponent("Unknown status")}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_order_status", {
    p_order_id: id,
    p_status: status,
  });

  if (error) {
    const msg = error.message.includes("CANNOT_REOPEN_CANCELLED")
      ? "A cancelled order can't be reopened, because its items may already be sold to someone else."
      : error.message;
    redirect(`/admin/orders/${id}?error=${encodeURIComponent(msg)}`);
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/items");
  revalidatePath("/shop");
  revalidatePath("/");
  redirect(`/admin/orders/${id}?saved=1`);
}