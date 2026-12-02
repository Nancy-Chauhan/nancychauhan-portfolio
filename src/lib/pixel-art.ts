// Pixel-art illustrations for the feature and project cards.
// Each drawing is a grid of colour keys, rendered by PixelArt.astro as crisp SVG squares.
//   .  transparent   k  ink        w  card        a  card accent
//   s  soft accent   d  dark accent (shadow)
//   r  red           y  yellow     g  green
// Colours come from CSS tokens, so the art follows light/dark themes.

export type PixelGrid = string[];

class Canvas {
  private g: string[][];
  constructor(readonly w: number, readonly h: number) {
    this.g = Array.from({ length: h }, () => Array(w).fill("."));
  }
  set(x: number, y: number, c: string) {
    if (c !== "." && x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = c;
    return this;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) this.set(x + dx, y + dy, c);
    return this;
  }
  box(x: number, y: number, w: number, h: number, fill: string, border = "k") {
    this.rect(x, y, w, h, border);
    if (w > 2 && h > 2) this.rect(x + 1, y + 1, w - 2, h - 2, fill);
    return this;
  }
  hline(x: number, y: number, len: number, c: string) { return this.rect(x, y, len, 1, c); }
  vline(x: number, y: number, len: number, c: string) { return this.rect(x, y, 1, len, c); }
  dashed(x: number, y: number, len: number, c: string) {
    for (let i = 0; i < len; i++) if (i % 3 !== 2) this.set(x + i, y, c);
    return this;
  }
  /** Draw ASCII art; optional shadow copies its silhouette offset by (sx, sy). */
  stamp(x: number, y: number, art: string[], shadow?: { c: string; sx?: number; sy?: number }, scale = 1) {
    const each = (fn: (px: number, py: number, ch: string) => void) =>
      art.forEach((row, dy) => [...row].forEach((ch, dx) => {
        for (let i = 0; i < scale; i++) for (let j = 0; j < scale; j++) fn(x + dx * scale + i, y + dy * scale + j, ch);
      }));
    if (shadow) each((px, py, ch) => { if (ch !== ".") this.set(px + (shadow.sx ?? 2), py + (shadow.sy ?? 2), shadow.c); });
    each((px, py, ch) => this.set(px, py, ch));
    return this;
  }
  /** A card with a hard drop shadow, like the site's brutalist buttons. */
  obj(x: number, y: number, w: number, h: number, fill: string) {
    this.rect(x + 2, y + 2, w, h, "d");
    return this.box(x, y, w, h, fill);
  }
  text(x: number, y: number, str: string, c: string) {
    [...str].forEach((ch, i) => {
      const glyph = FONT[ch];
      if (!glyph) throw new Error(`pixel-art: no glyph for "${ch}"`);
      this.stamp(x + i * 4, y, glyph.map((row) => row.replaceAll("k", c)));
    });
    return this;
  }
  rows(): PixelGrid { return this.g.map((row) => row.join("")); }
}

const FONT: Record<string, string[]> = {
  A: [".k.", "k.k", "kkk", "k.k", "k.k"],
  C: ["kkk", "k..", "k..", "k..", "kkk"],
  D: ["kk.", "k.k", "k.k", "k.k", "kk."],
  E: ["kkk", "k..", "kk.", "k..", "kkk"],
  F: ["kkk", "k..", "kk.", "k..", "k.."],
  I: ["kkk", ".k.", ".k.", ".k.", "kkk"],
  K: ["k.k", "k.k", "kk.", "k.k", "k.k"],
  L: ["k..", "k..", "k..", "k..", "kkk"],
  M: ["k.k", "kkk", "k.k", "k.k", "k.k"],
  N: ["k.k", "kkk", "kkk", "k.k", "k.k"],
  R: ["kk.", "k.k", "kk.", "k.k", "k.k"],
  S: ["kkk", "k..", "kkk", "..k", "kkk"],
  T: ["kkk", ".k.", ".k.", ".k.", ".k."],
  X: ["k.k", "k.k", ".k.", "k.k", "k.k"],
};

// ---------- Sprites ----------

const BULB = [
  "....kkkkk....",
  "..kkyyyyykk..",
  ".kyywyyyyyyk.",
  ".kywyyyyyyyk.",
  "kyywyyyyyyyyk",
  "kyyyyyyyyyyyk",
  "kyyyyyyyyyyyk",
  "kyyyyyyyyyyyk",
  ".kyyyyyyyyyk.",
  "..kyyyyyyyk..",
  "...kyyyyyk...",
  "...kkkkkkk...",
  "...kwwwwwk...",
  "...kkkkkkk...",
  "...kwwwwwk...",
  "....kkkkk....",
];

const ROBOT = [
  "......kkk......",
  "......kak......",
  ".......k.......",
  ".kkkkkkkkkkkkk.",
  ".kwwwwwwwwwwwk.",
  "kkwkkkwwwkkkwkk",
  "kkwkakwwwkakwkk",
  "kkwkkkwwwkkkwkk",
  ".kwwwwwwwwwwwk.",
  ".kwwkkkkkkkwwk.",
  ".kwwwwwwwwwwwk.",
  ".kkkkkkkkkkkkk.",
];

const SHIELD = [
  ".......k.......",
  ".....kkakk.....",
  "...kkaaaaakk...",
  ".kkaaaaaaaaakk.",
  "kawaaaaaaaaaaak",
  "kawaaaaaaaaaaak",
  "kawaaakkkaaaaak",
  "kaaaaakkkaaaaak",
  "kaaaaaakaaaaaak",
  "kaaaaaakaaaaaak",
  ".kaaaaaaaaaaak.",
  ".kaaaaaaaaaaak.",
  "..kaaaaaaaaak..",
  "...kkaaaaakk...",
  ".....kaaak.....",
  "......kak......",
  ".......k.......",
];

const SMALL_SHIELD = [
  "....k....",
  "..kkakk..",
  "kkaaaaakk",
  "kaaaaaaak",
  "kaaaaawak",
  "kawaawaak",
  "kaawwaaak",
  ".kaaaaak.",
  "..kaaak..",
  "...kak...",
  "....k....",
];

const HEART = [
  "..kkk.kkk..",
  ".kaaakaaak.",
  "kawwaaaaaak",
  "kawaaaaaaak",
  "kaaaaaaaaak",
  ".kaaaaaaak.",
  "..kaaaaak..",
  "...kaaak...",
  "....kak....",
  ".....k.....",
];

const HOUSE = [
  ".....k.....",
  "....kak....",
  "...kaaak...",
  "..kaaaaak..",
  ".kaaaaaaak.",
  "kkkkkkkkkkk",
  ".kwwwwwwwk.",
  ".kwsswkkwk.",
  ".kwsswkdwk.",
  ".kwwwwkdwk.",
  ".kkkkkkkkk.",
];

const MAGNIFIER = [
  "..kkkk......",
  ".k....k.....",
  "k.w....k....",
  "k......k....",
  "k......k....",
  "k......k....",
  ".k....k.....",
  "..kkkkkk....",
  "......kkk...",
  ".......kkk..",
  "........kkk.",
  ".........kk.",
];

const PLUS = [
  "...kkkk...",
  "...kwwk...",
  "...kwwk...",
  "kkkkwwkkkk",
  "kwwwwwwwwk",
  "kwwwwwwwwk",
  "kkkkwwkkkk",
  "...kwwk...",
  "...kwwk...",
  "...kkkk...",
];

const BIG_CHECK = [
  "..........kkk",
  ".........kggk",
  "........kggk.",
  ".kkk...kggk..",
  "kggk..kggk...",
  ".kggkkggk....",
  "..kggggk.....",
  "...kggk......",
  "....kk.......",
];

const SMALL_CHECK = ["....w", "...w.", "w.w..", ".w..."];
const SPARKLE = [".y.", "yyy", ".y."];

// ---------- Feature cards (40 × 30) ----------

const feature = () => new Canvas(40, 30);
const softShadow = { c: "s" };

export const featureArt: Record<string, PixelGrid> = {
  product: feature()
    .stamp(13, 8, BULB, softShadow)
    .vline(19, 2, 4, "a")
    .set(9, 5, "a").set(10, 6, "a").set(29, 5, "a").set(28, 6, "a")
    .hline(5, 14, 4, "a").hline(31, 14, 4, "a")
    .rows(),
  ai: feature()
    .stamp(12, 10, ROBOT, softShadow)
    .stamp(5, 6, SPARKLE).stamp(32, 4, SPARKLE).stamp(33, 20, SPARKLE)
    .rows(),
  security: feature()
    .stamp(12, 6, SHIELD, softShadow)
    .hline(5, 11, 4, "a").hline(31, 11, 4, "a")
    .hline(6, 19, 3, "a").hline(31, 19, 3, "a")
    .rows(),
  opensource: (() => {
    const c = feature().stamp(14, 10, HEART, softShadow);
    for (let i = 0; i < 6; i++) {
      c.rect(8 - i, 9 + i, 2, 1, "k").rect(3 + i, 15 + i, 2, 1, "k"); // <
      c.rect(30 + i, 9 + i, 2, 1, "k").rect(35 - i, 15 + i, 2, 1, "k"); // >
    }
    return c.rows();
  })(),
};

// ---------- Project cards (100 × 30, drawn straight onto the card's colour) ----------

const project = () => new Canvas(100, 30);
const hard = { c: "d" };

export const projectArt: Record<string, PixelGrid> = {
  // A home, then three ranked listings: the best one picked.
  hearth: (() => {
    const c = project().stamp(4, 4, HOUSE, hard, 2);
    c.hline(28, 15, 6, "k").vline(34, 6, 19, "k");
    [40, 32, 26].forEach((w, i) => {
      const y = 3 + i * 9;
      const best = i === 0;
      c.hline(34, y + 3, 3, "k").obj(37, y, w, 7, best ? "a" : "w");
      c.rect(39, y + 2, 3, 3, best ? "w" : "s").hline(44, y + 3, w - 10, best ? "w" : "k");
    });
    return c.obj(84, 3, 11, 8, "g").stamp(87, 5, SMALL_CHECK).rows();
  })(),

  // Load grows until the last bar breaks the limit.
  preflight: (() => {
    const c = project().dashed(7, 9, 74, "r").text(81, 7, "LIMIT", "r");
    [4, 6, 9, 12, 16, 22].forEach((h, i) => {
      c.obj(10 + i * 11, 27 - h, 7, h, i === 5 ? "r" : i === 4 ? "y" : "a");
    });
    return c.vline(6, 3, 25, "k").hline(6, 27, 70, "k").rows();
  })(),

  // Scan → fix → verify, looping until clean.
  secloop: project()
    .obj(6, 2, 20, 18, "w").stamp(10, 5, MAGNIFIER)
    .hline(28, 11, 9, "k").set(36, 10, "k").set(36, 12, "k")
    .obj(40, 2, 20, 18, "a").stamp(45, 6, PLUS)
    .hline(62, 11, 9, "k").set(70, 10, "k").set(70, 12, "k")
    .obj(74, 2, 20, 18, "w").stamp(78, 7, BIG_CHECK)
    .vline(84, 22, 5, "d").dashed(16, 26, 69, "d").vline(16, 22, 5, "d")
    .set(15, 23, "d").set(17, 23, "d")
    .rows(),

  // A shield feeding the six STRIDE categories into a report.
  "llm-powered-threat-modelling": (() => {
    const c = project().stamp(5, 5, SHIELD, hard).hline(21, 13, 8, "k");
    [..."STRIDE"].forEach((ch, i) => {
      const x = 30 + (i % 3) * 13;
      const y = 3 + Math.floor(i / 3) * 13;
      const hot = i === 1;
      c.obj(x, y, 11, 10, hot ? "a" : "w").text(x + 4, y + 3, ch, hot ? "w" : "k");
    });
    c.obj(74, 4, 22, 20, "w");
    return c.hline(78, 8, 14, "k").hline(78, 11, 10, "k").hline(78, 14, 12, "k").rect(78, 17, 9, 2, "r").rows();
  })(),

  // A pile of duplicate articles becomes one brief.
  skillfeed: (() => {
    const c = project();
    for (let i = 0; i < 4; i++) c.obj(4 + i * 4, 9 - i * 2, 16, 17, "w");
    c.hline(19, 7, 10, "k").hline(19, 10, 8, "k").hline(19, 13, 9, "k");
    c.hline(38, 14, 14, "k").set(51, 13, "k").set(51, 15, "k").set(50, 12, "k").set(50, 16, "k");
    c.obj(58, 4, 34, 21, "a").stamp(62, 7, SPARKLE);
    return c.hline(62, 13, 24, "w").hline(62, 16, 20, "w").hline(62, 19, 22, "w").rows();
  })(),

  // Attack goal at the top, branching into paths; one leaf is the weak spot.
  "attacktree-app": (() => {
    const c = project().obj(40, 1, 20, 7, "r").vline(50, 8, 2, "k").hline(16, 10, 69, "k");
    [16, 50, 84].forEach((cx, i) => {
      c.vline(cx, 10, 2, "k").obj(cx - 8, 12, 16, 6, i === 1 ? "a" : "w");
      c.vline(cx, 18, 2, "k").hline(cx - 6, 20, 13, "k");
      [cx - 6, cx + 6].forEach((gx, j) => {
        c.vline(gx, 20, 2, "k").obj(gx - 3, 22, 7, 5, i === 2 && j === 1 ? "r" : "w");
      });
    });
    return c.rows();
  })(),

  // One agent wired to four MCP tools.
  "mcp-agent-os": (() => {
    const c = project().stamp(35, 2, ROBOT, hard, 2);
    [[4, 4], [4, 16], [76, 4], [76, 16]].forEach(([x, y], i) => {
      c.obj(x, y, 20, 8, i === 0 || i === 3 ? "a" : "w").hline(x + 3, y + 3, 10, i === 0 || i === 3 ? "w" : "k");
    });
    return c.hline(24, 8, 11, "k").hline(24, 20, 11, "k").hline(65, 8, 11, "k").hline(65, 20, 11, "k").rows();
  })(),

  // A magnifier finds the one line that leaks.
  "info-disclosure-scanner": project()
    .obj(6, 2, 34, 25, "w")
    .hline(10, 6, 24, "k").hline(10, 10, 18, "k").rect(10, 14, 26, 2, "r").hline(10, 19, 20, "k").hline(10, 23, 14, "k")
    .stamp(26, 6, MAGNIFIER, undefined, 2)
    .obj(58, 7, 36, 15, "y")
    .rect(63, 10, 2, 6, "k").rect(63, 17, 2, 2, "k")
    .text(70, 12, "LEAK", "k")
    .rows(),

  // A coding agent behind policy bars, with the lock.
  agentjail: (() => {
    const c = project().stamp(30, 3, ROBOT, hard, 2);
    for (let x = 26; x <= 64; x += 6) c.vline(x, 1, 28, "k");
    c.hline(26, 1, 37, "k").hline(26, 28, 37, "k");
    c.hline(77, 8, 8, "k").vline(76, 9, 5, "k").vline(85, 9, 5, "k");
    return c.obj(72, 13, 18, 13, "y").rect(80, 17, 2, 5, "k").rows();
  })(),
};
