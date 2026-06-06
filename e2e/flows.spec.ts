import { test, expect, type Page } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/hilfe",
  "/transparenz",
  "/fall-check",
  "/faelle",
  "/forum",
  "/blog",
  "/dunkelziffer",
  "/wissen",
  "/geschichten",
  "/spenden",
  "/datenschutz",
  "/impressum",
  "/ki-hinweis",
];

const BLOG_SLUGS = [
  "kindeswohl-dokumentation-2026",
  "fall-liam-wien-transparenz",
  "fehlentscheidungen-erkennen",
  "agent-familienrecht-oesterreich",
  "forum-eltern-austausch",
];

const FAELLE_SLUGS = ["wien-obsorge-2024", "steiermark-kontaktabbruch"];

const FORUM_SLUGS = ["dokumentation-besuche", "kindesanhoerung-wien", "positiv-erziehen-sachlich"];

async function gotoHydrated(page: Page, url: string) {
  await page.goto(url);
  await page.locator('[data-hydrated="true"]').waitFor({ timeout: 15_000 });
}

async function clearAppStorage(page: Page) {
  await gotoHydrated(page, "/");
  await page.evaluate(() => {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("ks_"));
    keys.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  });
}

async function completeFallCheck(page: Page) {
  await page.goto("/fall-check");
  await expect(page.getByRole("heading", { name: /Fall-Check/i })).toBeVisible();

  for (let i = 0; i < 10; i++) {
    const weiter = page.getByRole("button", { name: "Weiter" });
    if (!(await weiter.isVisible())) break;
    await weiter.click();
    await page.waitForTimeout(50);
  }
  await page.getByRole("button", { name: "Ergebnis anzeigen" }).click();
  await page.waitForURL(/\/fall-check\/ergebnis\//, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: /Verfahrens-Transparenz-Score/i })).toBeVisible();
  await expect(page.locator("text=Kind persönlich angehört")).toBeVisible();
}

test.describe("Public pages load", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`GET ${route} renders without error`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(route);
      await expect(page.locator("body")).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }
});

test.describe("Navigation links", () => {
  test("main nav links resolve", async ({ page }) => {
    await page.goto("/");
    const links = [
      { name: "Transparenz", path: "/transparenz" },
      { name: "Hilfe", path: "/hilfe" },
      { name: "Fall-Check", path: "/fall-check" },
      { name: "Fallbibliothek", path: "/faelle" },
      { name: "Forum", path: "/forum" },
      { name: "Blog", path: "/blog" },
      { name: "Dunkelziffer", path: "/dunkelziffer" },
    ];
    for (const link of links) {
      await page.goto("/");
      await page.locator("header nav").getByRole("link", { name: link.name }).click();
      await expect(page).toHaveURL(new RegExp(link.path.replace("/", "\\/")));
    }
  });

  test("login CTA goes to /app/login", async ({ page }) => {
    await page.goto("/");
    await page.locator("header").getByRole("link", { name: /Anmelden/i }).click();
    await expect(page).toHaveURL(/\/app\/login/);
  });
});

test.describe("Fall-Check flow", () => {
  test("wizard completes and shows score offline", async ({ page }) => {
    test.setTimeout(60_000);
    await clearAppStorage(page);
    await completeFallCheck(page);
    const scoreText = page.locator("text=/\\d+/").first();
    await expect(scoreText).toBeVisible();
    await expect(page.getByRole("link", { name: /Fall dokumentieren/i })).toBeVisible();
  });
});

test.describe("Blog", () => {
  test("lists posts and opens article", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { name: "Blog", exact: true })).toBeVisible();
    await page.getByRole("link", { name: /Kindeswohl/i }).first().click();
    await expect(page).toHaveURL(/\/blog\/kindeswohl-dokumentation-2026/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  for (const slug of BLOG_SLUGS) {
    test(`blog article ${slug}`, async ({ page }) => {
      await page.goto(`/blog/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("link", { name: /Fall-Check starten/i })).toBeVisible();
    });
  }
});

test.describe("Forum", () => {
  test("lists seed topics offline", async ({ page }) => {
    await clearAppStorage(page);
    await page.goto("/forum");
    await expect(page.getByRole("heading", { name: /Elternforum/i })).toBeVisible();
    await expect(page.getByText(/Besuche ohne es dem Kind schwer/i)).toBeVisible();
  });

  test("opens topic and can reply", async ({ page }) => {
    await clearAppStorage(page);
    await page.goto("/forum/dokumentation-besuche");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByPlaceholder(/Name oder Pseudonym/i).fill("QA Tester");
    await page.getByPlaceholder(/Sachlich und respektvoll/i).fill("Danke für den Austausch — Memos helfen uns.");
    await page.getByRole("button", { name: /Antwort senden/i }).click();
    await expect(page.getByText("QA Tester")).toBeVisible();
  });

  test("create new topic", async ({ page }) => {
    await clearAppStorage(page);
    await gotoHydrated(page, "/forum");
    await page.getByRole("button", { name: /Neues Thema/i }).click();
    await page.getByPlaceholder(/Ihr Name oder Pseudonym/i).waitFor({ state: "visible" });
    await page.getByPlaceholder(/Ihr Name oder Pseudonym/i).fill("Test Eltern");
    await page.getByPlaceholder(/^Thema$/i).fill("QA Testthema E2E");
    await page.getByPlaceholder(/Frage oder Erfahrung/i).fill("Automatisierter Test — bitte ignorieren.");
    await page.getByRole("button", { name: /Veröffentlichen/i }).click();
    await expect(page).toHaveURL(/\/forum\/qa-testthema-e2e/i);
    await expect(page.getByRole("heading", { name: "QA Testthema E2E" })).toBeVisible();
  });
});

test.describe("Fallbibliothek", () => {
  for (const slug of FAELLE_SLUGS) {
    test(`case detail ${slug}`, async ({ page }) => {
      await page.goto(`/faelle/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }
});

test.describe("Dunkelziffer", () => {
  test("anonymous report submits offline", async ({ page }) => {
    await gotoHydrated(page, "/dunkelziffer");
    await page.getByPlaceholder(/ohne Namen/i).fill("Strukturelles Muster ohne Personenbezug — QA Test.");
    await page.getByRole("button", { name: /Anonym melden/i }).click();
    await expect(page.getByText(/Meldung registriert|Vielen Dank|registriert/i)).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("Demo login & app flows", () => {
  test.beforeEach(async ({ page }) => {
    await clearAppStorage(page);
  });

  test("demo start loads dashboard with Liam case", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    await expect(page.getByText(/Demo-Fall aktiv/i)).toBeVisible({ timeout: 10_000 });
  });

  test("app nav tabs load", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    const tabs = [
      { link: "Vault", path: "/app/vault" },
      { link: "Agent", path: "/app/agent" },
      { link: "Board", path: "/app/board" },
      { link: "Memos", path: "/app/memos" },
      { link: "Behörden", path: "/app/behoerden" },
    ];
    for (const tab of tabs) {
      await page.locator("header nav").getByRole("link", { name: tab.link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(tab.path.replace("/", "\\/")));
    }
  });

  test("agent quick action produces reply", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    await page.locator("header nav").getByRole("link", { name: "Agent", exact: true }).click();
    await page.getByRole("button", { name: /Gerichtsschreiben/i }).click();
    await page.getByRole("button", { name: /Schreiben erstellen/i }).click();
    await expect(page.locator("text=/keine Rechtsberatung|Sehr geehrte|Liam Roberts/i").first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("memos page shows demo memos", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    await page.getByRole("link", { name: "Memos", exact: true }).click();
    await expect(page.getByText(/Memo|Stimmung|Liam/i).first()).toBeVisible();
  });

  test("board shows messages tab", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    await page.getByRole("link", { name: "Board", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Familienboard/i })).toBeVisible();
  });

  test("vault shows demo documents", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Demo starten/i }).click(),
    ]);
    await page.getByRole("link", { name: "Vault", exact: true }).click();
    await expect(page.getByText(/Liam|Stammdaten|Maria/i).first()).toBeVisible();
  });

  test("manual login works offline", async ({ page }) => {
    await gotoHydrated(page, "/app/login");
    await page.getByLabel(/E-Mail/i).fill("qa@test.at");
    await page.getByLabel(/Ihr Name/i).fill("QA Parent");
    await Promise.all([
      page.waitForURL(/\/app\/?$/, { timeout: 15_000 }),
      page.getByRole("button", { name: /Zum Dashboard/i }).click(),
    ]);
    await expect(page.getByText("QA Parent")).toBeVisible();
  });
});

test.describe("Hilfe & Anlaufstellen", () => {
  test("shows hotlines and regional help", async ({ page }) => {
    await gotoHydrated(page, "/hilfe");
    await expect(page.getByRole("heading", { name: /Sie sind nicht allein/i })).toBeVisible();
    await expect(page.getByText("Rat auf Draht").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "147" }).first()).toBeVisible();
    await page.getByRole("button", { name: "Steiermark" }).click();
    await expect(page.getByText(/Jugendamt Steiermark/i)).toBeVisible();
  });
});

test.describe("Wissen", () => {
  test("article buttons load content offline", async ({ page }) => {
    await page.goto("/wissen");
    await page.getByRole("button", { name: /Obsorge/i }).click();
    await expect(page.getByText(/Obsorge|ABGB|Kindeswohl/i).first()).toBeVisible({
      timeout: 5_000,
    });
  });
});
