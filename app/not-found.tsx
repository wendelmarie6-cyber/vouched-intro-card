import Link from "next/link";
import { linkClass, pageClass, pageTitleClass } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Not found</h1>
      <p className="mt-4 text-lg leading-8">
        This page does not exist, or does not exist any more.
      </p>
      <p className="mt-6">
        <Link href="/" className={linkClass}>Back to the start</Link>
      </p>
    </main>
  );
}
