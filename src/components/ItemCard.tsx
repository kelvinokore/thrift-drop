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

export default function ItemCard({ item }: { item: CardItem }) {
  const photo = item.images?.[0];

  return (
    <li className="overflow-hidden rounded-xl border">
      <Link href={`/shop/${item.id}`} className="block">
        <div className="relative aspect-square bg-gray-800">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt={item.name}
              className={`h-full w-full object-cover ${
                item.is_sold ? "opacity-50" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-500">
              No photo yet
            </div>
          )}
          {item.is_sold && (
            <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs font-bold text-white">
              SOLD OUT
            </span>
          )}
        </div>
        <div className="p-3">
          <h2 className="font-semibold">{item.name}</h2>
          <p className="text-sm text-gray-500">
            {item.category} · Size {item.size} ·{" "}
            {item.condition.replace(/_/g, " ")}
          </p>
          <p className="mt-2 text-lg font-bold">
            ₦{Number(item.price).toLocaleString()}
          </p>
        </div>
      </Link>
    </li>
  );
}