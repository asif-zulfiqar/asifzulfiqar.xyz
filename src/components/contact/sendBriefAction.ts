"use server";

import type { BriefState } from "@/lib/brief";
import { sendBrief } from "@/lib/sendBrief";

/** The contact form's Server Action. The work and its rules are in `sendBrief`. */
export async function sendBriefAction(
  _previous: BriefState,
  form: FormData,
): Promise<BriefState> {
  return sendBrief(form, { fetch, env: process.env });
}
