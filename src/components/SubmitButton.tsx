"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  className = "",
  pendingLabel,
  title,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  title?: string;
  style?: React.CSSProperties;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      title={title}
      style={style}
      className={`disabled:opacity-50 ${className}`}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
