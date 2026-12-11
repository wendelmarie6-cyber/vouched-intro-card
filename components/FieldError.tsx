import { errorTextClass } from "@/lib/ui";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className={`mt-1 ${errorTextClass}`}>{message}</p>;
}
