import { api } from "encore.dev/api";
import { db } from "../shared/db";
import { BUNDESLAENDER, K_ANONYMITY } from "./aggregate";

export { getIndex, getIndexByBundesland, listBundeslaender } from "./aggregate";

interface SeedResponse {
  procedureFacts: number;
  publicCases: number;
  anonymousReports: number;
  procedureChecks: number;
  publishedDocuments: number;
}

const SEED_FACTS: {
  bundesland: string;
  duration_months: number;
  contact_break: boolean;
  child_heard: boolean;
  expert_report: boolean;
  decision_changed: boolean;
  appeal_successful: boolean;
  days_to_first_hearing: number;
  days_to_first_contact: number;
}[] = [];

for (const bl of BUNDESLAENDER) {
  for (let i = 0; i < 8; i++) {
    SEED_FACTS.push({
      bundesland: bl,
      duration_months: 8 + (i % 18),
      contact_break: i % 3 === 0,
      child_heard: i % 4 !== 0,
      expert_report: i % 2 === 0,
      decision_changed: i % 5 === 0,
      appeal_successful: i % 6 === 0,
      days_to_first_hearing: 30 + i * 12,
      days_to_first_contact: 45 + i * 15,
    });
  }
}

const SEED_CASES = [
  {
    slug: "wien-obsorge-2024",
    title: "Obsorge-Verfahren mit Gutachten",
    summary: "Nach Trennung der Eltern wurde die Obsorge neu geregelt. Das Kind wurde im Verlauf persönlich angehört.",
    bundesland: "Wien",
    topic: "obsorge",
    duration_months: 14,
    outcome: "Geteilte Obsorge",
    child_heard: true,
    decision_changed: false,
    status: "abgeschlossen",
    facts: ["Kind persönlich angehört", "Sachverständigengutachten eingeholt", "Beide Elternteile angehört"],
  },
  {
    slug: "steiermark-kontaktabbruch",
    title: "Kontaktabbruch über 8 Monate",
    summary: "Umgang wurde ausgesetzt. Dokumentation des Kontaktabbruchs über mehrere Monate.",
    bundesland: "Steiermark",
    topic: "kontaktabbruch",
    duration_months: 18,
    outcome: "Umgang teilweise wiederhergestellt",
    child_heard: false,
    decision_changed: true,
    status: "entscheidung_geaendert",
    facts: ["Kontaktabbruch dokumentiert", "Entscheidung später geändert", "Rekurs eingelegt"],
  },
  {
    slug: "ooe-pflegefamilie",
    title: "Verfahren mit Pflegefamilie",
    summary: "Kind lebt in Pflegefamilie. Verfahren zur Klärung des Umgangsrechts der leiblichen Eltern.",
    bundesland: "Oberösterreich",
    topic: "pflegefamilie",
    duration_months: 22,
    outcome: "Umgangsregelung",
    child_heard: true,
    decision_changed: false,
    status: "laufend",
    facts: ["Pflegefamilie eingebunden", "Kind angehört", "Regelmäßige Berichte"],
  },
  {
    slug: "tirol-gutachten",
    title: "Psychologisches Gutachten im Verfahren",
    summary: "Einrichtung eines psychologischen Gutachtens zur Klärung der Kindeswohl-Situation.",
    bundesland: "Tirol",
    topic: "gutachten",
    duration_months: 11,
    outcome: "Gutachten berücksichtigt",
    child_heard: true,
    decision_changed: false,
    status: "abgeschlossen",
    facts: ["Gutachten eingeholt", "Beide Seiten dokumentiert", "Fristen eingehalten"],
  },
  {
    slug: "noe-kontaktrecht",
    title: "Kontaktrecht nach Scheidung",
    summary: "Streit um Umgangszeiten nach Scheidung. Gerichtliche Festlegung eines Kontaktmodells.",
    bundesland: "Niederösterreich",
    topic: "kontaktrecht",
    duration_months: 9,
    outcome: "Kontaktmodell festgelegt",
    child_heard: true,
    decision_changed: false,
    status: "abgeschlossen",
    facts: ["Kontaktmodell definiert", "Kind angehört", "Mediation versucht"],
  },
  {
    slug: "salzburg-rekurs",
    title: "Erfolgreicher Rekurs im Obsorgeverfahren",
    summary: "Erstinstanzliche Entscheidung wurde durch Rekurs teilweise geändert.",
    bundesland: "Salzburg",
    topic: "rekurs",
    duration_months: 26,
    outcome: "Rekurs teilweise erfolgreich",
    child_heard: true,
    decision_changed: true,
    status: "entscheidung_geaendert",
    facts: ["Rekurs eingelegt", "Entscheidung geändert", "Rechtsvertretung vorhanden"],
  },
  {
    slug: "kaernten-obsorge",
    title: "Obsorge bei dokumentierter Gewalt",
    summary: "Verfahren mit dokumentierten Gewaltvorwürfen. Besondere Sorgfalt bei Anhörungen.",
    bundesland: "Kärnten",
    topic: "obsorge",
    duration_months: 16,
    outcome: "Alleinerziehende Obsorge",
    child_heard: true,
    decision_changed: false,
    status: "abgeschlossen",
    facts: ["Gewalt dokumentiert", "Schutzmaßnahmen", "Kind angehört"],
  },
  {
    slug: "vorarlberg-kontakt",
    title: "Kontaktrecht ohne Anhörung des Kindes",
    summary: "Verfahren in dem das Kind in erster Instanz nicht persönlich angehört wurde.",
    bundesland: "Vorarlberg",
    topic: "kontaktrecht",
    duration_months: 12,
    outcome: "Anhörung nachgeholt",
    child_heard: false,
    decision_changed: true,
    status: "entscheidung_geaendert",
    facts: ["Kind initial nicht angehört", "Nachgeholte Anhörung", "Entscheidung angepasst"],
  },
];

export const seed = api(
  { expose: true, method: "POST", path: "/transparency/seed" },
  async (): Promise<SeedResponse> => {
    let procedureFacts = 0;
    for (const f of SEED_FACTS) {
      await db.exec`
        INSERT INTO procedure_facts (bundesland, duration_months, contact_break, child_heard, expert_report, decision_changed, appeal_successful, days_to_first_hearing, days_to_first_contact, source)
        VALUES (${f.bundesland}, ${f.duration_months}, ${f.contact_break}, ${f.child_heard}, ${f.expert_report}, ${f.decision_changed}, ${f.appeal_successful}, ${f.days_to_first_hearing}, ${f.days_to_first_contact}, 'seed')
      `;
      procedureFacts++;
    }

    let publicCases = 0;
    for (const c of SEED_CASES) {
      const row = await db.queryRow<{ id: string }>`
        INSERT INTO public_case_profiles (slug, title, summary, bundesland, topic, duration_months, outcome, child_heard, decision_changed, status, facts)
        VALUES (${c.slug}, ${c.title}, ${c.summary}, ${c.bundesland}, ${c.topic}, ${c.duration_months}, ${c.outcome}, ${c.child_heard}, ${c.decision_changed}, ${c.status}, ${JSON.stringify(c.facts)}::jsonb)
        ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
        RETURNING id
      `;
      if (row) {
        await db.exec`DELETE FROM public_case_timeline WHERE case_profile_id = ${row.id}`;
        await db.exec`
          INSERT INTO public_case_timeline (case_profile_id, occurred_at, title, description, sort_order)
          VALUES (${row.id}, NOW() - INTERVAL '6 months', 'Verfahren eingeleitet', 'Erste Mitteilung des Jugendamts.', 1)
        `;
        await db.exec`
          INSERT INTO public_case_timeline (case_profile_id, occurred_at, title, description, sort_order)
          VALUES (${row.id}, NOW() - INTERVAL '3 months', 'Anhörung', 'Gerichtliche Anhörung durchgeführt.', 2)
        `;
        publicCases++;
      }
    }

    const reportTypes = ["verzoegerung", "fehlende_anhoerung", "kontaktabbruch", "gutachten", "kommunikation"];
    let anonymousReports = 0;
    for (let i = 0; i < 12; i++) {
      await db.exec`
        INSERT INTO anonymous_reports (bundesland, problem_type, duration_months, child_heard, contact_break, expert_report, decision_corrected, description)
        VALUES (${BUNDESLAENDER[i % 9]}, ${reportTypes[i % 5]}, ${6 + i}, ${i % 2 === 0}, ${i % 3 === 0}, ${i % 2 === 1}, ${i % 4 === 0}, 'Anonyme strukturierte Meldung ohne personenbezogene Daten.')
      `;
      anonymousReports++;
    }

    let procedureChecks = 0;
    for (let score of [42, 58, 67, 73, 81, 91]) {
      await db.exec`
        INSERT INTO procedure_checks (bundesland, child_heard, both_parents_heard, expert_report, both_sides_docs, documented_violence, contact_break_months, decision_changed, open_deadlines, legal_representation, transparency_score, score_breakdown)
        VALUES ('Wien', true, false, true, true, false, 3, false, true, true, ${score}, '[]'::jsonb)
      `;
      procedureChecks++;
    }

    let publishedDocuments = 0;
    for (const title of ["Gerichtsbeschluss (geschwärzt)", "Jugendamt-Protokoll (geschwärzt)", "Anhörungsprotokoll (geschwärzt)"]) {
      await db.exec`
        INSERT INTO published_documents (title, redacted_cid, content_hash, status)
        VALUES (${title}, ${"bafkseed" + publishedDocuments}, ${"a".repeat(64)}, 'approved')
      `;
      publishedDocuments++;
    }

    return { procedureFacts, publicCases, anonymousReports, procedureChecks, publishedDocuments };
  },
);
