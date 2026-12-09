import { AuthForm } from "@/components/AuthForm";
import { pageClass, pageTitleClass } from "@/lib/ui";

export default function SignUpPage() {
  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Create an account</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        Eight characters at least. You can delete the account and everything in it at any time.
      </p>
      <AuthForm mode="sign-up" />
    </main>
  );
}
