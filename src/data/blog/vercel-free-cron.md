---
title: "My $0 Vercel App Needed an Hourly Cron — That's a Pro Feature. Here's How I Kept It Free"
description: "Vercel's cron jobs require a Pro plan, but I found a way to run hourly scheduled tasks on my free-tier app without upgrading."
pubDate: 2025-06-15
tags: ["vercel", "serverless", "devops"]
image: "/blog/vercel-cron-cover.jpg"
canonicalUrl: "https://nancy-chauhan.medium.com/my-0-vercel-app-needed-an-hourly-cron-thats-a-pro-feature-here-s-how-i-kept-it-free-fa83d898763a"
---

*Originally published on [Medium](https://nancy-chauhan.medium.com/my-0-vercel-app-needed-an-hourly-cron-thats-a-pro-feature-here-s-how-i-kept-it-free-fa83d898763a).*

## cron-job.org, a Supabase Database Function, and 30 minutes of work.

> TL;DR: My entire app runs on Vercel free tier. I needed one hourly cron — which requires Vercel Pro (\$20/mo). Instead of upgrading, I pointed [cron-job.org](https://cron-job.org) (free) at my API route, moved the scheduling logic into a Supabase Database Function called via RPC, and used Next.js after() to keep responses fast. Users now get emails at 8 AM *in their timezone*. Total cost: \$0.

I love Vercel. Genuinely. My entire stack runs on it — Next.js frontend, API routes, serverless functions, edge middleware. Zero config deployments, instant rollbacks, preview URLs for every PR. For a solo developer shipping a side project, it’s basically free infrastructure.

I was happily running everything on the Hobby plan. Then I hit the one wall that matters.

## The One Feature That Needs Pro

My app needs to send emails to users every morning. I had a single Vercel cron running daily — free tier allows that:

    {
      "crons": [
        {
          "path": "/api/emails/send-all",
          "schedule": "0 7 * * *"
        }
      ]
    }

One cron. 7 AM UTC. Fire-and-forget. Worked fine — until a user in California asked why their “good morning” email arrives at 11 PM.

Fair point.

To send at 8 AM in each user’s *local* timezone, the cron needs to run **every hour** and check: “whose 8 AM is it right now?” But Vercel free tier only allows one daily cron. Hourly crons? That’s a Pro feature.

**\$20/month.** For one cron job. On a project that makes zero dollars.

I wasn’t going to upgrade my entire Vercel plan for a single HTTP call on a timer. So I went looking for alternatives — and found [cron-job.org](https://cron-job.org).

## The Idea: cron-job.org + a Supabase Database Function

[cron-job.org](https://cron-job.org) is dead simple: free tier, unlimited jobs, one-minute granularity. It sends an HTTP request to your URL on a schedule. That’s it. That’s the entire product. And it’s all I needed — a scheduler that pings my endpoint every hour.

But the smart part — figuring out **which users should get an email right now **— that needed to live somewhere. I was already storing each user’s timezone, auto-detected during onboarding:

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // "America/New_York", "Asia/Kolkata", "Europe/Berlin", etc.

Supabase lets you write [**Database Functions**](https://supabase.com/docs/guides/database/functions)** **— SQL functions that live in your Postgres database and get exposed as API endpoints automatically. You call them from your app with supabase.rpc(). The best part? Postgres has a built-in IANA timezone database. It knows every timezone on earth. It handles DST. It does the math for you.

So instead of writing timezone logic in TypeScript, I wrote a single Supabase Database Function:

    CREATE OR REPLACE FUNCTION get_users_due_for_email(
      p_target_hour int DEFAULT 8
    )
    RETURNS TABLE (id uuid)
    LANGUAGE sql STABLE
    AS $$
      SELECT u.id
      FROM users u
      WHERE u.is_active = true
        AND u.unsubscribed_at IS NULL
        AND EXTRACT(HOUR FROM NOW() AT TIME ZONE u.timezone)
            = p_target_hour
        AND (
          u.last_sent_at IS NULL
          OR (u.last_sent_at AT TIME ZONE u.timezone)::date
              < (NOW() AT TIME ZONE u.timezone)::date
        )
      LIMIT 100;
    $$;

That’s it. 15 lines of SQL. No timezone library. No moment.js. No luxon. Postgres’s AT TIME ZONE converts NOW() to each user's local time, EXTRACT(HOUR ...) checks if it's 8 AM for them, and the date comparison ensures we don't double-send. Supabase exposes this as an RPC endpoint automatically.

**DST?** Postgres handles it. When clocks spring forward in New York, AT TIME ZONE 'America/New_York' just returns the right time.

**India’s UTC+5:30?** When the cron fires on the hour, it’s 8:30 in India. EXTRACT(HOUR) returns 8. Close enough for a daily email.

My API route went from a raw table query to a single supabase.rpc() call:

    // Before: "give me everyone who hasn't been sent today (UTC)"
    const { data: users } = await supabase
      .from("users")
      .select("id")
      .eq("is_active", true)
      .is("unsubscribed_at", null)
      .or(`last_sent_at.is.null,last_sent_at.lt.${today}`)
      .limit(100);

    // After: "give me everyone whose local time is 8 AM"
    const { data: users } = await supabase.rpc(
      "get_users_due_for_email",
      { p_target_hour: 8 }
    );

The intelligence moved from the application layer into a Supabase Database Function. The API route doesn’t care about timezones anymore. It calls supabase.rpc(), gets back a list of user IDs, and processes whoever comes back.

## Wiring It Up: cron-job.org Replaces Vercel Cron

I deleted my Vercel cron entirely and pointed cron-job.org at the same endpoint:

    URL:      https://my-app.vercel.app/api/emails/send-all
    Schedule: 0 * * * *  (every hour)
    Header:   Authorization: Bearer <secret>

Setup took 2 minutes. My vercel.json went from this:

    {
      "crons": [{ "path": "/api/emails/send-all", "schedule": "0 7 * * *" }]
    }

To this:

    {}

Vercel’s cron is just an HTTP GET on a timer. cron-job.org does the exact same thing — for free, with hourly (or even per-minute) granularity.

## One More Problem: LLMs Are Slow

Each email involves an LLM call — generating personalized content takes 30–60 seconds per user. cron-job.org isn’t going to wait 5 minutes for a response. It’ll time out and mark the job as failed.

Next.js has an API for exactly this — after(). It lets you return a response immediately and continue working in the background:

    import { NextResponse, after } from "next/server";
    export const maxDuration = 300;
    async function sendAll(request: Request) {
      const { data: users } = await supabase.rpc(
        "get_users_due_for_email",
        { p_target_hour: 8 }
      );
      if (!users?.length) {
        return NextResponse.json({ status: "accepted", queued: 0 });
      }
      // Return 200 immediately
      // Process emails in the background
      after(async () => {
        await processUsers(users);
      });
      return NextResponse.json({
        status: "accepted",
        queued: users.length,
      });
    }

cron-job.org gets a 200 in milliseconds. Vercel keeps the function alive for up to 5 minutes (maxDuration: 300) to finish the actual work. Everyone's happy.

## The Architecture

![](/blog/vercel-free-cron/1-hSHJY7X2LhZPfBq5Z81tsw.png)

## What I Learned

**Supabase Database Functions are underrated.** I almost wrote a timezone utility module with DST lookup tables in TypeScript. Then I realized I could write 15 lines of SQL, deploy it as a Supabase Database Function, and call it with supabase.rpc(). Postgres has been handling timezones since before I was born. Let it do the work.

**Vercel’s cron is just an HTTP request.** That’s literally all it is. cron-job.org does the same thing for free with better granularity. The lock-in is the convenience, not the capability. Before upgrading any platform for a single feature, check if there’s a free service that does the same thing.

**Keep the scheduler, the function smart**. cron-job.org knows nothing about my users or their timezones. It just pings a URL every hour. The Supabase Database Function handles all the logic — “given the current time, who needs an email?” They don’t need to live on the same platform.

![](/blog/vercel-free-cron/1-9SPWySDXkVmuOVs2z_VA3g.png)

I’m still all-in on Vercel. It’s the best deployment platform I’ve used. But I’m not paying \$240/year when cron-job.org, 15 lines of SQL, and a supabase.rpc() call do the job for free.

*Written with* [*Claude Code*](https://claude.ai/claude-code)
