"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_PHOTOS = 4;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const DEPARTMENTS = ["men", "women", "kids", "teens", "unisex"];

export async function deleteItem(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("items").delete().eq("id", id);

  revalidatePath("/admin/items");
}

export async function toggleSold(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const currentlySold = formData.get("is_sold") === "true";
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("items").update({ is_sold: !currentlySold }).eq("id", id);

  revalidatePath("/admin/items");
}

export async function updateItem(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/items");

  const back = (msg: string) =>
    redirect(`/admin/items/${id}/edit?error=${encodeURIComponent(msg)}`);

  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const size = String(formData.get("size") ?? "").trim();
  const price = Number(formData.get("price"));
  const department = String(formData.get("department") ?? "unisex");

  const costRaw = String(formData.get("cost_price") ?? "").trim();
  const cost = costRaw === "" ? null : Number(costRaw);

  if (!name || !category || !size || !(price > 0)) {
    back("Please fill name, category, size and a price");
  }
  if (!DEPARTMENTS.includes(department)) {
    back("Please choose a department");
  }
  if (cost !== null && !(cost >= 0)) {
    back("Cost price must be 0 or more");
  }

  const keptUrls = formData.getAll("keep").map(String);

  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (keptUrls.length + files.length > MAX_PHOTOS) {
    back(`An item can have at most ${MAX_PHOTOS} photos`);
  }
  for (const file of files) {
    if (!file.type.startsWith("image/")) back(`${file.name} is not an image`);
    if (file.size > MAX_BYTES) back(`${file.name} is bigger than 4 MB`);
  }

  const newUrls: string[] = [];
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("item-images")
      .upload(path, file, { contentType: file.type });

    if (uploadError) back(`Upload failed: ${uploadError.message}`);

    const { data } = supabase.storage.from("item-images").getPublicUrl(path);
    newUrls.push(data.publicUrl);
  }

  const { error } = await supabase
    .from("items")
    .update({
      name,
      description: String(formData.get("description") ?? "").trim() || null,
      price,
      size,
      category,
      department,
      condition: String(formData.get("condition")),
      brand: String(formData.get("brand") ?? "").trim() || null,
      images: [...keptUrls, ...newUrls],
    })
    .eq("id", id);

  if (error) back(error.message);

  // Cost price lives in its own admin-only table
  if (cost === null) {
    await supabase.from("item_costs").delete().eq("item_id", id);
  } else {
    const { error: costError } = await supabase
      .from("item_costs")
      .upsert({ item_id: id, cost_price: cost });
    if (costError) back(`Item saved, but the cost price was not: ${costError.message}`);
  }

  revalidatePath("/admin/items");
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/");
  redirect("/admin/items");
}