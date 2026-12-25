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

export default function ItemCard({
  item,
  className = "",
}: {
  item: CardItem;
  className?: string;
}) {
  const photo = item.images?.[0];

  return (
    <li
      className={`tv-tile overflow-hidden rounded-xl border border-night-3 bg-night-2 hover:border-lime ${className}`}
    >
      <Link href={`/shop/${item.id}`} className="block">
        <div className="relative aspect-square bg-night-3">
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
            <div className="flex h-full items-center justify-center text-sm text-mist">
              No photo yet
            </div>
          )}

          {item.is_sold && (
            <div className="absolute left-2 top-2 -rotate-6 rounded border border-lime bg-night px-2 py-1 text-center text-lime">
              <p className="font-display text-lg uppercase leading-none">
                Sold out
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest">
                e don go
              </p>
            </div>
          )}

          <span className="absolute bottom-2 right-2 rounded-full bg-night/90 px-2 py-0.5 text-xs font-semibold capitalize text-bone">
            {item.condition.replace(/_/g, " ")}
          </span>
        </div>

        <div className="p-3">
          <h2 className="font-semibold leading-tight text-bone">{item.name}</h2>
          <p className="mt-1 text-sm text-mist">
            {item.category} · Size {item.size}
          </p>
          <p className="mt-2 text-lg font-bold text-lime">
            ₦{Number(item.price).toLocaleString()}
          </p>
        </div>
      </Link>
    </li>
  );
}