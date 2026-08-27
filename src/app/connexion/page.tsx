import { signIn } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { configuredPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ suite?: string; erreur?: string }>;
}) {
  const { suite, erreur } = await searchParams;
  const configured = configuredPassword() !== null;

  return (
    <div className="flex min-h-[70dvh] flex-col justify-center gap-5">
      <header>
        <h1 className="text-2xl font-bold">Suivi</h1>
        <p className="text-sm text-muted">Habitudes et callisthénie</p>
      </header>

      {configured ? (
        <form action={signIn} className="flex flex-col gap-3">
          <input type="hidden" name="suite" value={suite ?? "/"} />
          <label className="flex flex-col gap-1 text-xs text-muted">
            Mot de passe
            <input
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              className="rounded-xl border border-line bg-panel px-3 py-3 text-base text-white"
            />
          </label>

          {erreur && (
            <p className="text-sm" style={{ color: "var(--color-miss)" }}>
              Mot de passe incorrect.
            </p>
          )}

          <SubmitButton
            pendingLabel="Connexion…"
            className="rounded-xl bg-accent py-3 text-base font-semibold text-ink active:brightness-90"
          >
            Entrer
          </SubmitButton>
        </form>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4">
          <p className="font-semibold">Accès non configuré</p>
          <p className="text-sm text-muted">
            L&apos;application refuse toute connexion tant que la variable
            d&apos;environnement <code className="text-accent">APP_PASSWORD</code> n&apos;est pas
            définie — sinon n&apos;importe qui connaissant l&apos;URL pourrait lire et modifier
            ton suivi.
          </p>
          <p className="text-sm text-muted">
            Ajoute-la dans les variables du projet (Vercel) ou dans{" "}
            <code className="text-accent">.env.local</code> en local, puis redéploie.
          </p>
        </div>
      )}
    </div>
  );
}
