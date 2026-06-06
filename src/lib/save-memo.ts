import { isLocalUser } from "@/lib/app-context";
import { backend } from "@/lib/api/backend";
import { localCreateMemo } from "@/lib/local-auth";
import type { MemoCreateInput } from "@/lib/case-memo";

export async function saveCaseMemo(
  user: { id: string; role: string; displayName: string; localOnly?: boolean },
  input: MemoCreateInput,
): Promise<void> {
  if (isLocalUser(user)) {
    await localCreateMemo(input);
    return;
  }
  try {
    await backend.board.createMemo({
      caseId: input.caseId,
      authorId: input.authorId,
      authorRole: input.authorRole,
      authorName: input.authorName,
      body: input.body,
      moodScore: input.moodScore,
      memoType: input.memoType,
      witnesses: input.witnesses,
      meta: input.meta,
      occurredAt: input.occurredAt,
    });
  } catch {
    await localCreateMemo(input);
  }
}
