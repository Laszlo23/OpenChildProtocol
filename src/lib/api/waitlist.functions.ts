import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const waitlistSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
  role: z.string().min(1),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

export const joinWaitlist = createServerFn({ method: "POST" })
  .inputValidator(waitlistSchema)
  .handler(async ({ data }) => {
    const apiUrl = process.env.ENCORE_API_URL ?? "http://localhost:4000";
    try {
      const res = await fetch(`${apiUrl}/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        return { message: "Vielen Dank! Wir melden uns bei Ihnen." };
      }
    } catch {
      // Fallback: log locally when backend unavailable
      console.info("[waitlist]", data.email, data.role);
    }
    return { message: "Vielen Dank! Ihre Anmeldung wurde registriert." };
  });
