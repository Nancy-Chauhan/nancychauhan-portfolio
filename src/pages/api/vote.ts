import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { createClient } from "redis";

// Thumbs up/down on blog posts. Counts live in the free Redis database connected in Vercel
// (REDIS_URL), one hash per post: votes:<slug> → { up, down }. Only Nancy sees them.
export const prerender = false;

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export const POST: APIRoute = async ({ request }) => {
  let data: { slug?: unknown; vote?: unknown; prev?: unknown };
  try {
    data = await request.json();
  } catch {
    return json({ ok: false }, 400);
  }
  const { slug, vote, prev } = data;
  const isVote = (v: unknown): v is "up" | "down" => v === "up" || v === "down";
  if (typeof slug !== "string" || !isVote(vote) || (prev != null && !isVote(prev))) return json({ ok: false }, 400);

  // Only real posts get a counter, so nobody can fill the store with made-up keys.
  const posts = await getCollection("blog");
  if (!posts.some((p) => p.id === slug && !p.data.externalUrl)) return json({ ok: false }, 404);
  if (prev === vote) return json({ ok: true });

  // Read at request time, so the password never ends up in the built files.
  const url = process.env.REDIS_URL;
  if (!url) return json({ ok: false, reason: "storage not connected" }, 503);

  const client = createClient({ url, socket: { connectTimeout: 5000 } });
  client.on("error", () => {});
  try {
    await client.connect();
    const tx = client.multi().hIncrBy(`votes:${slug}`, vote, 1);
    if (prev) tx.hIncrBy(`votes:${slug}`, prev, -1);
    await tx.exec();
    return json({ ok: true });
  } catch {
    return json({ ok: false }, 502);
  } finally {
    try { client.destroy(); } catch {}
  }
};
