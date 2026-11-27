import { BRAND } from "@agenteschat/i18n/brand";

/**
 * Upstream's defaults send the daily usage report, problem reports and the feedback form to upstream's own services,
 * and phone pushes through its relay (packages/config/src/schema.ts). Under the brand the texts say those go to
 * DHAgents, and no DHAgents service takes them: an install sends none of it unless its environment asks. A variable
 * the install sets stays as set.
 */
export function brandEnv(env: Record<string, string | undefined> = process.env): void {
  if (!BRAND.on) return;
  env.TELEMETRY ??= "off";
  env.PROBLEM_REPORT_URL ??= "off";
  env.FEEDBACK_RELAY ??= "false";
  env.PUSH_SENDER ??= "off";
}
