---
title: "Should you rent GPUs, or continue to pay per-token?"
description: "Break-even utilization figures for renting GPUs range from about 35% to over 70%. Your traffic shape decides how much idle time exists, and your pricing model decides who pays for it."
pubDate: 2026-12-20
tags: ["llm-cost", "infrastructure"]
image: "/blog/rent-gpus-or-pay-per-token.png"
canonicalUrl: "https://x.com/_nancychauhan/status/2134819546280423607"
---

*Originally published on [X](https://x.com/_nancychauhan/status/2134819546280423607).*

## A question most teams will want to answer

At some point most, if not all, teams running one or more LLMs will want to know whether they should continue paying on a per-token basis, or rent sufficient GPUs to meet their requirements. There are numerous articles and vendor publications attempting to give an answer, typically in terms of a minimum % utilization required over 24 hours for renting GPUs to be more economic, the break-even utilization. One publication suggests about 47% (about 11 hours) for an H200 from [DigitalOcean](https://digitalocean.com/community/tutorials/spiky-inference-traffic-dedicated-gpu). Other publications suggest figures ranging from [about 35%](https://www.gmicloud.ai/en/blog/serverless-inference-bill-move-to-dedicated-gpus) to over 70%.

These will all vary with the cost of GPUs, type and number of GPUs, and pattern and volume of requests. The first two factors can readily be determined. The last is usually ignored, although it will have a major impact on the answer, and is the subject of most of this article. In essence, the amount of time when no requests are being processed, and hence who bears the cost, will depend on the pattern of requests and method of charging. In short: **your traffic shape decides how much idle time exists, and your pricing model decides who pays for it.**

## What is being charged for under each method?

There is an obvious difference between the two methods of charging, namely:

- **per token:** you will be charged broadly in proportion to average request rate;
- **renting GPUs:** you will be charged for sufficient capacity to meet maximum request rate, 24 hours a day.

![](/blog/rent-gpus-or-pay-per-token/HaBmthTaEAA1TjH.jpg)

Each vertical bar represents a point in time during the day, and each cell a GPU required at that time. A maximum of 7 GPUs would be required at noon, so presumably 8 would be rented and charged for 24 hours a day. Only 18 cells show a GPU being used, ie 72% of time charged for would be idle. This ‘[idle tax](https://www.digitalocean.com/community/tutorials/four-hidden-gpu-charges)’ means that, at equivalent rates of charge per GPU-hour, it would be about 3.6 times more expensive to rent GPUs to process an equivalent number of tokens.

It would appear that significant periods of idle time are common. 69% of companies operating their own GPUs reported less than 50% utilization ([VentureBeat, July 2026](https://venturebeat.com/vb-pulse-ai-infrastructure-and-compute-report-july-2026)), and overall average utilization was about 5% ([Cast AI](https://cast.ai/reports/kubernetes-optimization-report/), over many 10s of 1000s of K8s clusters).

## Why the simple formula can be misleading

So what % utilization do you need to make renting economic? A number of publications give variations on the following:

```text
Min. utilization = (GPU cost per hour / tokens per GPU-hour) / (API cost per token)
```

There is nothing wrong with this formula, provided an appropriate figure is used for % utilization. But this will be dictated by the pattern and volume of requests. Two companies processing identical numbers of tokens per day may well reach quite different conclusions. If requests arrive fairly uniformly throughout the day, rented GPUs would be well utilized, and hence relatively cheap. If there is a pronounced peak period each day, GPUs would need to be rented to meet this peak, and would be idle much of the rest of the time.

The duration of the peak period(s) as well as height will be relevant. For example, [DigitalOcean point out](https://digitalocean.com/community/tutorials/spiky-inference-traffic-dedicated-gpu) that if only 1 GPU is required, and it takes 8 hours to process all requests, it would be cheaper to pay per token. However if the GPU were only rented for the 8 hours required, then renting would be cheaper.

Most on-line ‘calculators’ appear to allow the user to input any desired % utilization, or assume 100%, and so can indicate a factor of several times in favour of self-hosting (*[Beyond Per-Token Pricing](https://arxiv.org/abs/2606.11690)*, 2026). So we can see there may be considerable periods of idle time, depending on request pattern. Who bears the cost of this, and what can be done about it, is considered next.

## Four methods of charging, four degrees of exposure to idle time

All methods of charging for processing requests can be viewed as determining who bears the cost when no requests are being processed, ie:

| Method of charge | Who bears cost of idle time | Examples |
|---|---|---|
| Per token | The provider, folded into the token price | Any provider charging per token. [Parasail](https://www.parasail.io/blog/how-to-choose-the-right-inference-architecture) offer 'Elastic Endpoints' with priority access over other users' traffic, at 1.25 x normal rate |
| Per second | You, for any time a GPU continues running after last request received | [Modal](https://modal.com/docs/guide/scale), [RunPod Serverless](https://docs.runpod.io/serverless/endpoints/endpoint-configurations) |
| Per minute | You, for any time each 'replica' continues running | [Baseten](https://docs.baseten.co/deployment/autoscaling) (can reduce number of replicas to 0, but slowly), [Together AI](https://docs.together.ai/docs/dedicated-endpoints/scaling) (fixed number of dedicated replicas) |
| All other costs | You, plus the people who keep it running | Self-hosting, eg on K8s, using [Knative](https://knative.dev/docs/serving/autoscaling/scale-to-zero/) |

With the first method there is clearly no exposure to cost of idle time. The remaining three all involve renting one or more GPUs in some form, and vary as to the extent of exposure to idle time. Two providers may both claim you only pay for what you use, yet result in quite different charges to you, depending on various factors at certain times of day. There are three key times to consider.

## Three key times

Assuming some number of GPUs are rented, the following will all affect charges incurred:

- **scaling down:** how quickly, and to what extent, the number of GPUs is reduced following a reduction in request rate;
- **cold starts:** how quickly an additional GPU can be brought into service to process requests, and who bears the cost during this time;
- **bursts:** what happens if requests arrive faster than current number of GPUs can process.

None of these apply if paying per token, since the provider will incur any additional costs.

## Scaling down

It would seem desirable to reduce, and ideally eliminate, any charge for idle time by scaling down the number of GPUs as soon as possible after requests cease. However all providers appear to continue to charge for at least one ‘replica’ for some period after the last request, in case further requests arrive. There are broadly three options:

- scale down quickly, ie within a few seconds. There will then be little or no charge for idle time, but any subsequent requests will have to wait for a GPU to be made available;
- continue to charge for one or more replicas for a longer period, say several minutes. Most bursts of requests would then find at least one GPU available, but there would be a significant charge for idle time following each burst. For example, if there were 10 such bursts per day, each followed by 15 minutes idle time, this would total about 2.5 hours, or about 10% of 24 hours;
- scale down to 0 replicas (‘scale to zero’) when no requests are being received. There would then be no charge when no requests were being processed, but this would only be appropriate if a GPU could be made available fairly quickly to process any subsequent requests.

![](/blog/rent-gpus-or-pay-per-token/HaBmUoubIAA9iks.jpg)

[Baseten](https://docs.baseten.co/deployment/autoscaling) charge per minute, and by default continue to charge for 15 minutes after last request, then scale down by up to 50% of current number of replicas. [RunPod](https://docs.runpod.io/serverless/endpoints/endpoint-configurations) charge per second, and by default in their web interface scale down to 0 workers 5 seconds after last request. [Modal](https://modal.com/docs/guide/scale) also charge per second and by default scale down to 0 after a short period, which can be varied. [Together AI](https://docs.together.ai/docs/dedicated-endpoints/scaling) allow scaling down to a minimum number of replicas specified by the user, but not to 0, ie the Endpoint would be stopped and require manual intervention to restart. With self-hosting, [Knative](https://knative.dev/docs/serving/autoscaling/scale-to-zero/) will scale down to 0, but normal K8s autoscaling will not.

So all providers charge to some extent for idle time following cessation of requests. The shorter the time a GPU takes to become available to process requests, the sooner it can be scaled down, so start-up time is considered next.

## Cold starts

This is the time from deciding an additional GPU is required, to it being available to process the first request. It can be several minutes, and generally you will be charged for the GPU during this time. There are a number of stages involved in making a GPU available, each of which can be speeded up:

![](/blog/rent-gpus-or-pay-per-token/HaBmYTkaIAArGFM.jpg)

- obtaining and starting a suitable machine with appropriate GPU(s). Start with one or more machines and GPUs already running, and with the required image and weights loaded, ie ‘warm’. Then no time is lost obtaining and starting a machine;
- downloading the required image. Minimize size of image, and ensure it is pre-cached on the machine;
- downloading weights. These can be very large, and take several minutes to download. Download once to an SSD and attach this to each machine as required;
- copying weights into GPU memory. Normally the various files would all be read into memory and then copied across. Using a streaming loader to read many files concurrently and copy direct to GPU memory will be much faster. NVIDIA provide a free loader, [Run:ai Model Streamer](https://github.com/run-ai/runai-model-streamer), and quote loading an 8B parameter Llama model in under 4 seconds, compared with about 15 seconds normally. [Microsoft also report](https://devblogs.microsoft.com/azure-sdk/eliminate-llm-cold-starts-load-models-up-to-6x-faster-with-azure-blob-storage-and-runai-model-streamer/) significant benefits using a streaming loader;
- ‘warming up’ the various engines, ie compiling various kernels, capturing graphs etc. Restoring state from a previously warmed-up process will avoid this, and also copying weights into GPU memory. [NVIDIA quote](https://developer.nvidia.com/blog/start-and-restore-gpu-workloads-in-seconds-with-nvidia-snapshot) times to have additional replicas available ranging from about 4 to 43 seconds, ie 8 to 36 times faster than starting normally.

So in each case keep as much as practicable ‘warm’, ie readily available, and only the final, most expensive, stage ‘cold’. However there are limitations. The speed at which data can be read from disk will be important, and may be slow if, for example, the SSD is remote. A 140GB set of weights would take over 2 minutes to read at 1GB/sec. Also, if the SSD is remote, the machine with GPUs would need to be started in the same location.

RunPod place workers on machines already holding the required weights, and Modal can take a ‘[memory snapshot](https://modal.com/docs/guide/memory-snapshots)’ of a process and restore from this. Both quote substantial reductions in start-up time, Modal by a factor of about 10 [in one example](https://modal.com/docs/examples/sglang_snapshot). Together AI avoid the problem by not scaling down to 0 replicas. Baseten charge per minute during start-up of a replica, but with their long delay before scaling down, would expect to start up relatively infrequently.

So various methods can be employed to reduce start-up time, and hence allow GPUs to be scaled down more quickly. If start-up time cannot be reduced sufficiently, then it will be necessary to continue charging for one or more GPUs to avoid unacceptable delays processing requests.

## Bursts

The converse situation is where requests arrive faster than the current number of GPUs can process. Again there are broadly four options:

- allow requests to queue. There would be no additional charge, but users would experience increased response times. This may well be acceptable, for example, if all requests were to perform some background task;
- have one or more additional GPUs running. No requests would queue, but there would be a charge for these additional GPUs when not required, ie idle tax;
- start additional GPUs as required. There would only be a charge when additional GPUs were actually required, but some requests would experience increased response times while waiting for additional GPUs to become available, ie cold start problem;
- pass excess requests to a provider charging per token. There would be no delay starting additional GPUs, although response times may be increased, especially at times of high demand. For example, [Together AI quote](https://docs.together.ai/learn/choosing-a-deployment-option) up to 2-3 times normal time to return first token. Provided the required model was available on a per-token basis, and any rate limits were not exceeded, this would seem an attractive option. However many users will wish to use their own, possibly fine-tuned, models.

![](/blog/rent-gpus-or-pay-per-token/HaBma-TaYAAVx3J.jpg)

In all cases it would seem prudent to set an upper limit on the number of additional GPUs that could be started. [Modal](https://modal.com/docs/guide/scale) start and keep running a number of ‘buffer’ containers. [Baseten](https://docs.baseten.co/deployment/autoscaling) and [Together AI](https://together.ai/blog/autoscaling-endpoints-for-llm-inference) will start additional replicas up to a maximum specified by the user (requests may queue with Baseten). [RunPod](https://docs.runpod.io/serverless/endpoints/endpoint-configurations) start additional workers if requests queue for more than 4 seconds, and [limit total spend](https://docs.runpod.io/accounts-billing/billing) to $80 per hour. With self-hosting, [Knative](https://knative.dev/docs/serving/autoscaling/kpa-specific/) has a ‘panic mode’ to increase rate of scaling when demand greatly exceeds capacity.

It would seem many users would wish to pass at least some requests to a provider charging per token, ie use a combination of dedicated and ‘serverless’ GPUs. [GMI Cloud](https://www.gmicloud.ai/en/blog/serverless-inference-vs-dedicated-gpu) suggest this approach, using dedicated GPUs where utilization would be high, and serverless otherwise.

So there are various options to avoid having to rent sufficient GPUs to meet maximum request rate, and hence incurring a significant charge for idle time.

## Base plus burst

From the foregoing it can be seen that there are various controls available to minimize charges:

- scale down quickly, or not at all, after requests cease;
- set a maximum number of additional GPUs to start if requests exceed current capacity;
- have a minimum number of GPUs running at all times.

All the providers considered offer these facilities in some form or another. It therefore seems logical to have a ‘base’ number of GPUs running continuously to meet minimum expected request rate, and pass all other requests to a provider charging per token. As these GPUs would run continuously, it may be possible to reserve them at a reduced rate.

A reasonable starting point would be the number required to meet expected requests at the quietest time of day, since these would be fully utilized. Additional GPUs could then be added if they would be sufficiently well utilized, ie more than the appropriate break-even %. All other requests would be passed to the provider charging per token. This would ensure no more was spent on renting GPUs than paying per token for all requests, and possibly significantly less, depending on pattern of requests, and assuming appropriate benchmarks had been performed to determine number of tokens per second per GPU, and all other costs taken into account.

- if requests were fairly uniform throughout the day, a large ‘base’ would be appropriate;
- if requests were mainly confined to normal business hours, a smaller ‘base’ would suffice, with most requests passed to the provider charging per token;
- if requests were ‘spiky’, ie long periods at or near minimum rate, with relatively short periods at higher rates, it would be relatively cheap to pass the excess to the provider charging per token.

It would always be possible to have a base of 0, so this approach should not result in higher charges than paying per token for all requests.

## Conclusions

It has long been recognized that an efficient mix of generation plant to meet varying electrical loads consists of ‘baseload’ plant, running continuously, plus ‘peaker’ plant, started up as required to meet peak loads. Similarly it would seem inappropriate to process all requests either on rented GPUs or paying per token. Some suggestions as to how to determine an appropriate mix:

- examine logs of requests over, say, a week, and determine minimum and maximum rates, and duration of periods of higher rate. As paying per token will broadly reflect average rate, and renting GPUs maximum rate, the difference between these will be indicative of potential savings;
- determine number of GPUs required to meet minimum rate, and add further GPUs if they would be sufficiently well utilized;
- pass all other requests to a provider charging per token;
- select an appropriate delay before scaling down, bearing in mind the various methods available to reduce cold start time;
- benchmark to determine actual rate of processing tokens per GPU, for the particular model(s) and response time requirement;
- ensure all other costs, including personnel to monitor and maintain the system, are included. These can be substantial, and one estimate is that total costs may be 3-5 times those of renting GPUs alone ([Azumo](https://azumo.com/artificial-intelligence/ai-insights/self-hosting-llms-cost));
- if currently processing requests on rented GPUs, monitor costs, including idle time, for example using [vllm-cost-meter](https://www.geico.com/techblog/when-cheaper-llm-hosting-gets-expensive/) and [OpenCost with llm-d](https://www.cncf.io/blog/2026/08/05/opencost-1-121-0-first-of-a-kind-kubernetes-inference-cost-tracking/).

The object is not necessarily to determine the cheapest method of processing requests, but to establish an appropriate ‘base’ number of GPUs.
