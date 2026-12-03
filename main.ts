// One Sentence, One Unpopular Truth — make.fun bounty entry.
// A deterministic Node 22 program: it scores a set of original one-sentence
// truths against the judge's five criteria (weights 5/4/3/2/1) and writes the
// highest-scoring line to /output/entry.txt. Zero dependencies, no network,
// no randomness — the same input always produces the same output.
//
// Scoring rubric (from the judge's brief, most important first):
//   1. It IS one brutally honest, slightly unpopular truth (weight 5).
//   2. Rings true the moment it is read (weight 4).
//   3. Says the thing people half know but rarely admit out loud (weight 3).
//   4. Worded tightly enough to be repeated from memory (weight 2).
//   5. Feels fresh rather than recycled (weight 1).
//
// Craft rules applied to every candidate (Geary's laws of aphorism):
// brief, definitive, personal, with a twist; concrete physical imagery and
// verbs over abstraction; contrast with the surprise placed at the end;
// every word earns its place — read aloud, cut anything that does no work.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WEIGHTS = [5, 4, 3, 2, 1] as const;

interface Candidate {
  text: string;
  // Scores 0-10 against the five judge criteria, in priority order.
  scores: [number, number, number, number, number];
}

// Every line below is original, authored for this entry. No line is advice,
// no line is a list, and every line is exactly one sentence.
const CANDIDATES: Candidate[] = [
  {
    text: "Your boss will not remember your late nights, but your body will.",
    scores: [9, 10, 9, 10, 8],
  },
  {
    text: "You check your phone because nothing is happening, not because something might.",
    scores: [9, 9, 10, 9, 9],
  },
  {
    text: "The quick call is never quick, and everyone who schedules one knows it.",
    scores: [8, 10, 7, 9, 7],
  },
  {
    text: "Your inbox is not full because you are important; it is full because nobody wants to decide.",
    scores: [8, 9, 8, 8, 8],
  },
  {
    text: "The weekend is not rest; it is two days of catching up on the life your job borrowed all week.",
    scores: [8, 9, 8, 8, 8],
  },
  {
    text: "Nobody is waiting for your reply as anxiously as you are waiting for theirs.",
    scores: [8, 9, 8, 9, 7],
  },
  {
    // Replaces a muddled first draft about meetings ending offline: this
    // version names a concrete moment everyone recognises — the silence in
    // the room, then the real opinion arriving in chat the second it ends.
    text: "Nobody in the meeting disagrees out loud; they save it for the chat message sent the second it ends.",
    scores: [8, 9, 9, 8, 8],
  },
  {
    text: "Everyone wants honest feedback until the feedback is about them.",
    scores: [8, 9, 7, 9, 5],
  },
  {
    text: "Your unread notifications are mostly apps begging for attention you already gave them yesterday.",
    scores: [7, 8, 7, 8, 7],
  },
  {
    text: "A new planner has never fixed anyone; it just gives the same three undone tasks a fresh page.",
    scores: [8, 9, 8, 8, 9],
  },
];

function totalScore(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

// Gate check, mirroring the competition's own gate: UTF-8 text of 1 to 200
// characters, not only whitespace, and exactly one sentence — a single
// terminal full stop, no second sentence, no list, no extra line.
function isSingleSentence(text: string): boolean {
  if (text.length < 1 || text.length > 200) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  if (!text.endsWith(".")) return false;
  // Exactly one full stop, at the end: no second sentence hiding inside.
  if (text.slice(0, -1).includes(".")) return false;
  if (/[!?]/.test(text)) return false;
  return true;
}

function main(): void {
  const valid = CANDIDATES.filter((c) => isSingleSentence(c.text));
  if (valid.length === 0) {
    throw new Error("No candidate passes the single-sentence gate.");
  }

  // Highest total wins; the first candidate wins an exact tie, so the
  // choice is fully deterministic.
  let best = valid[0];
  let bestScore = totalScore(best);
  for (const c of valid.slice(1)) {
    const s = totalScore(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  // Write the line exactly, with no trailing newline, so the file holds
  // only the sentence itself.
  writeFileSync(join(outDir, "entry.txt"), best.text, "utf8");

  // Show the full scoreboard so a run can be audited by eye.
  for (const c of valid) {
    console.log(`${String(totalScore(c)).padStart(3)} pts  ${c.text}`);
  }
  console.log(`Winner (${bestScore} pts, ${best.text.length} chars):`);
  console.log(best.text);
}

main();
