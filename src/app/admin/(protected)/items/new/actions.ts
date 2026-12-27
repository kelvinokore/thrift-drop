"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_PHOTOS = 4;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const DEPARTMENTS = ["men", "women", "kids", "teens", "unisex"];

export async function createItem(formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const size = String(formData.get("size") ?? "").trim();
  const price = Number(formData.get("price"));
  const department = String(formData.get("department") ?? "unisex");

  const costRaw = String(formData.get("cost_price") ?? "").trim();
  const cost = costRaw === "" ? null : Number(costRaw);

  if (!name || !category || !size || !(price > 0)) {
    redirect("/admin/items/new?error=Please+fill+name,+category,+size+and+a+price");
  }
  if (!DEPARTMENTS.includes(department)) {
    redirect("/admin/items/new?error=Please+choose+a+department");
  }
  if (cost !== null && !(cost >= 0)) {
    redirect("/admin/items/new?error=Cost+price+must+be+0+or+more");
  }

  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length > MAX_PHOTOS) {
    redirect(`/admin/items/new?error=${encodeURIComponent(`Please choose at most ${MAX_PHOTOS} photos`)}`);
  }
  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      redirect(`/admin/items/new?error=${encodeURIComponent(`${file.name} is not an image`)}`);
    }
    if (file.size > MAX_BYTES) {
      redirect(`/admin/items/new?error=${encodeURIComponent(`${file.name} is bigger than 4 MB`)}`);
    }
  }

  const imageUrls: string[] = [];
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("item-images")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      redirect(`/admin/items/new?error=${encodeURIComponent(`Upload failed: ${uploadError.message}`)}`);
    }

    const { data } = supabase.storage.from("item-images").getPublicUrl(path);
    imageUrls.push(data.publicUrl);
  }

  const { data: created, error } = await supabase
    .from("items")
    .insert({
      name,
      description: String(formData.get("description") ?? "").trim() || null,
      price,
      size,
      category,
      department,
      condition: String(formData.get("condition")),
      brand: String(formData.get("brand") ?? "").trim() || null,
      images: imageUrls,
    })
    .select("id")
    .single();

  if (error || !created) {
    redirect(`/admin/items/new?error=${encodeURIComponent(error?.message ?? "Could not save the item")}`);
  }

  if (cost !== null) {
    const { error: costError } = await supabase
      .from("item_costs")
      .upsert({ item_id: created.id, cost_price: cost });

    if (costError) {
      redirect(
        `/admin/items/${created.id}/edit?error=${encodeURIComponent(
          `Item saved, but the cost price was not: ${costError.message}`
        )}`
      );
    }
  }

  redirect("/admin/items");
}