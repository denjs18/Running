import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-3 pt-10">
      <h1 className="text-xl font-bold">Page introuvable</h1>
      <p className="text-sm text-muted">Cette séance n&apos;existe pas ou a été supprimée.</p>
      <Link href="/" className="rounded-xl border border-line px-4 py-2 text-sm active:bg-panel">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
