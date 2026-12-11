import { DeleteAccountForm } from "@/components/DeleteAccountForm";
import { requireUser } from "@/lib/supabase/require-user";
import { pageClass, pageTitleClass, mutedTextClass, sectionTitleClass } from "@/lib/ui";

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Account</h1>
      <p className={`mt-3 ${mutedTextClass}`}>Signed in as {user.email}.</p>

      <section className="mt-12 rounded-xl border border-danger/40 bg-card p-6">
        <h2 className={sectionTitleClass}>Delete my data</h2>
        <p className="mt-3 leading-7">
          This deletes your profile, every intro card and your sign-in account, at
          once and for good. There is no copy to restore from.
        </p>
        <DeleteAccountForm />
      </section>
    </main>
  );
}
