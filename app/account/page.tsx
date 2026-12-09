import { DeleteAccountForm } from "@/components/DeleteAccountForm";
import { requireUser } from "@/lib/supabase/require-user";
import { pageClass, pageTitleClass } from "@/lib/ui";

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Account</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">Signed in as {user.email}.</p>

      <section className="mt-12 rounded-xl border border-red-200 p-6 dark:border-red-900">
        <h2 className="text-xl font-semibold">Delete my data</h2>
        <p className="mt-3 leading-7">
          This deletes your profile, every intro card and your sign-in account, at
          once and for good. There is no copy to restore from.
        </p>
        <DeleteAccountForm />
      </section>
    </main>
  );
}
