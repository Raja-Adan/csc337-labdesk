import Link from "next/link";
import "./globals.css";
export const metadata = {
  title: "Labdesk | Campus equipment",
  description: "Find and borrow lab equipment on campus.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link href="/" className="brand">
              <span>◫</span> Labdesk
            </Link>
            <Link href="/resources">Equipment</Link>
            <Link href="/dashboard">My loans</Link>
            <Link href="/login" className="outlineBtn">
              Sign in
            </Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <b>Labdesk</b>
          <span>Adan Usman Raja · Fa23-bcs-010</span>
          <Link href="/staff">Staff</Link>
        </footer>
      </body>
    </html>
  );
}
