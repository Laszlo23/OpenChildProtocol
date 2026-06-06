import { useState } from "react";
import { joinWaitlist } from "@/lib/api/waitlist.functions";

const roles = [
  "Elternteil",
  "Pflegeeltern",
  "Jugendamt / Behörde",
  "Anwalt / Anwältin",
  "Psychologe / Psychologin",
  "Gericht",
  "Sonstige",
];

export function Waitlist() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(roles[0]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const result = await joinWaitlist({ data: { email, role } });
      setStatus("success");
      setMessage(result.message);
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Anmeldung fehlgeschlagen. Bitte versuchen Sie es erneut.");
    }
  }

  return (
    <section id="waitlist" className="border-y border-border bg-foreground py-24 text-background md:py-32">
      <div className="mx-auto max-w-2xl px-6 text-center md:px-10">
        <p className="eyebrow text-background/60">Early Access</p>
        <h2 className="display mt-4 text-[clamp(2rem,5vw,3.5rem)] text-background">
          Seien Sie von Anfang an dabei.
        </h2>
        <p className="mt-6 text-base leading-relaxed text-background/70">
          Tragen Sie sich für den Beta-Zugang ein. Wir informieren Sie, sobald die ersten Module verfügbar sind.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-4 text-left">
          <div>
            <label htmlFor="waitlist-email" className="sr-only">
              E-Mail
            </label>
            <input
              id="waitlist-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ihre@email.at"
              className="w-full rounded-xl border border-background/20 bg-background/10 px-4 py-3.5 text-sm text-background placeholder:text-background/40 focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="waitlist-role" className="mb-2 block text-xs text-background/60">
              Ich bin…
            </label>
            <select
              id="waitlist-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-background/20 bg-background/10 px-4 py-3.5 text-sm text-background focus:border-accent focus:outline-none"
            >
              {roles.map((r) => (
                <option key={r} value={r} className="text-foreground">
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-full bg-accent px-6 py-3.5 text-sm font-medium text-accent-foreground transition hover:bg-accent/90 disabled:opacity-60"
          >
            {status === "loading" ? "Wird gesendet…" : "Für Early Access anmelden"}
          </button>
        </form>

        {status === "success" && (
          <p className="mt-4 text-sm text-accent" role="status">
            {message}
          </p>
        )}
        {status === "error" && (
          <p className="mt-4 text-sm text-red-300" role="alert">
            {message}
          </p>
        )}

        <p className="mt-6 text-xs text-background/50">
          Mit der Anmeldung stimmen Sie unserer{" "}
          <a href="/datenschutz" className="underline underline-offset-2">
            Datenschutzerklärung
          </a>{" "}
          zu.
        </p>
      </div>
    </section>
  );
}
