import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

// Thumbs up/down on blog posts. Counts live in Upstash Redis (free tier, connected in Vercel),
// one hash per post: votes:<slug> → { up, down }. Only Nancy sees them, in the Upstash console.
export const prerender = false;

const url = import.meta.env.KV_REST_API_URL ?? import.meta.env.UPSTASH_REDIS_REST_URL;
const token = import.meta.env.KV_REST_API_TOKEN ?? import.meta.env.UPSTASH_REDIS_REST_TOKEN;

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

  if (!url || !token) return json({ ok: false, reason: "storage not connected" }, 503);

  const commands: (string | number)[][] = [["HINCRBY", `votes:${slug}`, vote, 1]];
  if (prev) commands.push(["HINCRBY", `votes:${slug}`, prev, -1]);
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
  });
  return json({ ok: res.ok }, res.ok ? 200 : 502);
};
