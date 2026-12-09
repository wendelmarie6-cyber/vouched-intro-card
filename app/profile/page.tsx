import { ProfileForm } from "@/components/ProfileForm";
import { getProfile } from "@/lib/db";
import { requireUser } from "@/lib/supabase/require-user";
import { pageClass, pageTitleClass } from "@/lib/ui";

export default async function ProfilePage() {
  await requireUser();
  const profile = await getProfile();

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Your profile</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        Five short answers. Only these go to the AI model that writes your card: no
        name, no email. Use what you would say out loud in the room.
      </p>
      <ProfileForm profile={profile} />
    </main>
  );
}
