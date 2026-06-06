const API_URL = import.meta.env.VITE_ENCORE_API_URL ?? "http://localhost:4000";

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API ${path}: ${res.status} ${text}`);
    }
    return res.json() as Promise<T>;
  } finally {
    clearTimeout(timeout);
  }
}

export const backend = {
  auth: {
    register: (body: { email: string; displayName: string; role: string }) =>
      api<{ id: string; email: string; displayName: string; role: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    login: (email: string) =>
      api<{ found: boolean; id: string; email: string; displayName: string; role: string }>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ email }) },
      ),
  },
  cases: {
    create: (body: {
      title: string;
      region?: string;
      userId: string;
      userRole: string;
      childFullName: string;
      childBirthDate: string;
      guardianFullName: string;
      guardianAddress?: string;
      guardianPostalCode?: string;
      guardianCity?: string;
      guardianPhone?: string;
      caseNumber?: string;
      courtName?: string;
      courtAddress?: string;
    }) => api<{ id: string; title: string; childFullName?: string; caseNumber?: string }>("/cases", {
      method: "POST",
      body: JSON.stringify(body),
    }),
    list: (userId: string) =>
      api<{ cases: { id: string; title: string; region?: string; childFullName?: string; caseNumber?: string }[] }>(
        `/cases/${userId}`,
      ),
    timeline: (caseId: string) =>
      api<{ events: { id: string; type: string; title: string; body: string | null; occurredAt: string }[] }>(
        `/cases/${caseId}/timeline`,
      ),
    getMasterData: (caseId: string) =>
      api<{
        caseId: string;
        title: string;
        complete: boolean;
        childFullName: string;
        childBirthDate: string;
        guardianFullName: string;
        guardianAddress?: string;
        guardianPostalCode?: string;
        guardianCity?: string;
        guardianPhone?: string;
        caseNumber?: string;
        courtName?: string;
        courtAddress?: string;
        region?: string;
      }>(`/cases/${caseId}/master-data`),
    updateMasterData: (body: {
      caseId: string;
      title?: string;
      childFullName: string;
      childBirthDate: string;
      guardianFullName: string;
      guardianAddress?: string;
      guardianPostalCode?: string;
      guardianCity?: string;
      guardianPhone?: string;
      caseNumber?: string;
      courtName?: string;
      courtAddress?: string;
      region?: string;
    }) =>
      api<{ caseId: string; title: string; complete: boolean } & Record<string, string | boolean>>(
        "/cases/master-data",
        { method: "PATCH", body: JSON.stringify(body) },
      ),
    invite: (body: {
      caseId: string;
      email: string;
      displayName?: string;
      role: string;
      invitedBy: string;
      personalMessage?: string;
    }) =>
      api<{ inviteId: string; inviteToken: string; invitePath: string; message: string }>(
        "/cases/access/invite",
        { method: "POST", body: JSON.stringify(body) },
      ),
    listMembers: (caseId: string) =>
      api<{ members: { userId: string; email: string; displayName: string; role: string }[] }>(
        `/cases/access/members/${caseId}`,
      ),
    listInvites: (caseId: string) =>
      api<{ invites: { id: string; email: string; displayName: string; role: string; status: string }[] }>(
        `/cases/access/invites/${caseId}`,
      ),
    getInvite: (token: string) =>
      api<{
        valid: boolean;
        email: string;
        displayName: string;
        role: string;
        caseTitle: string;
        personalMessage?: string;
      }>(`/cases/access/invite/${token}`),
    acceptInvite: (body: { token: string; userId: string; email: string }) =>
      api<{ caseId: string; ok: boolean }>("/cases/access/accept", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  vault: {
    pin: (encryptedBase64: string, fileName: string) =>
      api<{ cid: string; gatewayUrl: string }>("/vault/pin", {
        method: "POST",
        body: JSON.stringify({ encryptedBase64, fileName }),
      }),
    register: (body: {
      caseId: string;
      userId: string;
      sourceRole: string;
      cid: string;
      contentHash: string;
      docType: string;
      fileName: string;
    }) => api<{ id: string; contentHash: string; trustScore: object }>("/vault/documents", {
      method: "POST",
      body: JSON.stringify(body),
    }),
    list: (caseId: string) =>
      api<{ documents: { id: string; fileName: string; cid: string; anchorStatus: string; trustScore: object }[] }>(
        `/vault/documents/${caseId}`,
      ),
    get: (docId: string) =>
      api<{ id: string; contentHash: string; anchorStatus: string; txHash: string | null }>(
        `/vault/document/${docId}`,
      ),
    publish: (body: {
      documentId: string;
      title: string;
      redactedCid: string;
      contentHash: string;
      piiTypes: string[];
      matchCount: number;
      caseProfileId?: string;
    }) =>
      api<{ publishedId: string; status: string }>("/vault/documents/publish", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  anchor: {
    verify: (docId: string) =>
      api<{ documentId: string; contentHash: string; anchorStatus: string; txHash: string | null; chainId: number }>(
        `/anchor/verify/${docId}`,
      ),
  },
  agent: {
    chat: (body: {
      message: string;
      context?: string;
      mode?: string;
      positionA?: string;
      positionB?: string;
      caseMasterData?: Record<string, string | undefined>;
      countryCode?: "AT" | "DE" | "CH";
    }) =>
      api<{ reply: string; sources: { topic: string }[]; deadlines: string[]; disclaimer: string }>("/agent/chat", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    simplify: (text: string) =>
      api<{ simplified: string; deadlines: string[] }>("/agent/simplify", {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
    knowledge: () => api<{ articles: { slug: string; title: string; category: string }[] }>("/agent/knowledge"),
    digitize: (body: { fileName: string; mimeType: string; base64?: string; textHint?: string }) =>
      api<{ digitalCopy: string; fileName: string; disclaimer: string }>("/agent/digitize", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  board: {
    post: (body: { caseId: string; authorId: string; authorRole: string; body: string }) =>
      api<{ id: string; body: string }>("/board/messages", { method: "POST", body: JSON.stringify(body) }),
    list: (caseId: string) =>
      api<{ messages: { id: string; authorRole: string; body: string; createdAt: string }[] }>(
        `/board/messages/${caseId}`,
      ),
    coach: (message: string) =>
      api<{ original: string; suggested: string }>("/board/coach", {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
    addDiary: (body: {
      caseId: string;
      authorId: string;
      category: string;
      title: string;
      description: string;
      occurredAt: string;
    }) => api<{ id: string }>("/board/diary", { method: "POST", body: JSON.stringify(body) }),
    listDiary: (caseId: string) =>
      api<{ entries: { id: string; category: string; title: string; description: string }[] }>(
        `/board/diary/${caseId}`,
      ),
    invite: (body: { caseId: string; email: string; role: string }) =>
      api<{ ok: boolean; message: string }>("/board/invite", { method: "POST", body: JSON.stringify(body) }),
    exportTimeline: (caseId: string) =>
      api<{
        caseId: string;
        exportedAt: string;
        format: string;
        events: { type: string; title: string; body?: string; occurredAt: string }[];
      }>(`/board/export/${caseId}`),
    createMemo: (body: {
      caseId: string;
      authorId: string;
      authorRole: string;
      authorName: string;
      body: string;
      moodScore?: number | null;
      memoType?: string;
      witnesses?: string[];
      meta?: Record<string, string | undefined>;
      occurredAt?: string;
    }) =>
      api<{
        id: string;
        caseId: string;
        body: string;
        moodScore: number | null;
        memoType: string;
        witnesses: string[];
        meta: Record<string, unknown>;
        authorId: string;
        authorRole: string;
        authorName: string;
        occurredAt: string;
        recordedAt: string;
        contentHash: string;
      }>("/board/memos", { method: "POST", body: JSON.stringify(body) }),
    listMemos: (caseId: string) =>
      api<{
        memos: {
          id: string;
          caseId: string;
          body: string;
          moodScore: number | null;
          memoType?: string;
          witnesses?: string[];
          meta?: Record<string, unknown>;
          authorId: string;
          authorRole: string;
          authorName: string;
          occurredAt: string;
          recordedAt: string;
          contentHash: string;
        }[];
      }>(`/board/memos/${caseId}`),
  },
  transparency: {
    index: () =>
      api<{
        casesDocumented: number;
        avgDurationMonths?: number;
        contactBreakRate?: number;
        childHeardRate?: number;
        expertReportRate?: number;
        decisionChangedRate?: number;
        appealSuccessRate?: number;
        avgDaysToFirstHearing?: number;
        avgDaysToFirstContact?: number;
        kAnonymity: number;
        hasEnoughData: boolean;
      }>("/transparency/index"),
    indexByBundesland: (bundesland: string) =>
      api<{
        casesDocumented: number;
        avgDurationMonths?: number;
        contactBreakRate?: number;
        childHeardRate?: number;
        expertReportRate?: number;
        decisionChangedRate?: number;
        appealSuccessRate?: number;
        avgDaysToFirstHearing?: number;
        avgDaysToFirstContact?: number;
        kAnonymity: number;
        hasEnoughData: boolean;
        bundesland?: string;
      }>(`/transparency/index/${encodeURIComponent(bundesland)}`),
    bundeslaender: () =>
      api<{ bundeslaender: { name: string; hasEnoughData: boolean; count: number }[] }>(
        "/transparency/bundeslaender",
      ),
    seed: () => api<{ ok: boolean; message: string }>("/transparency/seed", { method: "POST" }),
  },
  procedureCheck: {
    submit: (body: {
      bundesland: string;
      childHeard: boolean;
      bothParentsHeard: boolean;
      expertReport: boolean;
      bothSidesDocs: boolean;
      documentedViolence: boolean;
      contactBreakMonths: number;
      decisionChanged: boolean;
      openDeadlines: boolean;
      legalRepresentation: boolean;
      userId?: string;
      contributeToIndex?: boolean;
    }) =>
      api<{ id: string; transparencyScore: number; scoreBreakdown: { criterion: string; met: boolean; points: number }[] }>(
        "/procedure-check/submit",
        { method: "POST", body: JSON.stringify(body) },
      ),
    result: (id: string) =>
      api<{
        id: string;
        bundesland: string;
        transparencyScore: number;
        scoreBreakdown: { criterion: string; met: boolean; points: number }[];
        createdAt: string;
      }>(`/procedure-check/result/${id}`),
  },
  publicCases: {
    list: (filters?: Record<string, string | undefined>) => {
      const params = new URLSearchParams();
      if (filters) {
        for (const [k, v] of Object.entries(filters)) {
          if (v) params.set(k, v);
        }
      }
      const qs = params.toString();
      return api<{
        cases: {
          slug: string;
          title: string;
          summary: string;
          bundesland: string;
          topic: string;
          durationMonths?: number;
          outcome?: string;
          childHeard: boolean;
          decisionChanged: boolean;
          status: string;
        }[];
      }>(`/public-cases${qs ? `?${qs}` : ""}`);
    },
    get: (slug: string) =>
      api<{
        slug: string;
        title: string;
        summary: string;
        bundesland: string;
        topic: string;
        durationMonths?: number;
        outcome?: string;
        childHeard: boolean;
        decisionChanged: boolean;
        status: string;
        facts: string[];
        timeline: { occurredAt: string; title: string; description: string }[];
        documents: { id: string; title: string; redactedCid: string }[];
      }>(`/public-cases/${slug}`),
  },
  reports: {
    submit: (body: {
      bundesland: string;
      problemType: string;
      durationMonths?: number;
      childHeard?: boolean;
      contactBreak?: boolean;
      expertReport?: boolean;
      decisionCorrected?: boolean;
      description: string;
    }) =>
      api<{ id: string; message: string }>("/reports/anonymous", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  analytics: {
    transparency: () =>
      api<{
        casesDocumented: number;
        regionsCovered: number;
        isPreview: boolean;
        kAnonymity: number;
      }>("/analytics/transparency"),
    patterns: () => api<{ insights: { pattern: string; frequency: number }[] }>("/analytics/patterns"),
  },
  funding: {
    wallets: () => api<{ wallets: { chain: string; symbol: string; address: string }[]; treasury: string | null }>(
      "/funding/wallets",
    ),
    pools: () => api<{ pools: { name: string; description: string }[] }>("/funding/pools"),
  },
  stories: {
    submit: (body: string, region?: string) =>
      api<{ id: string }>("/stories", { method: "POST", body: JSON.stringify({ body, region }) }),
    list: () => api<{ stories: { id: string; body: string }[] }>("/stories"),
  },
  knowledge: {
    list: () => api<{ articles: { slug: string; title: string; category: string }[] }>("/knowledge"),
    get: (slug: string) =>
      api<{ title: string; content: string; category: string } | null>(`/knowledge/${slug}`),
  },
  forum: {
    listTopics: () =>
      api<{
        topics: {
          slug: string;
          title: string;
          excerpt: string;
          authorName: string;
          category: string;
          replyCount: number;
          createdAt: string;
        }[];
      }>("/forum/topics"),
    getTopic: (slug: string) =>
      api<{
        slug: string;
        title: string;
        body: string;
        authorName: string;
        category: string;
        createdAt: string;
        replies: { id: string; authorName: string; body: string; createdAt: string }[];
      }>(`/forum/topics/${slug}`),
    createTopic: (body: { title: string; body: string; authorName: string; category?: string }) =>
      api<{ slug: string }>("/forum/topics", { method: "POST", body: JSON.stringify(body) }),
    createReply: (body: { slug: string; body: string; authorName: string }) =>
      api<{ ok: boolean }>("/forum/replies", { method: "POST", body: JSON.stringify(body) }),
    seed: () => api<{ seeded: number }>("/forum/seed", { method: "POST" }),
  },
};

export { API_URL };
