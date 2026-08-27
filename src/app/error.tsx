"use client";

/** Le cas le plus probable ici : la base Neon n'est pas encore branchée. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDbSetup =
    error.message.includes("DATABASE_URL") ||
    /relation .* does not exist/i.test(error.message);

  return (
    <div className="flex flex-col gap-4 pt-10">
      <h1 className="text-xl font-bold">
        {isDbSetup ? "Base de données à configurer" : "Une erreur est survenue"}
      </h1>

      {isDbSetup ? (
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-slate-300">
          <li>
            Crée un projet sur <span className="text-accent">neon.tech</span> et copie la
            chaîne de connexion.
          </li>
          <li>
            Colle-la dans <code className="text-accent">.env.local</code> sous{" "}
            <code className="text-accent">DATABASE_URL</code>.
          </li>
          <li>
            Lance <code className="text-accent">npm run db:setup</code> pour créer les tables.
          </li>
        </ol>
      ) : (
        <p className="text-sm text-muted">{error.message}</p>
      )}

      <button
        type="button"
        onClick={reset}
        className="self-start rounded-xl border border-line px-4 py-2 text-sm active:bg-panel"
      >
        Réessayer
      </button>
    </div>
  );
}
