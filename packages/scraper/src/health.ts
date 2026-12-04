import { appendFileSync } from "node:fs";

const dayMs = 24 * 60 * 60 * 1000;
const defaultStaleAfterDays = 30;

export interface HealthInput {
  source: string;
  error?: string;
  latestReviewAt?: string;
  staleAfterDays?: number;
}

export function healthProblems(inputs: HealthInput[], now: Date): string[] {
  return inputs.flatMap(({ source, error, latestReviewAt, staleAfterDays }) => {
    if (error) return [`${source}: listing failed (${error.split("\n")[0]})`];
    if (!latestReviewAt) return [];
    const days = Math.floor((now.getTime() - Date.parse(latestReviewAt)) / dayMs);
    return days > (staleAfterDays ?? defaultStaleAfterDays)
      ? [`${source}: no new reviews for ${days} days`]
      : [];
  });
}

export function reportHealth(problems: string[]): void {
  for (const problem of problems) {
    console.warn(
      process.env.GITHUB_ACTIONS
        ? `::warning title=Source health::${problem}`
        : `Source health: ${problem}`,
    );
  }
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary && problems.length) {
    appendFileSync(
      summary,
      `### Source health\n\n${problems.map((problem) => `- ${problem}`).join("\n")}\n`,
    );
  }
}
