import Link from "next/link";
import { linkClass, mutedTextClass, pageClass, pageTitleClass } from "@/lib/ui";

export default function SignUpSuccessPage() {
  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Check your email</h1>
      <p className="mt-4 text-lg leading-8">
        We sent you a link. Open it and your account is ready.
      </p>
      <p className={`mt-6 ${mutedTextClass}`}>
        Already confirmed? <Link href="/auth/login" className={linkClass}>Sign in</Link>
      </p>
    </main>
  );
}
