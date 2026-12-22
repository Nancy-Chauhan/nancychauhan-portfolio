---
title: "GPU cold starts: the bill before the first token"
description: "The tests themselves only need the GPU for about 10 minutes, but I was paying for at least 12. This setup time is the cold start, and I was paying for it every time, before the model had produced a single token."
pubDate: 2026-12-21
tags: ["llm-cost", "infrastructure"]
image: "/blog/delete-the-instance-not-the-disk/cover.jpg"
---

I’ve recently been experimenting with running various OSS models on rented GPUs. The tests themselves only need the GPU for about 10 minutes, but I was paying for at least 12.

Each time I wanted to try something, I’d spin up an instance, run my tests, and delete the instance when I was done, because there’s no point paying for an expensive GPU while it sits idle.

The next day, I’d spin up another instance, install vLLM (the software that runs the model), download whichever model I needed, and wait for it to load into memory, all while the GPU was billing. That’s perhaps 2 minutes of setup for 10 minutes of useful work, or around 17% of the cost. This setup time is the cold start, and I was paying for it every time, before the model had produced a single token.

The fix turned out to be simple, but it took me a while to see what was actually causing the problem.

![A 10-minute GPU test costs 12 minutes. Before: start GPU pod, pip install vllm, hf download my-model and vllm serve (2 min), python test.py (10 min), delete pod and the disk is gone too: 17% setup. After: start GPU pod, vllm serve /workspace/my-model from a network volume holding the model and tools (~1 min), python test.py (10 min), delete pod and the volume stays: ~9% setup. Delete the pod. Keep the volume.](/blog/delete-the-instance-not-the-disk/gpu-pod-volume.jpg)

## Deleting the instance deletes the disk too

When you delete an instance, its disk is usually deleted too. I only wanted to get rid of the GPU, but I was losing the disk with it every time.

Letting go of the GPU makes sense. An H100 on RunPod is currently $4.39 per hour, so you don’t want to keep it any longer than you need to, and when you come back tomorrow, another H100 in the same data center will do the same job.

The disk is different, because it holds everything I’d just installed and downloaded. It’s also cheap: storing a small model for a whole month costs less than a single hour of that GPU. But once the disk is gone, the next session has to start from nothing.

So what was costing me time wasn’t deleting the GPU, but losing the disk along with it. To avoid that, the disk needs to live outside the instance.

## Leaving the disk

Most, if not all, providers let you attach a network disk to your instance, and that disk carries on existing after the instance is deleted. When I set up an instance for the first time, I attach one of these and install as much as possible onto it:

```bash
python -m venv /workspace/venv
. /workspace/venv/bin/activate
pip install vllm
hf download <model> --local-dir /workspace/my-model
```

When I’m finished, I delete the instance but leave the disk, which still has the model weights, the Python environment, and my scripts and results on it. Between sessions I’m not paying for a GPU at all, only a small monthly charge for storage. The next time I need an instance, I attach the same disk and carry on from where I left off:

```bash
. /workspace/venv/bin/activate
vllm serve /workspace/my-model
```

There’s nothing to install or download this time. The model still has to be read from the disk into memory, which takes perhaps a minute for an 8B parameter model, so the overhead drops from 17% to around 9%.

These times are all very approximate, and they depend on things like the size of the model and how much software you install. How much the overhead matters, though, comes down to how long the job itself runs.

## When it matters most

As you’d expect, it matters most when the job is short. Two minutes of setup is a big part of a 10-minute test, but it’s negligible on a job that runs for 8 hours:

| Duration of task | Overhead, starting fresh (2 min) | Overhead, disk kept (~1 min) |
|---|---|---|
| 10 minutes | 17% | 9% |
| 30 minutes | 6% | 3% |
| 1 hour | 3% | 2% |
| 8 hours | 0.4% | 0.2% |

I spend a lot of time on fairly short jobs before I ever run a long one, checking that the code runs correctly, trying out batch sizes, or working out whether a particular model is suitable. Those are the jobs where the overhead is highest, and they’re also the ones I repeat most often, so whether it’s worth keeping a disk around for them comes down to what the disk costs.

## Cost of retaining the disk

RunPod currently charges $0.09 per GB per month for a standard disk, which works out at around $1.44 a month for a 16 GB model. If you’re using one H100, the disk pays for itself once it has saved you about 20 minutes of GPU time in a month. At roughly a minute saved per session, that’s about 20 sessions, or fewer if your setup takes longer than mine. The installed software takes up space on the disk too, so allow a little extra for that.

That said, there are some situations where I wouldn’t bother:

- If everything is already in a container image. An image with vLLM preinstalled already skips the installation step, so the disk would only save you the model download.
- If the model can be downloaded very quickly. In one RunPod-sponsored test of a 7B parameter model, downloading it again was faster than loading it from a network disk. You’d still avoid the other installations, but it’s worth measuring both.
- If the model is very large and you rarely need it. Storing 700 GB would cost around $63 a month, so if you only need the model once a month, downloading it again is likely to be cheaper.
- If you need to move between locations. A network disk belongs to one particular data center, so you can only use it with instances that are available there.

## At scale

For one person, the saving may not be very significant. But imagine a business with 10 people, all spinning up several instances a day and downloading a similar set of models. With a shared disk, each model is downloaded once, rather than many hundreds of times a month.

A saved disk can also help if you’re providing an inference service to end users, because the model can start without being downloaded again. When a model takes too long to start, you’re reluctant to shut it down overnight, so the GPU sits idle until morning. If it starts quickly, you can turn it off and bring it back when you need it. I discussed this further in [Rent GPUs or pay per token](/blog/rent-gpus-or-pay-per-token).

The GPU is the expensive part, but it’s easy to replace. It’s the setup that takes time, so that’s the part worth keeping.

Delete the instance, not the disk.
