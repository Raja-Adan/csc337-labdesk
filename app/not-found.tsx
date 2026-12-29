import Link from "next/link";
export default function Missing() {
  return (
    <>
      <small>404</small>
      <h1>Equipment not found</h1>
      <p>
        This link may be outdated. Check the catalogue for current equipment.
      </p>
      <Link href="/resources" className="btn">
        Browse equipment
      </Link>
    </>
  );
}
