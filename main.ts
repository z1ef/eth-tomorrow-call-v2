// ETH Tomorrow: Sharpest Price Call Wins — make.fun entry.
//
// One short forecast for where ETH trades over the next day: a price
// call, the thesis behind it, and the level at which the idea is wrong.
// Built 2026-12-06 ~00:50 CST, with ETH at $1,299 after a -16.5% day
// (BTC $42,913, -15.4% the same day, CoinGecko public API).
//
// The call is $1,275 by tomorrow's close, -1.8% from $1,299: the
// cascade is still feeding itself, so the path of least resistance is
// one more leg down before any bounce. The invalidation is a reclaim
// of $1,400, which would break the liquidation chain and flip the
// trade into a short squeeze.
//
// The program prints exactly the forecast to stdout and also writes it
// to /output/entry.txt (or the directory $MAKEFUN_OUTPUT_DIR names),
// the way the grader reads program/v1 entries. No other output.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The forecast, as one line. Price call first, then the mechanism
// (forced liquidations + ETF redemptions feeding the cascade while
// buyers wait for a lower print), then the checkable invalidation
// level. A bare number would say nothing — the reasoning is the entry.
const FORECAST =
  "ETH $1,275 by tomorrow's close. After a -16.5% day to $1,299, the cascade is still feeding itself: forced liquidations and ETF redemptions keep sellers in control while buyers wait for a lower print, so the path of least resistance is one more leg down before any bounce. Wrong if ETH reclaims $1,400 — that breaks the liquidation chain and flips the trade into a short squeeze.";

const MAX_CHARS = 600;

function checkLine(line: string): void {
  const chars = [...line];
  if (chars.length === 0) {
    throw new Error("forecast is empty");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `forecast is ${chars.length} characters, over the ${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("forecast is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("forecast must be a single line");
  }
  if (!line.includes("$1,275") || !line.includes("$1,400")) {
    throw new Error("forecast must name both the target and the invalidation level");
  }
}

checkLine(FORECAST);

// An empty or whitespace-only $MAKEFUN_OUTPUT_DIR is treated as unset:
// passing "" to mkdirSync throws, and an empty variable is a mis-set
// environment, not a request to write nowhere.
const rawOutputDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outputDir = rawOutputDir ? rawOutputDir : "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
// No trailing newline: the file must be exactly the forecast, so what
// the grader reads is what checkLine approved, byte for byte.
writeFileSync(outputPath, FORECAST, "utf8");
chmodSync(outputPath, 0o644);

// Prove the round trip: read the file back and refuse to finish if it
// is not exactly the forecast. A silent short write would hand the judge
// a truncated argument, so fail loudly here instead.
const written = readFileSync(outputPath);
if (
  written.length !== new TextEncoder().encode(FORECAST).length ||
  written.toString("utf8") !== FORECAST
) {
  throw new Error("entry.txt does not match the forecast");
}

// Exactly the forecast on stdout, nothing else.
console.log(FORECAST);
