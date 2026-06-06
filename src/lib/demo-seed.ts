/**
 * Demo sample data — Maria Roberts / Liam Roberts Obsorge case (Wien).
 * One-click seed for exploring dashboard, memos, vault, board, agent.
 */

import { buildCourtLetterDraft } from "@/lib/case-master";
import type { MemoType } from "@/lib/case-memo";
import { saveManualDeadline } from "@/lib/dashboard";
import {
  type LocalBoardMessage,
  type LocalCase,
  type LocalDocument,
  type LocalInvite,
  type LocalMember,
  type LocalMemo,
  type LocalTimelineEvent,
  type LocalUser,
  localLogin,
  localSetCases,
  localSetDocuments,
  localSetInvites,
  localSetMembers,
  localSetMemos,
  localSetMessages,
  localSetTimelineEvents,
  markDemoSeeded,
} from "@/lib/local-auth";

export const DEMO_EMAIL = "demo@kinderstimme.at";
export const DEMO_NAME = "Maria Roberts";
export const DEMO_USER_ID = "00000000-0000-4000-a000-000000000001";
export const DEMO_CASE_ID = "00000000-0000-4000-a000-000000000002";

const DEMO_MASTER = {
  title: "Obsorge Liam Roberts — Wien",
  region: "Wien",
  childFullName: "Liam Roberts",
  childBirthDate: "2018-03-14",
  guardianFullName: "Maria Roberts",
  guardianAddress: "Neubaugasse 12/4",
  guardianPostalCode: "1070",
  guardianCity: "Wien",
  guardianPhone: "+43 664 123 4567",
  caseNumber: "12 Ob 45/24w",
  courtName: "Bezirksgericht Innere Stadt Wien",
  courtAddress: "Schmerlingplatz 11, 1010 Wien",
};

function daysAgo(n: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function daysFromNow(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(9, 0, 0, 0);
  return d;
}

function fakeHash(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  return Math.abs(h).toString(16).padStart(8, "0").repeat(8);
}

function buildMemos(caseId: string, userId: string): LocalMemo[] {
  const specs: {
    body: string;
    mood: number | null;
    daysAgo: number;
    authorName?: string;
    role?: string;
    memoType?: MemoType;
    witnesses?: string[];
    meta?: LocalMemo["meta"];
  }[] = [
    {
      daysAgo: 56,
      mood: 1,
      memoType: "photo_proof",
      meta: {
        attachmentName: "Liam_Fussball_2026-01.jpg",
        contradictsClaim: "Es wurde behauptet, Liam verweigere Freizeitaktivitäten — Foto zeigt freiwillige Teilnahme.",
      },
      body: "Liam beim Fußballtraining — motiviert und lachend. Trainer bestätigt normale Teilnahme.",
    },
    {
      daysAgo: 49,
      mood: 0,
      body: "Regelmäßiger Übergabetag. Liam hat seine Schultasche selbst gepackt. Keine besonderen Vorkommnisse.",
    },
    {
      daysAgo: 42,
      mood: -1,
      body: "Nach dem Telefonat mit Papa wirkte Liam still und wollte nicht über die Schule sprechen.",
    },
    {
      daysAgo: 38,
      memoType: "official_meeting",
      meta: { officialWith: "Mag. Sandra Huber, MA 10 — Jugendamt Wien", location: "Gumpendorfer Straße 66" },
      witnesses: ["Dr. Eva Brunner"],
      body: "Gespräch beim Jugendamt: Schulsituation besprochen. Vereinbarung: gemeinsame E-Mail-Kommunikation nur über sachliche Themen. Nächster Termin in 6 Wochen.",
    },
    {
      daysAgo: 35,
      mood: -2,
      memoType: "photo_proof",
      authorName: "Klaudia Roberts",
      role: "supporter",
      meta: {
        attachmentName: "Telefonat-Protokoll-Oma.txt",
        contradictsClaim: "Behauptung: Liam sei dauerhaft unglücklich — Oma hört ihn traurig, aber nicht „dauerhaft“.",
      },
      body: "Oma Klaudia Roberts hatte ein Telefonat mit Liam — er klang sehr traurig und nicht wirklich glücklich. Sie macht sich Sorgen um seine Stimmung.",
    },
    {
      daysAgo: 30,
      memoType: "judicial_concern",
      meta: { judgeName: "Mag. … — BG Innere Stadt Wien" },
      witnesses: ["Dr. Eva Brunner", "Klaudia Roberts"],
      body: "Im Termin wurde erneut ohne Begründung die von uns beantragte Besuchserweiterung abgelehnt — obwohl Liam stabil wirkt. Wir bitten um schriftliche Begründung.",
    },
    {
      daysAgo: 28,
      mood: 0,
      body: "Schulgespräch: Liam ist in Mathe etwas zurück, aber in Deutsch engagiert. Lehrerin empfiehlt feste Hausaufgaben-Routine.",
    },
    {
      daysAgo: 21,
      mood: 1,
      body: "Gemeinsamer Nachmittag im Prater — Liam lacht viel, isst normal, schläft gut ein.",
    },
    {
      daysAgo: 14,
      mood: -1,
      body: "Liam berichtet von Bauchweh vor dem Besuch beim anderen Elternteil. Kein Druck — nur zuhören und Trost.",
    },
    {
      daysAgo: 10,
      mood: 0,
      body: "Erstes Gespräch mit Kinderpsychologin Dr. Eva Brunner. Liam war anfangs zurückhaltend, dann offener.",
    },
    {
      daysAgo: 5,
      mood: 1,
      body: "Liam hat eine gute Schulnote in Sachunterricht mitgebracht — stolz gezeigt und gefeiert.",
    },
    {
      daysAgo: 1,
      mood: -1,
      body: "Abends kurz geweint, ohne konkreten Auslöser zu nennen. Einschlafritual geholfen — morgens wieder neutral.",
    },
  ];

  const memos: LocalMemo[] = [];
  for (const s of specs) {
    const occurredAt = daysAgo(s.daysAgo, 14 + (s.daysAgo % 5));
    const recordedAt = daysAgo(s.daysAgo - 1, 10);
    const authorName = s.authorName ?? DEMO_NAME;
    const authorRole = s.role ?? "parent";
    const authorId = s.role === "supporter" ? "00000000-0000-4000-a000-000000000003" : userId;
    const memoType = s.memoType ?? "general";
    const witnesses = s.witnesses ?? [];
    const meta = s.meta ?? {};
    const contentHash = fakeHash(
      JSON.stringify({
        caseId,
        body: s.body,
        mood: s.mood,
        memoType,
        occurredAt,
      }),
    );
    memos.push({
      id: crypto.randomUUID(),
      caseId,
      body: s.body,
      moodScore: s.mood as LocalMemo["moodScore"],
      memoType,
      witnesses,
      meta,
      authorId,
      authorRole,
      authorName,
      occurredAt,
      recordedAt,
      contentHash,
    });
  }
  return memos.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
}

function buildDocuments(caseId: string): LocalDocument[] {
  const courtLetter = buildCourtLetterDraft(
    DEMO_MASTER,
    "court_letter",
    "Ich bitte um eine kindgerechte Regelung der Besuchszeiten und eine schriftliche Bestätigung des nächsten Verhandlungstermins. Liam braucht Planbarkeit und beide Bezugspersonen ohne Druck.",
  );
  const youthLetter = buildCourtLetterDraft(
    DEMO_MASTER,
    "letter_youth_office",
    "Ich möchte kooperativ mit dem Jugendamt zusammenarbeiten und bitte um ein Gespräch zur aktuellen Situation in der Schule.",
  );
  const appealDraft = buildCourtLetterDraft(
    DEMO_MASTER,
    "appeal_draft",
    "Der Beschluss vom 12.03.2026 sieht eine zu starke Einschränkung des Kontakts vor. Ich beantrage eine Anpassung im Sinne des Kindeswohls.",
  );

  return [
    {
      id: "demo-doc-001",
      caseId,
      fileName: "Gerichtsschreiben_Stellungnahme.txt",
      cid: "bafkdemo001stellungnahme",
      anchorStatus: "anchored",
      contentHash: fakeHash(courtLetter),
      docType: "text/plain",
      createdAt: daysAgo(30),
    },
    {
      id: "demo-doc-002",
      caseId,
      fileName: "Brief_Jugendamt_Wien.txt",
      cid: "bafkdemo002jugendamt",
      anchorStatus: "anchored",
      contentHash: fakeHash(youthLetter),
      docType: "text/plain",
      createdAt: daysAgo(25),
    },
    {
      id: "demo-doc-003",
      caseId,
      fileName: "Beschluss_Obsorge_2024.pdf",
      cid: "bafkdemo003beschluss",
      anchorStatus: "anchored",
      contentHash: fakeHash("beschluss-pdf-demo"),
      docType: "application/pdf",
      createdAt: daysAgo(90),
    },
    {
      id: "demo-doc-004",
      caseId,
      fileName: "Rekurs_Entwurf.txt",
      cid: "bafkdemo004rekurs",
      anchorStatus: "pending",
      contentHash: fakeHash(appealDraft),
      docType: "text/plain",
      createdAt: daysAgo(7),
    },
    {
      id: "demo-doc-005",
      caseId,
      fileName: "Besuchsprotokoll_Maerz.txt",
      cid: "bafkdemo005besuch",
      anchorStatus: "pending",
      contentHash: fakeHash("besuchsprotokoll-demo"),
      docType: "text/plain",
      createdAt: daysAgo(3),
    },
    {
      id: "demo-doc-006",
      caseId,
      fileName: "Liam_Prater_2026.jpg",
      cid: "bafkdemo006foto",
      anchorStatus: "anchored",
      contentHash: fakeHash("foto-liam-prater"),
      docType: "image/jpeg",
      digitalCopyText: "Foto-Nachweis: Liam im Prater, lachend — siehe Fall-Memo vom gleichen Tag.",
      createdAt: daysAgo(21),
    },
  ];
}

function buildMessages(caseId: string, userId: string): LocalBoardMessage[] {
  return [
    {
      id: crypto.randomUUID(),
      caseId,
      authorId: userId,
      authorRole: "parent",
      authorName: DEMO_NAME,
      body: "Liebe Beteiligte — ich halte unsere Kommunikation hier sachlich. Liam braucht Stabilität. Nächster Übergabetag: Freitag 15:00, wie vereinbart.",
      createdAt: daysAgo(20),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      authorId: "00000000-0000-4000-a000-000000000004",
      authorRole: "lawyer",
      authorName: "Dr. Eva Brunner",
      body: "Guten Tag. Ich habe die Stellungnahme geprüft — bitte bis 15.06. Rekursfrist im Blick behalten. Gerne besprechen wir den Entwurf am Montag.",
      createdAt: daysAgo(12),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      authorId: "00000000-0000-4000-a000-000000000003",
      authorRole: "supporter",
      authorName: "Klaudia Roberts",
      body: "Ich bin für Liam da und melde Beobachtungen nur über Memos — ohne Schuldzuweisungen. Danke für die Einladung.",
      createdAt: daysAgo(8),
    },
  ];
}

function buildTimeline(caseId: string, userId: string): LocalTimelineEvent[] {
  return [
    {
      id: crypto.randomUUID(),
      caseId,
      eventType: "hearing",
      title: "Verhandlung Obsorge",
      body: "Termin am 22.06.2026, 09:00 — Saal 3, BG Innere Stadt",
      occurredAt: daysFromNow(16).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      eventType: "deadline",
      title: "Frist Rekurs",
      body: "Rekursfrist endet am 15.06.2026 — bitte rechtzeitig einbringen",
      occurredAt: daysFromNow(9).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      eventType: "document_upload",
      title: "Beschluss hochgeladen",
      body: "Obsorge-Beschluss im Vault gesichert",
      occurredAt: daysAgo(90),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      eventType: "memo",
      title: "Fall-Memo",
      body: "Oma Klaudia: Liam klang traurig am Telefon",
      occurredAt: daysAgo(35),
    },
    {
      id: crypto.randomUUID(),
      caseId,
      eventType: "board_message",
      title: "Neue Nachricht",
      body: "Sachliche Kommunikation im Board",
      occurredAt: daysAgo(20),
    },
  ];
}

function buildMembers(): LocalMember[] {
  return [
    { userId: DEMO_USER_ID, email: DEMO_EMAIL, displayName: DEMO_NAME, role: "parent" },
    {
      userId: "00000000-0000-4000-a000-000000000004",
      email: "eva.brunner@kanzlei.at",
      displayName: "Dr. Eva Brunner",
      role: "lawyer",
    },
    {
      userId: "00000000-0000-4000-a000-000000000003",
      email: "klaudia.roberts@email.at",
      displayName: "Klaudia Roberts",
      role: "supporter",
    },
  ];
}

function buildPendingInvites(caseId: string): LocalInvite[] {
  return [
    {
      id: crypto.randomUUID(),
      caseId,
      email: "psychologe@beispiel.at",
      displayName: "Dr. Thomas Weiss",
      role: "psychologist",
      token: "demoinvitepsych00001",
      message: "Bitte unterstützen Sie uns bei der Einschätzung der Stimmungsskala.",
      status: "pending",
      createdAt: daysAgo(4),
    },
  ];
}

export interface DemoSeedResult {
  user: LocalUser;
  caseId: string;
  reset: boolean;
}

/** Populate localStorage with a full demo case. Safe to call repeatedly (resets demo data). */
/** Populate localStorage with a full demo case. Safe to call repeatedly (resets demo data). */
export function seedDemoEnvironment(reset = true): DemoSeedResult {
  const user = localLogin(DEMO_EMAIL, DEMO_NAME, DEMO_USER_ID);

  const demoCase: LocalCase = {
    id: DEMO_CASE_ID,
    createdAt: daysAgo(120),
    ...DEMO_MASTER,
  };

  localSetCases(user.id, [demoCase]);

  const memos = buildMemos(DEMO_CASE_ID, user.id);
  localSetMemos(DEMO_CASE_ID, memos);
  localSetDocuments(DEMO_CASE_ID, buildDocuments(DEMO_CASE_ID));
  localSetMessages(DEMO_CASE_ID, buildMessages(DEMO_CASE_ID, user.id));
  localSetTimelineEvents(DEMO_CASE_ID, buildTimeline(DEMO_CASE_ID, user.id));
  localSetMembers(DEMO_CASE_ID, buildMembers());

  const existingInvites = reset ? [] : [];
  localSetInvites([...existingInvites, ...buildPendingInvites(DEMO_CASE_ID)]);

  localStorage.removeItem(`ks_manual_deadlines_${DEMO_CASE_ID}`);
  saveManualDeadline(DEMO_CASE_ID, "Übergabe Liam — Schule", daysFromNow(3));
  saveManualDeadline(DEMO_CASE_ID, "Gespräch Anwältin", daysFromNow(5));

  markDemoSeeded();

  return { user, caseId: DEMO_CASE_ID, reset };
}

export const DEMO_LOGIN_HINT = {
  email: DEMO_EMAIL,
  name: DEMO_NAME,
  passwordNote: "Kein Passwort nötig — Demo-Modus speichert alles lokal im Browser.",
};
