import Link from "next/link";
import type { Equipment } from "@/lib/models";
export function Card({ item }: { item: Equipment }) {
  return (
    <Link className="panel card" href={"/resources/" + item.id}>
      <small>{item.location}</small>
      <h2>{item.name}</h2>
      <p>{item.description}</p>
      <div className="mt-auto flex justify-between">
        <span className="badge">
          {item.available} of {item.quantity} available
        </span>
        ↗
      </div>
    </Link>
  );
}
