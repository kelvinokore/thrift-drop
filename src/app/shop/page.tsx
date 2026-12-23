import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ItemCard from "@/components/ItemCard";

type Params = {
  department?: string;
  category?: string;
  size?: string;
  condition?: string;
};

const DEPARTMENTS = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "kids", label: "Kids" },
  { value: "teens", label: "Teens" },
  { value: "unisex", label: "Unisex" },
];

const CONDITIONS = [
  { value: "new_with_tags", label: "New with tags" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

function buildHref(current: Params, change: Partial<Params>) {
  const next = { ...current, ...change };
  const qs = new URLSearchParams();
  if (next.department) qs.set("department", next.department);
  if (next.category) qs.set("category", next.category);
  if (next.size) qs.set("size", next.size);
  if (next.condition) qs.set("condition", next.condition);
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

function FilterGroup({
  title,
  options,
  active,
  current,
  field,
}: {
  title: string;
  options: { value: string; label: string }[];
  active?: string;
  current: Params;
  field: keyof Params;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-gray-600">{title}</p>
      <div className="flex flex-wrap gap-2">
        <Link
          href={buildHref(current, { [field]: undefined })}
          className={`rounded-full border-2 border-black px-3 py-1 text-sm font-medium ${
            !active ? "bg-black text-white" : "bg-white"
          }`}
        >
          All
        </Link>
        {options.map((o) => (
          <Link
            key={o.value}
            href={buildHref(current, { [field]: o.value })}
            className={`rounded-full border-2 border-black px-3 py-1 text-sm font-medium ${
              active === o.value ? "bg-black text-white" : "bg-white"
            }`}
          >
            {o.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await connection();

  const params = await searchParams;
  const supabase = await createClient();

  const { data: all } = await supabase
    .from("items")
    .select("category, size");

  const categories = [...new Set((all ?? []).map((r) => r.category))].sort();
  const sizes = [...new Set((all ?? []).map((r) => r.size))].sort();

  let query = supabase
    .from("items")
    .select("id, name, price, size, category, condition, is_sold, images")
    .order("is_sold", { ascending: true })
    .order("created_at", { ascending: false });

  if (params.department) query = query.eq("department", params.department);
  if (params.category) query = query.eq("category", params.category);
  if (params.size) query = query.eq("size", params.size);
  if (params.condition) query = query.eq("condition", params.condition);

  const { data: items, error } = await query;

  return (
    <>
      <div className="mt-6 space-y-4">
        <FilterGroup
          title="Department"
          options={DEPARTMENTS}
          active={params.department}
          current={params}
          field="department"
        />
        <FilterGroup
          title="Category"
          options={categories.map((c) => ({ value: c, label: c }))}
          active={params.category}
          current={params}
          field="category"
        />
        <FilterGroup
          title="Size"
          options={sizes.map((s) => ({ value: s, label: s }))}
          active={params.size}
          current={params}
          field="size"
        />
        <FilterGroup
          title="Condition"
          options={CONDITIONS}
          active={params.condition}
          current={params}
          field="condition"
        />
      </div>

      {error && (
        <p className="mt-6 text-red-600">Could not load items: {error.message}</p>
      )}

      {items && items.length === 0 && (
        <p className="mt-8 text-gray-600">
          Nothing dey here for these filters.{" "}
          <Link href="/shop" className="underline">
            Clear filters
          </Link>
        </p>
      )}

      <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {items?.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </ul>
    </>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Shop</h1>
        <Link href="/" className="text-sm underline">
          Home
        </Link>
      </div>
      <Suspense fallback={<p className="mt-6 text-gray-600">Loading...</p>}>
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}