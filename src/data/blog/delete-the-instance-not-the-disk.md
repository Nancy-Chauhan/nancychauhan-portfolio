---
title: "Delete the instance, but not the disk"
description: "I would expect to use the GPU for perhaps 10 minutes, and pay for at least 12. Keeping the network disk when I delete the instance cuts that overhead from around 17% to around 9%."
pubDate: 2026-12-21
tags: ["llm-cost", "infrastructure"]
image: "/blog/delete-the-instance-not-the-disk/cover.jpg"
---

I’ve recently been experimenting with running various FOSS models on rented GPUs. I would expect to use the GPU for perhaps 10 minutes, and pay for at least 12.

So each time I wanted to try something, I’d spin up an instance, perform whatever tasks and tests I needed to, and delete the instance. No point paying for idle time on an expensive GPU.

Next day, I’d spin up another instance, install vLLM, download whichever model I required, wait for it to load into memory... all on the meter. So perhaps 2 minutes of overhead on 10 minutes of useful work, or around 17% of the cost.

So I now delete the instance only.

![A 10-minute GPU test costs 12 minutes. Before: start GPU pod, pip install vllm, hf download my-model and vllm serve (2 min), python test.py (10 min), delete pod and the disk is gone too: 17% setup. After: start GPU pod, vllm serve /workspace/my-model from a network volume holding the model and tools (~1 min), python test.py (10 min), delete pod and the volume stays: ~9% setup. Delete the pod. Keep the volume.](/blog/delete-the-instance-not-the-disk/gpu-pod-volume.jpg)

## Two components, two costs

Of course there are 2 components to any such instance: the GPU and the associated disk. Currently an H100 can be rented from RunPod at $4.39 per hour. For a small model, the disk costs a fraction of that per month, but contains all the software and data I’ve just installed and downloaded.

Obviously there’s a strong incentive to terminate one of these when finished with it. Not so much the other.

## Leaving the disk

Most, if not all, suppliers allow you to associate a network-mounted disk with your instance, which will continue to exist after the instance is terminated. When setting up an initial instance I associate such a disk, and install as much as possible onto it:

```bash
python -m venv /workspace/venv
. /workspace/venv/bin/activate
pip install vllm
hf download <model> --local-dir /workspace/my-model
```

At the end of the task(s) I terminate the instance, leaving the disk. Next time I require an instance I associate this disk with it, and:

```bash
. /workspace/venv/bin/activate
vllm serve /workspace/my-model
```

No installation or downloads required. There will of course still be the time to read the model into memory from disk, perhaps a minute for an 8B parameter model. So around 9% overhead instead of 17%.

These times are all very approximate, and depend on many factors including model size and the amount of software to install.

## For what duration of task?

As you would expect, this is most significant if the tasks to be performed are relatively short. 2 minutes of overhead on 8 hours is negligible:

| Duration of task | Overhead as % of total cost |
|---|---|
| 10 minutes | 17% |
| 30 minutes | 6% |
| 1 hour | 3% |
| 8 hours | 0.4% |

I find I spend considerable time performing fairly short tasks prior to running any lengthy job, for example ensuring all code runs correctly, experimenting with batch sizes, and assessing the suitability of particular models. So this is where the overhead is greatest, and also likely to be repeated.

## Cost of retaining the disk

RunPod currently charges $0.09 per GB per month for a standard disk, i.e. around $1.44 a month for a 16 GB model. So if using one H100 it would pay for itself in about 20 minutes saved per month.

There are some situations where I wouldn’t bother:

- If the model can be downloaded very quickly. In one RunPod-sponsored test of a 7B parameter model, it was faster to re-download than to load from network disk. There may still be a benefit in avoiding other installations, but it’s worthwhile measuring both.
- If the model is very large and infrequently required. 700 GB would cost around $63 a month to store. Re-downloading would likely be cheaper if required only once a month.
- If I wished to use different locations. The network disk is local to one particular data center, so I would need to ensure an appropriate instance was available there.

## At scale

For an individual user it may not be very significant. But for a business employing, say, 10 people all spinning up several instances per day and downloading a similar set of models, it could be considerable: downloading each model once, rather than many hundreds of downloads a month.

Or if providing an inference service to end users. If starting up the relevant model takes too long, one would be reluctant to shut it down overnight, and the GPU sits idle. A shorter start-up time would allow it to be shut down. I discussed this further in [Rent GPUs or pay per token](/blog/rent-gpus-or-pay-per-token).

So it pays to know what you’re paying for, and whether you want to continue paying for it all!

Delete the instance, not the disk.
