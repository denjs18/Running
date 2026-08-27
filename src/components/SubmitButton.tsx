"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  className = "",
  pendingLabel,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      title={title}
      className={`disabled:opacity-50 ${className}`}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
