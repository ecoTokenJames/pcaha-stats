import Link from "next/link";

/**
 * A player's name, linking to their career page. Withheld names stay plain text
 * (their career page doesn't exist).
 */
export function PlayerName({ id, name, className = "font-medium text-gray-900" }: { id: number; name: string; className?: string }) {
  if (name === "Name withheld") return <span className={className}>{name}</span>;
  return (
    <Link href={`/players/${id}`} className={`${className} hover:text-blue-700 hover:underline`}>
      {name}
    </Link>
  );
}
