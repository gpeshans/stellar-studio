import { notFound } from "next/navigation";

// Any other address under /en or /mk, such as a mistyped link, gets the 404
// page in that language, with the header and footer, rather than the plain
// English root one. Every real page matches a more specific route first.
export default function CatchAll() {
  notFound();
}
