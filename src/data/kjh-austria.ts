/** Kinder- und Jugendhilfe, Anlaufstellen und Soforthilfe — Österreich (9 Bundesländer + bundesweit). */

export interface HelpContact {
  name: string;
  role: string;
  phone?: string;
  url?: string;
  note?: string;
}

export interface BundeslandHelp {
  id: string;
  name: string;
  jugendamt: string;
  contacts: HelpContact[];
  localTip: string;
}

export const NATIONAL_HOTLINES: HelpContact[] = [
  {
    name: "Rat auf Draht",
    role: "Kostenlose Beratung für Kinder, Jugendliche und Eltern — 24/7",
    phone: "147",
    url: "https://www.rataufdraht.at/",
    note: "Anonym, vertraulich, sofort erreichbar wenn es Ihrem Kind oder Ihnen schlecht geht.",
  },
  {
    name: "e-Rat auf Draht",
    role: "Online-Beratung (Chat) für Kinder und Jugendliche",
    url: "https://www.rataufdraht.at/online-beratung/",
    note: "Wenn Telefonieren schwer fällt — besonders für Jugendliche.",
  },
  {
    name: "Notruf",
    role: "Akute Gefahr für Leib und Leben",
    phone: "112",
    note: "Polizei, Feuerwehr, Rettung — bei unmittelbarer Bedrohung.",
  },
  {
    name: "Nummer gegen Kummer (Eltern)",
    role: "Telefonische Elternberatung — Mo–Fr",
    phone: "0800 111 0550",
    url: "https://www.nummergegenkummer.de/",
    note: "Wenn Sie als Elternteil überfordert sind und jemanden zum Reden brauchen.",
  },
  {
    name: "Kinder- und Jugendanwaltschaft",
    role: "Unabhängige Vertretung der Rechte von Kindern und Jugendlichen",
    url: "https://www.kinderman.at/",
    note: "Bei Amtsführung, fehlender Anhörung oder wenn das Kind keine Stimme hat.",
  },
  {
    name: "116000 — Vermisste Kinder",
    role: "Europäische Hotline",
    phone: "116000",
    url: "https://www.116000.at/",
  },
];

export const IMMEDIATE_STEPS = [
  {
    step: 1,
    title: "Sicherheit zuerst",
    body: "Ist Ihr Kind oder sind Sie akut bedroht? Rufen Sie 112 an. Ist Ihr Kind traurig, verängstigt oder allein mit Sorgen? 147 (Rat auf Draht) ist immer da.",
  },
  {
    step: 2,
    title: "Sachlich dokumentieren",
    body: "Notieren Sie Datum, Uhrzeit, wer was gesagt oder getan hat — ohne Beleidigungen. Fotos, E-Mails, Protokolle sichern. Das hilft später bei Beschwerden und Gericht.",
  },
  {
    step: 3,
    title: "Unabhängige Stimme holen",
    body: "Kinder- und Jugendanwaltschaft, Vertrauensanwalt oder Ombudsstelle: Sie müssen das nicht allein durchstehen. Bitten Sie um Vertretung für Ihr Kind.",
  },
  {
    step: 4,
    title: "Beschwerde & Fristen",
    body: "Widerspruch und Beschwerde haben Fristen — oft 4 Wochen. Reichen Sie schriftlich ein, am besten mit Nachweis (Einschreiben). Kopien aufbewahren.",
  },
  {
    step: 5,
    title: "Unterstützung annehmen",
    body: "Elternforum, Familienboard, Beratungsstellen: Austausch entlastet. Sie sind gute Eltern — das System ist manchmal überfordert, nicht Sie.",
  },
];

export const WRONG_OVERSIGHT_GUIDE = {
  title: "Wenn die behördliche Aufsicht nicht mehr passt",
  intro:
    "Wenn Jugendamt, Gericht oder Gutachter Ihr Kind nicht mehr angemessen schützen oder Sie unfair behandeln — Sie haben Rechte. Viele Familien warten zu lange, weil sie Schuldgefühle haben. Sie dürfen widersprechen.",
  points: [
    {
      title: "Vertretung für Ihr Kind",
      body: "Beantragen Sie die Vertretung durch die Kinder- und Jugendanwaltschaft (kinderman.at). Sie ist unabhängig vom Jugendamt und vertritt das Kindeswohl.",
    },
    {
      title: "Sachverständigengutachten prüfen",
      body: "Sie können ein Gegengutachten beantragen oder methodische Mängel schriftlich rügen. Dokumentieren Sie Widersprüche sachlich.",
    },
    {
      title: "Beschwerde bei der Landesstelle",
      body: "Jedes Bundesland hat Beschwerdestellen für Amtsführung. Nutzen Sie die regionalen Kontakte unten — Fristen beachten.",
    },
    {
      title: "Gerichtliche Überprüfung",
      body: "Entscheidungen können angefochten werden. Holen Sie sich anwaltliche Erstberatung — Prozesskostenhilfe ist oft möglich.",
    },
    {
      title: "Strukturiert bleiben mit KinderStimme",
      body: "Fall-Check, Memos, Vault und Agent helfen, den Überblick zu behalten — damit Sie in Gesprächen und Schreiben sachlich und vorbereitet sind.",
    },
  ],
};

export const BUNDESLAENDER: BundeslandHelp[] = [
  {
    id: "wien",
    name: "Wien",
    jugendamt: "MA 11 — Jugend und Familie der Stadt Wien",
    contacts: [
      { name: "MA 11 Jugend und Familie", role: "Jugendamt Wien", url: "https://www.wien.gv.at/amtswege/jugend/", phone: "+43 1 4000" },
      { name: "Wiener Interventionsstelle", role: "Gewalt in der Familie", url: "https://www.interventionsstelle-wien.at/", phone: "01 4000 116017" },
      { name: "Caritas Beratungszentrum Wien", role: "Familien- und Jugendberatung", url: "https://www.caritas-wien.at/" },
    ],
    localTip: "In Wien können Sie die MA 11 direkt anrufen und parallel die Kinder- und Jugendanwaltschaft einschalten — beides ist kein Widerspruch.",
  },
  {
    id: "niederoesterreich",
    name: "Niederösterreich",
    jugendamt: "Land NÖ — Abteilung Jugendwohlfahrt",
    contacts: [
      { name: "Land NÖ Jugendwohlfahrt", role: "Jugendamt NÖ", url: "https://www.noe.gv.at/noe/Jugendwohlfahrt.html" },
      { name: "Hilfswerk NÖ — Familienberatung", role: "Beratung für Eltern", url: "https://www.hilfswerk.at/" },
    ],
    localTip: "Bei Beschwerden über Amtsführung: Landesjugendwohlfahrt und die NÖ Ombudsstelle prüfen.",
  },
  {
    id: "oberoesterreich",
    name: "Oberösterreich",
    jugendamt: "Land OÖ — Kinder, Jugend und Familie",
    contacts: [
      { name: "Land OÖ — Kinder, Jugend und Familie", role: "Jugendamt OÖ", url: "https://www.land-oberoesterreich.gv.at/322.htm" },
      { name: "Volksanwaltschaft (Land)", role: "Beschwerde bei Amtsführung", url: "https://www.volksanwaltschaft.at/" },
    ],
    localTip: "OÖ hat zentrale Anlaufstellen pro Bezirk — dokumentieren Sie jeden Termin schriftlich.",
  },
  {
    id: "steiermark",
    name: "Steiermark",
    jugendamt: "Land Steiermark — Referat Jugendwohlfahrt",
    contacts: [
      { name: "Land Steiermark Jugendwohlfahrt", role: "Jugendamt Steiermark", url: "https://www.verwaltung.steiermark.at/" },
      { name: "Steirische Jugendwohlfahrtsträger", role: "Freie Träger & Beratung", url: "https://www.jugend.st/" },
    ],
    localTip: "Die Steiermark arbeitet stark mit freien Trägern — fragen Sie nach unabhängiger Begleitung.",
  },
  {
    id: "tirol",
    name: "Tirol",
    jugendamt: "Land Tirol — Abteilung Jugend und Familie",
    contacts: [
      { name: "Land Tirol Jugend und Familie", role: "Jugendamt Tirol", url: "https://www.tirol.gv.at/bildung-soziales/jugend-und-familie/" },
    ],
    localTip: "In ländlichen Bezirken: Termine früh vereinbaren und schriftliche Bestätigungen verlangen.",
  },
  {
    id: "kaernten",
    name: "Kärnten",
    jugendamt: "Land Kärnten — Referat Jugendwohlfahrt",
    contacts: [
      { name: "Land Kärnten Jugendwohlfahrt", role: "Jugendamt Kärnten", url: "https://www.ktn.gv.at/" },
    ],
    localTip: "Bei Kontaktabbruch: sofort schriftlich beim Jugendamt und Gericht nachfragen — Fristen setzen.",
  },
  {
    id: "salzburg",
    name: "Salzburg",
    jugendamt: "Land Salzburg — Jugendwohlfahrt",
    contacts: [
      { name: "Land Salzburg Jugendwohlfahrt", role: "Jugendamt Salzburg", url: "https://www.salzburg.gv.at/" },
    ],
    localTip: "Salzburg: Beschwerde kann zusätzlich an die Landesregierung gerichtet werden.",
  },
  {
    id: "vorarlberg",
    name: "Vorarlberg",
    jugendamt: "Land Vorarlberg — Abteilung Jugend und Familie",
    contacts: [
      { name: "Land Vorarlberg Jugend und Familie", role: "Jugendamt Vorarlberg", url: "https://www.vorarlberg.at/" },
    ],
    localTip: "Kleine Strukturen — oft schnellerer Draht, aber dokumentieren Sie trotzdem alles.",
  },
  {
    id: "burgenland",
    name: "Burgenland",
    jugendamt: "Land Burgenland — Referat Jugendwohlfahrt",
    contacts: [
      { name: "Land Burgenland Jugendwohlfahrt", role: "Jugendamt Burgenland", url: "https://www.burgenland.at/" },
    ],
    localTip: "Bei längeren Wegen: telefonische Beratung und E-Mail-Protokolle nutzen.",
  },
];

export function getBundeslandHelp(id: string): BundeslandHelp | undefined {
  return BUNDESLAENDER.find((b) => b.id === id);
}
