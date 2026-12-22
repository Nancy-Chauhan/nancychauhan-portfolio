---
title: "Profiling Agent Swarms: Where Subagent Cost Goes"
description: "We profiled the same bug fixes with and without subagents across Claude Code, OpenCode and Codex. Subagents cost more in 31 of 32 comparisons, about 51% more."
pubDate: 2026-12-11
tags: ["llm-cost", "ai-agents"]
image: "/blog/profiling-agent-swarms.png"
canonicalUrl: "https://x.com/_nancychauhan/status/2131452436682514617"
---

*Originally published on [X](https://x.com/_nancychauhan/status/2131452436682514617).*

These days, when a developer has a bug to fix, they often just hand it to their coding agent, and most agent [harnesses](https://arize.com/blog/what-is-an-agent-harness/) let that agent create subagents to help. So we profiled the same bug fixes with and without subagents, to see where the extra money goes. Not surprisingly, each subagent had to read the code for itself before it could do anything useful. But then the lead agent would frequently read many of the same files again before making the fix, so the subagents took very little work off it. Hence what a subagent costs you depends more on what you hand it, and on your harness, than on how many you create.

We ran 4 Rust bugs from [SWE-bench-Live](https://huggingface.co/datasets/SWE-bench-Live/MultiLang) in 4 harness and model combinations: Claude Code with Claude Sonnet 5.5, OpenCode with Claude Sonnet 5.5, OpenCode with GPT-6.2-sol, and Codex with GPT-6.2-sol. Each was run with and without subagents, and every model call was profiled in [Arize AX](https://arize.com/docs/ax). On these bugs, 31 of the 32 runs with subagents cost more than the matching single-agent run, typically about 51% more, and they typically took about 1.3x as long. For each big cost we found, we then tried a change to the prompt. Each one did cut the cost it was aimed at in at least some runs, but none of them reliably made the whole run cheaper.

**TL;DR**

- In 31 of 32 comparisons, the run with subagents cost more than the single agent, typically about 51% more, and took about 1.3x as long.
- Each harness spent the extra money somewhere different. In Claude Code, about 50% of it went on the first calls to each subagent. In OpenCode, it went mostly on the subagents' own work. In Codex, it went mostly on cache reads, as each subagent gets a copy of the lead agent's conversation.
- Subagents saved the lead agent very little: at most $0.31 of its own cost for every $1 spent on them.
- After an 'explore' subagent reported back, the lead agent would still read 44% of the same files itself before making the fix.
- We tried 4 changes to the last paragraph of the prompt, one for each big cost. Each cut its own cost in some runs, but none reliably made the run cheaper overall.
- Asking for at least 3 subagents did not reduce the time taken.

## Method

**Tasks and runs**

We chose 4 tasks from SWE-bench-Live. Each task was run once as a single agent and once allowing subagents, with all other inputs the same. We used 4 combinations of harness and model (see below) and ran each twice, giving 32 comparisons. We profiled all model calls to record cost and time, and recorded whether the task passed all tests.

For the runs allowing subagents, the prompt told the lead agent to create at least 1 subagent. Hence these results reflect what subagents cost once the agent has been told to use them, rather than how well it decides when to do so.

**Choice of tasks**

We wanted issues created after both models' June 2026 training cutoff. SWE-bench-Live had a number of suitable tasks created in July 2026, and we chose 4.

| Task | Description | Files changed | Tests |
|---|---|---|---|
| [rust-bindgen #3390](https://github.com/rust-lang/rust-bindgen/pull/3390) | Some constants, e.g. `#define FooBar 0x00000000`, incorrectly translated as `u32(0)` | 1 | 670 |
| [obscura #390](https://github.com/h4ckf0r0day/obscura/pull/390) | Could not get past the Cloudflare "Just a moment..." screen | 1 | 307 |
| [obscura #414](https://github.com/h4ckf0r0day/obscura/pull/414) | Some event handlers fired on more than one page, and stayed active after the page was disposed | 7 | 327 |
| [sail #2284](https://github.com/lakehq/sail/pull/2284) | Could only filter on binary file type, not on globs such as `{a,b}` | 24 | 1,022 |

We chose a range of problem sizes. Larger problems seemed more likely to benefit from multiple agents.

We excluded 3 problems whose tests we did not think were suitable: one expected an error string not mentioned anywhere in the issue; one's solution broke 270 existing tests; and one's tests took over 30 minutes to run.

**Harnesses and models**

We paired Claude Code with Claude Sonnet 5.5 and Codex with GPT-6.2-sol, the models they are usually used with. We ran OpenCode with both models, to separate some of the effect of the model from that of the harness. How information passed between lead agent and subagents was left at each harness's default.

All runs:

- started in a fresh container created by [Harbor](https://harborframework.com/) from the parent commit of the relevant PR;
- were prompted with the body of the GitHub issue, with the harness's default tools available;
- had no access to GitHub.

We paired each run with subagents with the single-agent run on the same task, harness, model and repeat number, and call each pair a comparison. All other parameters were identical, allowing us to measure the effect of subagents on cost, duration and success rate.

![The key stages common to all runs. Only stage 3 may differ.](/blog/profiling-agent-swarms/HZRs71maQAABdBx.jpg)

*The key stages common to all runs. Only stage 3 may differ.*

**Profiling**

All model calls were captured in Arize AX. For each call we recorded: input, cache-read, cache-write and output tokens and their cost; files read or searched for by any tool call; the length of every tool result; and whether the call was made by a subagent, the lead agent or a single agent. Both models had the same price per 1M tokens: $2.00 input, $0.10 cache read, $2.50 cache write, $10.00 output.

![Information recorded in Arize AX for each model call, and the 4 ways we compared each pair of runs.](/blog/profiling-agent-swarms/HZRtAQRbAAAFOUa.jpg)

*Information recorded in Arize AX for each model call, and the 4 ways we compared each pair of runs.*

Each task has a set of fail-to-pass and pass-to-pass tests. Fail-to-pass tests fail at the base commit and pass once the solution is applied, so they include any new tests added in the PR. Pass-to-pass tests are all other tests, which pass both before and after. The agent is told nothing about these tests. We counted a task as solved only if every test passed. We confirmed that all fail-to-pass tests failed at the base commit, and that all tests passed with the PR's solution.

## Part 1: Where the extra cost goes

We first look at the overall increase in cost and time, then break down what the extra cost was spent on, and why the lead agent did little less work.

**Overall increase in cost and time**

![Cost and time taken, by task, harness and model, as a single agent and with subagents.](/blog/profiling-agent-swarms/HZRtORUbAAAELd1.jpg)

*Cost and time taken, by task, harness and model, as a single agent and with subagents.*

31 of 32 comparisons cost more with subagents, typically about 51% more. That is well above the median difference between repeats of the same run, 19%.

In dollars, the increase was small: from about $0.08 per run for the smallest problem, bindgen, to $0.19 for sail.

27 of 32 comparisons also took longer, typically about 1.3x. The other 5 were faster with subagents, by at most 1.22x.

Runs with subagents solved the task in 25 of 32 runs, against 22 of 32 for the single agent. No single-agent run solved sail, and only 1 of 8 runs with subagents did, so most sail comparisons are between 2 failed runs. In 2 of the 3 comparisons solved only with subagents (both Claude Code on bindgen), the single agent had stopped without running the tests. When told explicitly to run them, it solved the task for $0.07 and $0.09, against $0.11 with subagents.

The figure below plots cumulative cost after each model call for the 4 harness and model combinations on obscura #414, repeat 1. Dashed lines are runs with subagents; the solid line of the same color is the matching single agent.

<video src="/blog/profiling-agent-swarms/HZRunKmakAAOUar.mp4" autoplay loop muted playsinline></video>

*Cumulative cost up to each model call, obscura #414, repeat 1.*

**Breakdown of the extra cost**

For each comparison, we subtracted the cost of the single-agent run from the run with subagents. We summed these over the 8 comparisons for each harness and model, and split them by token type.

![Sum of extra cost by token type, for each harness and model. Costs calculated from Arize AX traces using the providers' prices.](/blog/profiling-agent-swarms/HZRtWy4aEAANgoj.jpg)

*Sum of extra cost by token type, for each harness and model. Costs calculated from Arize AX traces using the providers' prices.*

There are two broad patterns, depending on how the harness sets up a subagent:

Claude Code and OpenCode: most of the extra cost was writing to the cache. A subagent starts a new conversation, so its system prompt, tool descriptions and brief, plus every file it reads, are written to the cache at $2.50 per 1M tokens, even files the lead agent has already read. Cache writes were 57% to 81% of the extra cost. The first call or calls to each subagent made up about 50% of the extra cost in Claude Code, but only 9% to 18% in OpenCode. In OpenCode, most of the cost came from later calls, doing the delegated task.

Codex: most of the extra cost was reading from the cache. Each subagent starts with a copy of the lead agent's conversation so far, which is already cached, so setting one up costs little. But every model call reads the whole conversation from the cache, so each subagent call costs about as much as a call by the lead agent. Cache reads were 59% of Codex's extra cost: about 60% of that from subagents and the rest from the lead agent.

**Cost per subagent**

Dividing these totals by the number of subagents created gives a rough cost per subagent. Claude Code created 1 subagent in every run, and Codex created 1 in all but one run, so for these the figure is close to the extra cost per run.

| Harness and model | Extra cost per subagent | Of which, first call |
|---|---|---|
| Claude Code, Sonnet 5.5 | $0.07 | $0.03 |
| OpenCode, Sonnet 5.5 | $0.11 | $0.02 |
| OpenCode, GPT-6.2-sol | $0.11 | $0.01 |
| Codex, GPT-6.2-sol | $0.17 | under $0.01 |

For subagents in Claude Code, around 50% of their cost was spent on initialization. For OpenCode and Codex, initialization only cost 1 or 2 cents at most, so most of the cost was spent performing tasks. So naturally, we didn't want to use a subagent for anything it might be cheaper to just do directly.

**Was there less work for the lead agent to complete?**

Creating a subagent is only worth it if the lead agent then has less to do. So we compared the cost of all the lead agent's calls with the cost of the single agent.

| Harness and model | Spent on subagents | Lead agent vs single agent | Saving per $1 on subagents |
|---|---|---|---|
| Claude Code, Sonnet 5.5 | $0.44 | $0.10 more | none |
| OpenCode, Sonnet 5.5 | $1.51 | $0.13 less | $0.09 |
| OpenCode, GPT-6.2-sol | $1.78 | $0.55 less | $0.31 |
| Codex, GPT-6.2-sol | $1.22 | $0.35 more | none |

The lead agent cost less than the single agent in 20 of 32 comparisons, but the savings were small next to the cost of its subagents: $0.09 to $0.31 per $1 spent on subagents for OpenCode. In Claude Code and Codex, the lead agent cost more than the single agent, on top of the cost of its subagents.

**What the lead agent did after a subagent finished**

We grouped subagents by the task in their brief. Codex is left out, because it passes the whole conversation instead of writing a brief.

| Task given to subagent | Subagents | Average cost | Average files read | Also read by lead agent |
|---|---|---|---|---|
| Run tests | 11 | $0.05 | 0.3 | none |
| Explore | 13 | $0.17 | 14.2 | 44% |
| Implement fix | 8 | $0.12 | 6.6 | 47% |

After a subagent ran the tests, the lead agent had no reason to read the files it had read. Even so, it ran the tests or built the project itself after 6 of the 11. After an 'explore' subagent, the lead agent read 44% of the same files itself, and went on to edit about 60% of those. It wanted to read the code directly rather than rely on a description. This was strongest for OpenCode with GPT-6.2-sol, which re-read about 70% of the content its subagents had read.

**Working or waiting?**

Since most runs with subagents took longer, we split the lead agent's time into working and waiting, summed over all 8 runs of each harness and model.

![Total time taken, summed over 8 runs. For runs with subagents, the lead agent's time is split into working and waiting.](/blog/profiling-agent-swarms/HZRtkHkawAAGpER.jpg)

*Total time taken, summed over 8 runs. For runs with subagents, the lead agent's time is split into working and waiting.*

About 85% of the extra time was spent waiting. Claude Code waited for 17 of its 39 minutes, mostly on sail, where 2 subagents implemented fixes and took about 8 minutes each. Its other 6 subagents all ran tests and finished in under 2 minutes.

OpenCode never kept working while a subagent ran, and afterwards usually carried on with similar work itself, reading many of the same files. Codex always kept working, and waited only 4 minutes in total across 9 subagents.

So if time matters, check whether your harness lets the lead agent work while subagents run. Of the 3 tested, only Codex did, so it was the only one that could gain time from subagents. Even so, it was usually slightly slower with subagents. In the other 2, the subagents' time adds directly to the lead agent's.

**Where the extra cost came from**

- Setting up each subagent: about half the extra cost in Claude Code.
- Subagents reading files, and writing them to the cache, that the lead agent had already read: most of the extra cost in OpenCode.
- Each Codex subagent re-reading its copy of the lead agent's conversation on every call: 59% of Codex's extra cost was cache reads.
- The lead agent re-reading much of the code a subagent had explored before implementing the fix: at most $0.31 saved per $1 spent on subagents.
- The lead agent waiting for subagents: about 85% of the extra time.

## Part 2: Cutting the cost

We chose 4 of the above and modified the prompt to see if we could reduce each one. Each modification reduced the relevant cost at least some of the time, but we could not consistently get an overall reduction in total cost.

**Approach**

In the default runs with subagents, the final paragraph of the prompt asked the lead agent to delegate at least one part of the task to a subagent. Each change replaced only that paragraph; we quote the relevant part below. We applied each change only to the tasks and harnesses where its target cost was significant, and wrote down the effect we expected before running it.

We judged each change by whether it reduced its target cost, compared with default runs with subagents: both the original runs and new default runs made on the same evening as the change. Total run cost varied by about 20% between repeats, so we did not use it to judge success and give only its range. All new runs used the current version of each harness; some original runs used slightly earlier versions.

| Cost targeted | Applied to | Change to prompt | Expected effect | Result |
|---|---|---|---|---|
| Subagents re-reading the lead agent's conversation | Codex | Create the subagent at the start of the run | Lower cost | Cost per model call about halved, compared with creating it after the fix |
| Setting up each subagent | OpenCode | Create exactly 1 subagent | Lower cost | Set-up cost roughly halved where 2 subagents were otherwise created |
| Waiting for a subagent that only runs tests | Claude Code | Lead agent runs the tests itself | Less time | No test subagents created, but run time not consistently reduced |
| Lead agent re-reading files a subagent read | OpenCode, GPT-6.2-sol | Subagent implements the fix; lead agent reviews with `git diff` | Lower cost | Re-reading reduced in 2 of 4 runs; total cost higher |

**1. Create subagents early (Codex)**

Target: cost. Codex gives each subagent a copy of the conversation so far, so we expected a subagent created later in the run to cost more on every call. We asked the lead agent to delegate one task, building the project and running the tests, which is useful both early (to find existing failures) and after the fix. We varied only when it should create this subagent: immediately, before reading any other files, or once it had implemented a fix. As a control, we made the same change with Claude Code.

![Arize AX traces of 8 runs on obscura #414.](/blog/profiling-agent-swarms/HZRtrKSboAE5CoY.jpg)

*Arize AX traces of 8 runs on obscura #414.*

As expected, a Codex subagent created after the fix started with about twice the context, about 30k tokens against 15k. Since its conversation grows with each call, it read on average about 48k tokens from the cache per call, against 24k. Claude Code showed little difference, since its subagents start with a fresh conversation. This compares only these 2 timings, not the default, and a subagent created immediately runs the tests before any fix exists.

Total cost for Codex was $0.68 and $0.80 when the subagent was created immediately, against $0.73 and $0.93 when created after the fix. All 4 are within the range of the default runs ($0.62 to $1.10), so the difference in total cost may be chance. For Claude Code, creating the subagent immediately cost slightly more: $0.23 and $0.24, against $0.20 and $0.21.

So with Codex, creating subagents early cuts the cost of each subagent call, and may reduce total cost. With Claude Code, the timing made little difference.

**2. Create only one subagent (OpenCode)**

Target: cost. Every subagent costs something to set up: reading the system prompt, tool descriptions and its brief. The OpenCode lead agent often created 2 subagents. So we told it to create exactly 1 subagent to perform one complete sub-task, and to complete all other tasks itself.

![](/blog/profiling-agent-swarms/HZRvBJbaYAACYBu.jpg)

As expected, this cut set-up cost where 2 subagents had been created. On sail with Sonnet 5.5, set-up cost fell from an average of 2.9 cents per run to 1.2 cents. Where only 1 subagent was usually created (GPT-6.2-sol on obscura #414), it barely changed, from 1.4 to 1.2 cents.

These are only a few cents per run, so the saving was small, and total cost did not clearly fall. With Sonnet 5.5, both runs cost more than the defaults on obscura #414 and less on sail; with only 2 runs each, this may be chance. Most of OpenCode's extra cost from subagents comes from their later calls, not from setting them up.

**3. Lead agent runs the tests (Claude Code)**

Target: time. In 6 of its 8 default runs, Claude Code created a subagent to build the project and run the tests, then waited for it. We told it not to delegate building the solution and running tests, and to run them itself before finishing. It was still free to delegate other tasks. We applied this to obscura #390 and sail.

As intended, none of the 4 runs created a subagent to run tests.

![](/blog/profiling-agent-swarms/HZRvFA3bEAA_oUK.jpg)

With only 2 runs per task, the results went both ways. On obscura #390, 1 run took about as long as the defaults and 1 much longer: 2 and 7 minutes, against 1 to 4 minutes. On sail, 1 was faster and 1 slower: 6 and 13 minutes, against 10 to 11 minutes. Cost rose on obscura #390, where the lead agent ran all the tests itself, and fell on sail.

**4. Subagent implements the fix, lead agent reviews (OpenCode with GPT-6.2-sol)**

Target: cost. The lead agent seemed to re-read files because it needed them to make the fix. So we told it to delegate implementing the required changes to a subagent, so that it reads any relevant files and implements the change, and not to re-read any files modified, but to inspect them with git diff and request changes if necessary. We applied this to OpenCode with GPT-6.2-sol, which re-read the most.

![](/blog/profiling-agent-swarms/HZRvLdlbsAAAI92.jpg)

In 1 run per task, the lead agent followed the instruction, and re-reading after the subagent fell by about 90% on obscura #414 and 60% on obscura #390, compared with a typical default run. In the other run per task, it read the modified files after reviewing the git diff. All 4 runs passed, but all cost more than a typical default run, because the subagent now did more of the work.

So the prompt alone wasn't enough to stop the lead agent re-reading, and on these bugs, handing the fix to a subagent cost more than it saved.

## Part 3: Do more subagents make it faster?

In short, no. When we asked for at least 3 subagents, Codex created them and cost more without finishing any sooner, and Claude Code mostly didn't create any.

More subagents might be expected to finish the task sooner. Toby Ord's [Swarm Scaling](https://www.tobyord.com/writing/swarm-scaling) estimates that a swarm can finish a task faster than one agent, at a higher total cost, as long as the agents run at the same time. In Part 1, only Codex kept the lead agent working while subagents ran. So we told Codex to divide the work into at least 3 discrete tasks, and create a separate subagent for each, and compared with the default runs.

| Task | Codex default | Codex, at least 3 subagents |
|---|---|---|
| sail | $0.50 to $0.61; 3.5 to 4 min | $0.75 to $0.76; 3.5 to 4.5 min |
| obscura #414 | $0.62 to $1.10; 8 to 12 min | $0.71 to $0.77; 8 to 9 min |

Codex created 3 subagents every time. On sail, the 2 extra subagents added about $0.20 with no reduction in time. On obscura #414, cost and time stayed within the range of the default runs.

We gave Claude Code the same instruction. It created no subagents in 3 of 4 runs, so it seems to judge for itself how many independent parts a problem has, and found only 1 in these.

Applying Ord's model to our default runs (the 22 comparisons where both runs passed), λ was below 0 for every harness. In other words, on these bugs, adding a subagent made the fix slower, not faster. We had to adapt his model to very small swarms, and we only have a few runs per harness, so treat this as indicative only.

This is consistent with [The Amazing Effectiveness of Agent Teams](https://isthatyou.github.io/posts/agent-teams/), which found that teams where one agent handed out work to the others scored below flat teams on every task, and below independent agents on most. Their teams were larger and their tasks were long optimization problems, but all 3 harnesses here use a similar lead-agent-and-subagents setup.

## Conclusion

In general, using subagents resulted in only marginal improvements, at the expense of about 51% higher cost and 1.3x increase in wall-clock time. It appears that most of the cost and time is spent on the subagent having to read all the relevant code, followed by the lead agent reading a significant amount of it as well in order to make the change. This would appear primarily as cache write tokens for Claude Code and OpenCode, and cache read tokens for Codex.

**Using subagents**

We would therefore expect, for these types of problems:

- **To not use one for any short task.** That is, something requiring only a small number of tool calls, for example running tests once, or reading 1-3 files. As can be seen above, we would expect to pay around $0.07-$0.17 per subagent, comparable to the cost for a single agent to solve the whole bindgen bug.
- **To choose a well-defined and easily checked task, for example running all tests.** In that case the lead agent would be satisfied to know if tests passed or failed. However, following an "explore" subagent, as described above it would tend to read many files itself, incurring the additional cost.
- **Asking it specifically not to read files did not prove successful.** Asking the subagent to make the change, and only checking via git diff, resulted in the lead agent doing so in 2 out of 4 cases. However, all 4 cases were more expensive than the default runs.
- **On Codex, to create any subagents as early in the conversation as possible.** A subagent created as the very first action would have around 15,000 tokens in context; one created once a change was ready to apply, around 30,000. All subsequent calls would include this context.
- **That wall-clock time would be more sensitive to characteristics of the harness.** Both Claude Code and OpenCode would spend most of their extra time simply waiting for the subagent. However, despite continuing to take actions while the subagents were running, Codex with 3 subagents took no shorter a time to complete sail than with 1 subagent.

Given the small sample size of problems (4) and number of runs (up to 2 for each problem) mostly on the latest versions of the harnesses, and that all runs were instructed to create 1 or more subagents, these should be regarded as indicative only.

As discussed, a useful exercise would be to log all model requests, break down the cost by the different token types, identify the first request made by each subagent, and quantify the amount of time the lead agent spends idle. [Arize AX](https://arize.com/docs/ax/instrument/coding-agents) supports all these.
