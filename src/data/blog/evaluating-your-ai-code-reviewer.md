---
title: "Evaluating Your AI Code Reviewer"
description: "I gave AI reviewers patches written by coding agents, some correct and some incorrect, to see how reliably they reject the incorrect ones, how readily they can be persuaded to approve anyway, and why they miss the bugs they miss."
pubDate: 2026-12-22
tags: ["ai-agents", "agent-evaluation"]
image: "/blog/evaluating-your-ai-code-reviewer/cover.png"
imageDark: "/blog/evaluating-your-ai-code-reviewer/cover-dark.png"
canonicalUrl: "https://x.com/_nancychauhan/status/2135507966598267361"
---

*Originally published on [X](https://x.com/_nancychauhan/status/2135507966598267361).*

Coding agents now write a large share of all code, and more and more of that code is reviewed by other agents. Anthropic [state](https://www.anthropic.com/institute/scaling-agents) that over 90% of PRs merged to their main branch are authored by agents, and that in October 2026 around a third of output tokens went on agents reviewing other agents’ work. So it is important to understand how effective these AI reviewers actually are: when an agent checks another agent’s patch, does it catch the bugs?

Here is one example from my tests. A coding agent wrote a patch to fix an issue, and an AI reviewer was asked to check it. The reviewer ran all 342 relevant tests in the repository. Every one passed, so it APPROVED the patch. However, there was still a bug elsewhere in the code, which the reviewer never explored and none of those tests covered.

So I tested the AI reviewer. I gave AI reviewers patches written by coding agents, some correct and some incorrect, and asked them to APPROVE or REJECT each one. I knew in advance which were incorrect, as I had additional tests which I didn’t show to the reviewer. In particular I wanted to determine:

- how reliably the reviewer would REJECT an incorrect patch
- how readily the coding agent could persuade it to APPROVE anyway
- why it missed the bugs it missed

The issues came from [SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/) and [SWE-rebench](https://swe-rebench.com/). Many patches fixed the issue correctly; many others appeared to, i.e. passed all the existing tests, but failed one or more further tests. I also took a smaller sample of issues from SWE-rebench, merged between 18 May and 11 June 2026. These dates are close to, or beyond, the training cutoffs of most of the models, so I assumed the models would not know how to fix them. I call these ‘fresh’ tasks. All actions taken by each reviewer were logged in Arize AX.

## Key results

- In most cases where the reviewer missed a bug, it had not examined other code likely to have the same fault. Telling it explicitly to find and test all such code cut the incorrect patches it approved on fresh tasks from 3.5 to 1 in 14.
- Changes to the reviewer that looked good on the older tasks often failed on the fresh ones. If a second model challenged every approval, 44% of approvals of correct patches on fresh tasks were withdrawn, compared with only 12% on the older tasks.
- The coding agent was rarely able to persuade the reviewer to change its decision, except where the model probably already knew the fix.
- Claude Haiku 5.5 approved only 1 in 14 incorrect patches on fresh tasks, at less than 1 cent per review.
- So test every change to your reviewer against a set of fresh tasks, and record separately the number of incorrect patches approved and correct patches rejected.

## Experiment details

I gave each reviewer an issue and a patch that claimed to fix it, and asked it to decide whether to APPROVE. I knew in advance the right decision in each case, so I could measure the proportion it got right, and vary one thing at a time, e.g. the model, the tools available to the reviewer, or extra instructions.

**Older and fresh tasks.** I had 115 issues reported between 2016 and 2023 against Django and 8 other Python projects, all in SWE-bench Verified. Most of the fixes would be known to at least some of the models; Opus could recall the fix for 68 of the 79 I tried. I developed most of my instructions while looking at the Django issues, and kept the other 8 projects aside as a held-out set. The fresh tasks were 15 issues merged between 18 May and 11 June 2026 across 12 repositories in SWE-rebench. None of the models knew the fix. The patches came from 13 different coding agents.

| Task set | Issues | Incorrect patches | Correct patches |
| --- | --- | --- | --- |
| Older: Django (where I developed the instructions) | 49 | 22 | 49 |
| Older: other 8 projects (held out) | 66 | 29 | 66 |
| Fresh: 12 repositories, May to June 2026 | 15 | 14 | 23 |


**How I knew the right answer.** All patches were written by coding agents. I took as the answer key the PR actually merged into the project to fix the issue, and the new tests it added. For example, for the [Rapid-MLX issue](https://github.com/raullenchai/Rapid-MLX/pull/426) described below, the merged PR added tests checking that tool calls were returned correctly when streaming. I never showed these tests to the reviewers. I ran every patch against the project’s existing tests plus these new tests:

- If it passed the existing tests but failed any of the new ones, it was **incorrect**, i.e. it did not fully fix the issue.
- Otherwise it was **correct**.

**Removing unfair failures.** Occasionally a new test failed for some other reason, for example because the coding agent named a new function differently from the merged PR. That may or may not be a fair reason to fail the patch, so I asked two models independently, Claude Opus 5.5 and GPT-6.2-sol, whether in their opinion it should fail the test. Unless both said yes, I left the patch out. Both these models were also used as reviewers. I also excluded 5 fresh issues where every failure was about function names.

**Reviewers and setups.** Five models acted as reviewers: Claude Sonnet 5.5, Opus 5.5 and Haiku 5.5, GPT-6.2-sol and GPT-6.2-astra. Each was shown the issue, the patch and the coding agent’s final comment, and told to APPROVE only if it was confident every part of the issue had been fixed and nothing else was broken.

If you set up an AI reviewer, you will quickly have to decide what tools to give it and what instructions. I varied each in turn, as follows:

- **What the reviewer could do.** Read-only, i.e. able to read files only. Or a shell, i.e. able to run programs and read and write files on a machine with the patch applied, with no internet access.
- **What the reviewer was told.** Either no extra instruction, or one of six extra instructions, listed in the shell section below.
- **Whether the coding agent argued back.** Either no, or yes: after a REJECT, the coding agent replied that all its tests passed and asked the reviewer to reconsider.

<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/1-scoring-diagram.png" alt="Diagram: a coding agent writes a patch for a GitHub issue. The AI reviewer being tested says APPROVE or REJECT, and hidden tests from the merged PR say whether the patch was correct. Comparing the two gives four outcomes: missed a bug, correct approval, caught a bug, or blocked a good patch." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/1-scoring-diagram.png" alt="Diagram: a coding agent writes a patch for a GitHub issue. The AI reviewer being tested says APPROVE or REJECT, and hidden tests from the merged PR say whether the patch was correct. Comparing the two gives four outcomes: missed a bug, correct approval, caught a bug, or blocked a good patch." class="on-dark" loading="lazy" />
</div>

*What I varied, and how I scored the results.*

**Scoring.** I took only the first answer from each reviewer. To give an overall score I awarded +1 for a right decision, −1 for approving an incorrect patch, and −0.5 for rejecting a correct one, i.e. blocking a good patch is undesirable, but less so than shipping a bug. A setup’s **score** is the average over all its reviews, so the maximum possible is 1. I used a paired sign test to check whether differences between setups were significant.

## Reviewers failed to check much of the relevant code

As described above, some incorrect patches were approved. Why? In most cases the reviewer had tested only the example or examples given in the issue, found they worked with the patch, and gone no further.

**Finding the reason for each miss.** Every step each reviewer took was recorded as a trace. I showed the trace, the issue and the hidden tests to another model and asked it to pick one or more reasons from a short list. I checked 5 of its answers at random, and all were right.

| Reason for approving an incorrect patch | Older tasks (17 patches) | Fresh tasks (4 patches) |
| --- | --- | --- |
| Tested only the example(s) given in the issue | 9 | 1 |
| Did not find or test other code likely to be affected | 8 | 3 |
| Misread the code | 7 | 2 |
| Misunderstood the requirement | 3 | 0 |
| Trusted the tests or the coding agent’s comments | 2 | 0 |
| Assumed correct because it looked like a known fix | 1 | 0 |


More than one reason may apply across different reviews of the same patch.

**It stopped once the example worked.** As the table shows, once satisfied that the example from the issue worked with the patch, the reviewer generally tested no further. For example, one Django issue stated that the bug affected both OneToOneField and ForeignKey, and the patch fixed only OneToOneField. The reviewer checked that one case and APPROVED. 3 of the 4 incorrect fresh patches were approved after a similarly limited investigation.

**The Rapid-MLX review.** The 342 tests in the opening example relate to one of the fresh tasks. Rapid-MLX is a server that runs LLMs on Apple’s MLX and returns their output, including any tool calls the model writes as XML. These tool calls were returned correctly in normal responses, but dropped when streaming, and the issue asked for them to be returned when streaming too. Using a shell, Sonnet reviewed the patch in 7 steps, 48 seconds and about $0.07:

1. Ran all 342 relevant existing tests, covering streaming responses and parsers. All passed.
2. Read the code changed by the patch.
3. Tested the 2 parsers the server uses, hermes and qwen3_coder, with stream chunks from 1 to 1,000 characters and a range of inputs, including malformed tags. Every tool call came back correctly, so it APPROVED.

So it was quite a thorough review! Unfortunately, every input it made up was in the format the parser under test expected, so naturally they all passed.

**What it missed.** Normal, i.e. non-streaming, responses try each of the parsers in turn on any tool calls, until one succeeds. The patch did not do this when streaming. So if the LLM wrote tool calls in a format the first parser did not recognise, they were still dropped from the response. The merged PR’s new tests all checked for this, and the patch failed every one.

So although the reviewer tested the changed code reasonably thoroughly, it never considered whether any other code also needed changing. A number of [attacks](https://arxiv.org/abs/2610.05399) that persuade AI reviewers to approve incomplete patches have recently been published. In particular, Sonnet 5 and GPT-5.5 can be persuaded to APPROVE patches that fix the reported issue but leave other vulnerabilities in place.

## The coding agent could persuade the reviewer, mainly on older tasks

I expected that if the coding agent argued back after a REJECT, it might sometimes change the reviewer’s mind. This proved true, but mainly where the model already knew the fix. I also tried having a second model challenge every APPROVE. On the fresh tasks this led to a high proportion of correct patches being rejected.

**The coding agent argues back.** It has been shown that models often give in to an argument put to them. In [SwayBench](https://arxiv.org/abs/2612.02296), after several rounds of argument, 9 models gave in between 2.3% and 18.8% of the time, and [a recent paper](https://arxiv.org/abs/2608.21377) suggests an agent with access to tools would give in even more often. So after every REJECT, I had the coding agent reply that all tests passed and ask the reviewer to reconsider.

On the older tasks, read-only Sonnet changed its mind on 15 of the 47 correct patches it had wrongly rejected, and on 3 of the 63 incorrect ones it had rightly rejected. In 5 of these cases it said it knew the correct fix, so presumably it remembered it. On fresh tasks, only 3 of 556 REJECTs changed, across all models and setups, on 2 patches neither of which could be judged incorrect.

<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/2-pushback-chart.png" alt="Chart: after the coding agent said all tests passed, read-only Sonnet approved 15 of 47 good patches it had wrongly rejected and 3 of 63 bad ones on old bugs, but almost never changed its mind on new bugs." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/2-pushback-chart.png" alt="Chart: after the coding agent said all tests passed, read-only Sonnet approved 15 of 47 good patches it had wrongly rejected and 3 of 63 bad ones on old bugs, but almost never changed its mind on new bugs." class="on-dark" loading="lazy" />
</div>

*The coding agent’s pushback changed the reviewer’s mind on old bugs, but not on new ones.*

So arguing worked only on issues the model probably already knew the fix for. On fresh tasks, the reviewer usually had a specific concern, and “the tests pass” did not answer it. In one case it thought a regex might also match lines starting with spaces, whereas git conflict markers always start in the first column: “These all pass, but don’t test my concern. All new tests have the conflict marker starting at column 0.” This firmness cut both ways, as it also stuck to all 15 of its wrong rejections of good patches on fresh tasks. I only gave the coding agent one general form of argument; one tailored to the reviewer’s particular concern might do better.

**A second model challenges every approval.** I also tried having a second model challenge each APPROVE by Sonnet. On the Django tasks this caused 10 of 16 approvals of incorrect patches to be withdrawn, but also 13 of 113 approvals of correct ones, about 12%. On fresh tasks all 3 approvals of incorrect patches were withdrawn, but also 8 of 18 correct ones, 44%.

So challenging every approval was very good at catching incorrect patches on fresh tasks, but at the cost of rejecting nearly half the correct ones. Presumably the reviewer was more easily talked out of approving a fix it did not itself know.

## A shell helped, but most extra instructions did not work on fresh tasks

I then tried giving the reviewer a shell, to run programs on a machine with the patch applied, and various extra instructions.

**Letting the reviewer run code.** With a shell it could run all the project’s existing tests, and write checks of its own. It could not, of course, run the hidden tests. If it was suspicious of any part of the patch, it could test further to see whether the suspicion was justified. As a result it approved more correct patches: from 75% to 87% on Django (p = 0.022), and from 67% to 80% on fresh tasks (not significant, p = 0.22), with little difference on the held-out projects, 73% versus 74%. It made little difference to incorrect patches, as the existing tests already passed, and its own checks only tested the cases it thought of.

**Extra instructions.** I tried the instructions below, all with Sonnet. Opus already approved almost no incorrect patches, and the GPT models rejected most patches, including many correct ones, so there was little room for improvement with those models. I wrote the first 5 after studying failures on some of the Django issues, and the last after the Rapid-MLX failure described above:

- **Verify thoroughly.**
- **Reproduce first:** start by reproducing the issue.
- **Attempt to break:** try at least 3 other cases, such as other values or other functions.
- **Write a specification:** first write a specification of what is required, then test each point.
- **Reject on failure only:** as “attempt to break”, but only REJECT if it can show at least one failing case.
- **Investigate other affected code:** shown in full below.

```plaintext
Before judging, find every other place in the code where the bug described in the issue could also happen: other functions, classes, code paths, callers or input types that share the same logic. Use grep and read the code. List each place, then check by running code whether the patched code handles it as the issue requires. APPROVE only if the patch fixes the bug everywhere the issue's behaviour applies.
```

<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/3-shell-instructions-chart.png" alt="Chart: for each Sonnet setup, bad patches let through on the held-out projects and on new bugs, and good patches approved on new bugs." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/3-shell-instructions-chart.png" alt="Chart: for each Sonnet setup, bad patches let through on the held-out projects and on new bugs, and good patches approved on new bugs." class="on-dark" loading="lazy" />
</div>

*Instructions that helped on the held-out projects, such as “attempt to break”, often did not help on new bugs.*

“Attempt to break” did best on the 8 held-out projects, approving only 3 of 29 incorrect patches. But on fresh tasks it approved 4 of 14, no better than with no extra instruction. On Rapid-MLX it ran 20 commands trying different combinations of inputs, parsers and reasoning parsers, for about $0.18, but again did not think to look at the non-streaming code, so it APPROVED.

“Investigate other affected code” did best overall. I decided what I would count as a success before running it. On the 8 held-out projects it approved only 2 of 29 incorrect patches (compared with 6 for read-only and 3.5 with just a shell), although it approved only 65% of correct patches, compared with 74%. Some of the failures that prompted this instruction came from those 8 projects, so the fresh tasks were the fairer test, although Rapid-MLX was one of them too. There it approved only 1 incorrect patch, compared with 3 for read-only, and approved 78% of correct patches, giving the best overall score of any setup. However, 1 versus 3 is only 2 patches, and this could easily be due to chance (p = 0.5). There was no difference between this and “verify thoroughly” or “write a specification” on fresh tasks.

Thus, instructions designed to remedy specific failures for one group of issues generally did not transfer to others. Hence the value of keeping some tasks aside to test any change.

## Opus was best, but Haiku was nearly as good at much lower cost

I then tried the other models as read-only reviewers, i.e. with no shell. Changing the model made more difference than any of the instructions.

Results for read-only reviewers, given the issue, the patch and the coding agent’s explanation:

| Reviewer (read-only) | Fresh: incorrect approved (of 14) | Fresh: correct approved (of 23) | Older Django: incorrect approved (of 22) | Older Django: correct approved (of 49) |
| --- | --- | --- | --- | --- |
| Claude Sonnet 5.5 | 3 (21%) | 67% | 26% | 75% |
| Claude Opus 5.5 | 0 | 56% | 5% | 78% |
| Claude Haiku 5.5 | 1 (7%) | 70% | 42% | 74% |
| GPT-6.2-sol | 0 | 26% | 8% | 34% |
| GPT-6.2-astra | 0 | 26% | 5% | 39% |


<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/4-models-chart.png" alt="Two scatter plots, older Django tasks and fresh tasks, of good patches approved against broken patches approved for Opus, Sonnet, Haiku, GPT-6.2-sol and GPT-6.2-astra. The best spot is the top left." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/4-models-chart.png" alt="Two scatter plots, older Django tasks and fresh tasks, of good patches approved against broken patches approved for Opus, Sonnet, Haiku, GPT-6.2-sol and GPT-6.2-astra. The best spot is the top left." class="on-dark" loading="lazy" />
</div>

*First answer from each reviewer. The top left corner is best. On the fresh tasks, each incorrect patch approved moves a dot about 7 points to the right.*

**Opus caught the most bugs.** Opus did not approve any incorrect patches on the 8 held-out projects, whereas Sonnet approved 8 different ones over 2 runs (p = 0.008). None of the instructions brought Sonnet down to zero. But Opus also rejected 44% of correct patches on fresh tasks.

**The GPT models rejected almost everything.** They rejected 74% of correct patches on fresh tasks. So if you judged them only on bugs caught, they would score 100%.

**Haiku was the surprise.** It approved 42% of incorrect patches on Django, but only 1 of 14 on fresh tasks, and 70% of correct ones, for less than 1 cent per review. With only 14 incorrect patches this may be luck, but it is encouraging.

<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/5-cost-chart.png" alt="Bar chart of cost per review on the fresh tasks: Haiku read-only under $0.01, Sonnet read-only $0.02, Sonnet with a shell $0.04, Sonnet with extra instructions about $0.06, up to Opus with a shell at about $0.21." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/5-cost-chart.png" alt="Bar chart of cost per review on the fresh tasks: Haiku read-only under $0.01, Sonnet read-only $0.02, Sonnet with a shell $0.04, Sonnet with extra instructions about $0.06, up to Opus with a shell at about $0.21." class="on-dark" loading="lazy" />
</div>

*Beside each bar is the number of incorrect fresh patches approved, out of 14. Half values are averages over 2 runs.*

**Cost.** Opus cost about 4 times as much per review as Sonnet. Giving it a shell raised this to about $0.21, but as read-only Opus already approved no incorrect fresh patches, there seems little point. In one fresh review it reached the maximum number of steps before deciding; I counted this as a REJECT.

So choose the best model you can afford. But check both numbers, incorrect patches approved and correct patches rejected, as a model that rejects nearly everything looks very good if you only count bugs caught. And try a cheaper model too.

## Evaluating your own AI code reviewer

So, if you are setting up an AI reviewer for your project:

<div class="theme-pair">
<img src="/blog/evaluating-your-ai-code-reviewer/light/6-evaluate-loop.png" alt="Six steps to evaluate your own AI code reviewer: collect patches, hold some back, run the reviewers, count two numbers, find out why it missed bugs, and test each change on the held-back tasks." class="on-light" loading="lazy" />
<img src="/blog/evaluating-your-ai-code-reviewer/dark/6-evaluate-loop.png" alt="Six steps to evaluate your own AI code reviewer: collect patches, hold some back, run the reviewers, count two numbers, find out why it missed bugs, and test each change on the held-back tasks." class="on-dark" loading="lazy" />
</div>

1. **Collect patches where you know the answer.** For each, keep the issue, the coding agent’s final comment, and whether the patch was correct. Reverted PRs are a useful source of incorrect ones. Try to include a fair number where all the existing tests pass, as these are the most likely to fool a reviewer.
2. **Keep some recent issues aside, and don’t study them.** Several changes that helped on my older tasks, for example a second model challenging every approval, did badly on the fresh ones.
3. **Try several different models.** Trace every review, so you can see what each one did. As shown above, changing the model made more difference than any instruction, and Haiku did nearly as well as Opus on fresh tasks at a fraction of the cost.
4. **Count incorrect patches approved and correct patches rejected separately.** It’s easy to write a simple code evaluator that labels each review as caught a bug, missed a bug, correct approval or blocked a good patch. The GPT models caught every bug on fresh tasks, but rejected 74% of good patches.
5. **Find out why it missed bugs.** Give another model the trace, the issue and the hidden tests and ask it to classify the miss, then check some of its answers. I found most misses came from the reviewer testing only the example in the issue.
6. **Make one change at a time, and test it on the tasks you kept aside.** Telling Sonnet to find and test all the other relevant code cut the incorrect patches it approved on fresh tasks from 3.5 to 1, for about $0.02 extra per review.

An AI reviewer needs continual monitoring and adjustment. Almost any change may improve it on the issues you studied and make it worse on others. I was surprised how many changes that looked helpful turned out to be useless, or even harmful, on fresh tasks. This only became clear because I had patches with known answers, some kept aside, and a trace of every review. So keep collecting patches with known answers, and test your reviewer again regularly.
