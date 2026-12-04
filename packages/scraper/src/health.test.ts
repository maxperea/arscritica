import assert from "node:assert/strict";
import { test } from "node:test";
import { healthProblems } from "./health";

test("flags failed listings and sources quiet past their threshold", () => {
  const now = new Date("2026-12-04T12:00:00Z");
  assert.deepEqual(
    healthProblems(
      [
        { source: "broken", error: "Error: HTTP 503\n    at fetch", latestReviewAt: "2026-12-03" },
        { source: "quiet", latestReviewAt: "2026-11-01T00:00:00Z" },
        { source: "sparse", latestReviewAt: "2026-11-01T00:00:00Z", staleAfterDays: 60 },
        { source: "fresh", latestReviewAt: "2026-12-01T00:00:00Z", staleAfterDays: 10 },
      ],
      now,
    ),
    ["broken: listing failed (Error: HTTP 503)", "quiet: no new reviews for 33 days"],
  );
});
