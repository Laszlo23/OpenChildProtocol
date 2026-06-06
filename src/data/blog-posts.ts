export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: "fallverfolgung" | "erziehung" | "recht" | "transparenz" | "plattform";
  tags: string[];
  publishedAt: string;
  author: string;
  readingMinutes: number;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "kindeswohl-dokumentation-2026",
    title: "Warum sachliche Dokumentation Kindeswohl schützt — nicht eskaliert",
    excerpt:
      "Memos, Fotos und Zeitstempel sind kein Waffenarsenal — sie geben Kindern Stabilität, wenn Erwachsene im Streit sind.",
    category: "erziehung",
    tags: ["Kindeswohl", "Memos", "Transparenz", "Co-Parenting"],
    publishedAt: "2026-03-01",
    author: "KinderStimme Redaktion",
    readingMinutes: 6,
    content: `## Das Kind steht im Mittelpunkt

Wenn Familienverfahren laufen, spüren Kinder Spannung — oft ohne die Worte dafür zu haben. Sachliche Dokumentation entlastet: Sie ersetzt nicht Liebe und Anwesenheit, aber sie schafft **Nachvollziehbarkeit** für Gerichte und Behörden.

### Was hilft wirklich?

- **Kurze Memos** nach Besuchen oder Telefonaten — ohne Schuldzuweisungen
- **Foto-Nachweise** nur dort, wo das Gegenteil behauptet wird — immer mit Kontext
- **Offizielle Termine** beim Jugendamt sofort notieren — wer, wann, was vereinbart wurde

### Positive Erziehung in schweren Zeiten

Bindungsorientierte Erziehung heißt: vorhersehbare Routinen, ruhige Sprache, keine Ultimaten. Kinder brauchen das Gefühl, dass Erwachsene **für** sie organisieren — nicht **gegen** jemanden kämpfen.

> KinderStimme unterstützt Eltern dabei, strukturiert zu bleiben — damit das Kind gehört wird, nicht der Konflikt.`,
  },
  {
    slug: "fall-liam-wien-transparenz",
    title: "Fallverfolgung: Was der Transparenz-Index in Wien zeigt",
    excerpt:
      "Aggregierte Daten aus dokumentierten Obsorge-Verfahren — ohne Personen zu benennen, aber mit klaren Mustern.",
    category: "fallverfolgung",
    tags: ["Wien", "Obsorge", "Transparenz-Index", "Fallbibliothek"],
    publishedAt: "2026-02-20",
    author: "KinderStimme Analyse",
    readingMinutes: 8,
    content: `## Muster statt Einzelschicksale

Der Transparenz-Index bündelt anonymisierte Verfahrensdaten. In Wien sehen wir wiederkehrende Themen:

- Verzögerte Kindesanhörungen
- Kontaktabbrüche über drei Monate
- Fehlende Gutachten bei komplexen Konstellationen

### Was Eltern tun können

Nutzen Sie den **Fall-Check**, um Lücken in der eigenen Dokumentation zu erkennen — nicht um zu werten, sondern um **orientiert** zu handeln.

Fälle in der Fallbibliothek sind **redigiert** und dienen der öffentlichen Aufklärung.`,
  },
  {
    slug: "fehlentscheidungen-erkennen",
    title: "Fehlentscheidungen erkennen — sachlich, mit Zeugen, fürs Kind",
    excerpt:
      "Wenn Gerichte wiederholt ohne Begründung benachteiligen: dokumentieren, nicht dramatisieren.",
    category: "fallverfolgung",
    tags: ["Richter", "Rekurs", "Zeugen", "Nachweis"],
    publishedAt: "2026-02-10",
    author: "KinderStimme Redaktion",
    readingMinutes: 7,
    content: `## Richterliche Benachteiligung dokumentieren

Nicht jede ungünstige Entscheidung ist „Fehlentscheidung". Wenn aber **Muster** erkennbar sind — wiederholte Ablehnungen ohne Begründung, Ignorieren von Gutachten — hilft eine **Chronik**:

1. Datum, Aktenzeichen, Inhalt der Entscheidung
2. **Zeugen** (Anwalt, Vertrauensperson)
3. Nächste Frist (Rekurs) im Kalender

KinderStimme-Memos vom Typ „Richterliche Benachteiligung" sichern Zeitstempel und Hash — für spätere Prüfung, nicht für öffentliche Hetze.`,
  },
  {
    slug: "agent-familienrecht-oesterreich",
    title: "KI-Familienagent mit aktuellem österreichischem Recht",
    excerpt:
      "ABGB, KKG, UN-KRK — der Agent nutzt länderspezifische Wissensbasis, nicht generische Chat-Antworten.",
    category: "recht",
    tags: ["Agent", "ABGB", "Familienrecht", "Österreich"],
    publishedAt: "2026-01-28",
    author: "KinderStimme Tech",
    readingMinutes: 5,
    content: `## Recht, das zum Land passt

Der Agent kombiniert:

- **Strukturierte Rechtsbasis** (AT, DE, CH)
- **Fall-Stammdaten** aus dem Vault
- **Tonfall**: Kind im Mittelpunkt, kooperative Elternschaft

Er ersetzt keinen Anwalt — aber er formuliert Schreiben, erkennt Fristen und erklärt Verfahren in verständlicher Sprache.

Stand der Wissensbasis wird laufend gepflegt. Für Rekurse und Strategie: immer anwaltliche Beratung.`,
  },
  {
    slug: "forum-eltern-austausch",
    title: "Neues Elternforum: Erfahrungen teilen — anonym und respektvoll",
    excerpt:
      "Austausch ohne Facebook-Gruppen-Chaos: moderiert, kindzentriert, sachlich.",
    category: "plattform",
    tags: ["Forum", "Community", "Eltern", "Austausch"],
    publishedAt: "2026-03-05",
    author: "KinderStimme Team",
    readingMinutes: 4,
    content: `## Gemeinsam stärker — ohne Hetze

Das **öffentliche Forum** ist für Eltern, Vertrauenspersonen und Fachleute:

- Fragen zu Verfahren und Erziehung
- Tipps zur Dokumentation
- Keine Personenangriffe, keine Kinderfotos

Regeln: Kindeswohl first. Moderation bei Verstößen. Keine Rechtsberatung im Forum — dafür Agent und Anwalt.`,
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function blogPostsByCategory(category?: BlogPost["category"]): BlogPost[] {
  const sorted = [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  if (!category) return sorted;
  return sorted.filter((p) => p.category === category);
}
