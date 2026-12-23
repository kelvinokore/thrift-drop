import Link from "next/link";

export type CardItem = {
  id: string;
  name: string;
  price: number | string;
  size: string;
  category: string;
  condition: string;
  is_sold: boolean;
  images: string[] | null;
};

const CONDITION_STYLE: Record<string, string> = {
  new_with_tags: "bg-[#C6F432] text-black",
  like_new: "bg-[#FF4FA3] text-black",
  good: "bg-[#FFD400] text-black",
  fair: "bg-white text-black",
};

export default function ItemCard({ item }: { item: CardItem }) {
  const photo = item.images?.[0];

  return (
    <li className="border-2 border-ink bg-white shadow-hard-sm transition-transform hover:-translate-y-1">
      <Link href={`/shop/${item.id}`} className="block">
        <div className="relative aspect-square border-b-2 border-ink bg-gray-200">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt={item.name}
              className={`h-full w-full object-cover ${
                item.is_sold ? "opacity-40 grayscale" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-bold text-gray-500">
              No photo yet
            </div>
          )}

          {item.is_sold && (
            <div className="absolute left-2 top-2 -rotate-6 border-2 border-ink bg-ink px-2 py-1 text-center text-lime">
              <p className="font-display text-lg uppercase leading-none">
                Sold out
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest">
                e don go
              </p>
            </div>
          )}

          <span
            className={`absolute bottom-2 right-2 border-2 border-ink px-2 py-0.5 text-xs font-bold ${
              CONDITION_STYLE[item.condition] ?? "bg-white text-black"
            }`}
          >
            {item.condition.replace(/_/g, " ")}
          </span>
        </div>

        <div className="p-3">
          <h2 className="font-display text-lg uppercase leading-tight">
            {item.name}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {item.category} · Size {item.size}
          </p>
          <p className="mt-2 inline-block border-2 border-ink bg-lime px-2 py-0.5 text-lg font-bold">
            ₦{Number(item.price).toLocaleString()}
          </p>
        </div>
      </Link>
    </li>
  );
}