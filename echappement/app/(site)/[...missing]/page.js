import { notFound } from "next/navigation";

// Any address no route claims: render the site's 404 inside the site chrome (header, footer).
export default function Missing() {
  notFound();
}
