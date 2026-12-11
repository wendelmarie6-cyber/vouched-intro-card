import { FieldError } from "@/components/FieldError";
import { labelClass } from "@/lib/ui";

/** One form field: its label, the control, and the error under it. */
export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      <FieldError message={error} />
    </label>
  );
}
