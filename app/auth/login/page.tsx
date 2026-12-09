import { AuthForm } from "@/components/AuthForm";
import { pageClass, pageTitleClass } from "@/lib/ui";

export default function LoginPage() {
  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Sign in</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        Your profile and your cards are visible to you only.
      </p>
      <AuthForm mode="login" />
    </main>
  );
}
