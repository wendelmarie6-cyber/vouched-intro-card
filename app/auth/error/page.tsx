import Link from "next/link";
import { linkClass, pageClass, pageTitleClass } from "@/lib/ui";

// A fixed sentence, not text from the URL: a link to this page must not be
// able to put words like "call this number" on the app's own domain.
export default function AuthErrorPage() {
  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>That link did not work</h1>
      <p className="mt-4 text-lg leading-8">
        The link may have expired, or it may already have been used.
      </p>
      <p className="mt-6">
        <Link href="/auth/login" className={linkClass}>Back to signing in</Link>
      </p>
    </main>
  );
}
