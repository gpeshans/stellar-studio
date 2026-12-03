import type { Metadata } from "next";
import Link from "next/link";
import { NOT_FOUND_TITLE } from "@/lib/metadata";

export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
};

// For addresses outside /mk and /en, which get no layout, fonts or styles:
// the localised 404 page's look, in plain inline styles.
export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff", color: "#000", fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
        <div style={{ maxWidth: 640, minHeight: "70vh", margin: "0 auto", padding: "96px 24px", lineHeight: 1.6 }}>
          <p style={{ fontSize: 15, color: "#6b6b6b", margin: 0 }}>404</p>
          <h1 style={{ fontSize: 36, fontWeight: 400, lineHeight: 1.15, margin: "8px 0 0" }}>Page not found</h1>
          <p style={{ fontSize: 17, margin: "16px 0 0" }}>
            The page you are looking for does not exist or has been moved.
          </p>
          <p style={{ fontSize: 21, margin: "28px 0 0" }}>
            <Link href="/" style={{ color: "#1f4fd8", textDecoration: "none" }}>
              Back to home
            </Link>
          </p>
        </div>
      </body>
    </html>
  );
}
