"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_PHOTOS = 4;
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function createItem(formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const size = String(formData.get("size") ?? "").trim();
  const price = Number(formData.get("price"));

  if (!name || !category || !size || !(price > 0)) {
    redirect("/admin/items/new?error=Please+fill+name,+category,+size+and+a+price");
  }

  // Photos: keep only real image files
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

  // Upload each photo to the item-images bucket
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

  const { error } = await supabase.from("items").insert({
    name,
    description: String(formData.get("description") ?? "").trim() || null,
    price,
    size,
    category,
    condition: String(formData.get("condition")),
    brand: String(formData.get("brand") ?? "").trim() || null,
    images: imageUrls,
  });

  if (error) {
    redirect(`/admin/items/new?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/admin/items");
}