---
title: "Improve Observability Using Stackdriver Metrics Programmatically"
description: "Building observability for data pipelines on GCP: reading Pub/Sub and other Stackdriver metrics programmatically to track completeness and consistency."
pubDate: 2022-04-19
tags: ["observability", "gcp"]
image: "/blog/stackdriver-metrics.png"
canonicalUrl: "https://nancy-chauhan.medium.com/improve-observability-using-stackdriver-metrics-programmatically-a29bfd7051e0"
---

*Originally published on [Medium](https://nancy-chauhan.medium.com/improve-observability-using-stackdriver-metrics-programmatically-a29bfd7051e0).*

A few months back, I worked on building an [observability](https://www.dynatrace.com/news/blog/what-is-observability-2/) solution for data pipelines 🛠. Observability of data pipelines helps determine completeness, accuracy, efficiency and consistency for any data uploaded through either batch or streaming sources.

There was the use case where I had to get the count of messages published in a pub/sub topic for streaming sources. I was exploring various ways to achieve this, and one of the quickest ways I found was using Stackdriver. 🚀

![](/blog/stackdriver-metrics-observability/1--7b7nxcvnMBa-dnkwDiErA.png)

## What is Stackdriver?

Google Stackdriver is a suite of tools that facilitates monitoring, analyzing and debugging your cloud-powered applications. It provides visibility into your applications’ performance, availability, and health and infrastructure.

Stackdriver provides tools for collecting logs, metrics, and alerts and provides visibility into the cloud environment with charts, a dashboard, [service-level objective](https://www.techtarget.com/searchitchannel/definition/service-level-objective) monitoring and uptime checks. It is integrated with other Google cloud products. Logs and metrics from Pub/Sub, Compute, GKE, etc., are available on Stackdriver.

## What is Google cloud monitoring API?

You can consume Stackdriver metrics programmatically with Google Cloud Monitoring API using its [REST & gRPC](https://cloud.google.com/monitoring/api/v3) interface. Google also provide [client libraries](https://cloud.google.com/monitoring/docs/reference/libraries#installing_the_client_library) for different languages to easily integrate with the API.

### How to use this API?

We can use metric names and labels to query for time series or we can use Metric Query Language ([MQL](https://cloud.google.com/monitoring/api/v3#mql)) for advance querying in our code. Let’s discuss some terminologies before getting deep dive into our demo.

**Metrics:** Collection of measurements that determines the performance of your application and system services. There are [1500 metrics](https://cloud.google.com/monitoring/api/metrics_gcp) that Stackdriver provides.

**Resource:** It is a monitored component for which Stackdriver collector collects metrics. Example of a resource: Pub/Sub topic, a Compute instance.

**Timeseries**: Metrics and resource tags describe a timeseries. It contains measurements of the resource for time intervals.

Using operators and [aggregations](https://cloud.google.com/monitoring/api/v3/aggregation) we can transform the raw timeseries data into a form suitable for our use case. For example, we might be interested in calculating the average CPU usage of Compute instances over a period of the day.

## Let’s build it 🔨

We are going to develop a Java application that reads a number of messages in a Pub/Sub topic. The illustration below describes what we are trying to achieve.

![](/blog/stackdriver-metrics-observability/1-k3Re5DX9-yhCxVMIoo_Q4w.png)

*Get metrics!*

I have built the project and pushed the code on Github. Let’s understand how it works!

[GitHub - Nancy-Chauhan/stackdriver-example](https://github.com/Nancy-Chauhan/stackdriver-example)

![](/blog/stackdriver-metrics-observability/1-beAQ9BrHsxSvhvII8G-LoQ.png)

Here we are querying the published messages to multiple Pub/Sub topics that match a regex aggregated over the period of a day. It gives us a list of timeseries that matches the query. Using the value from the timeseries we can perform some interesting actions!

![](/blog/stackdriver-metrics-observability/1-w2O-7paryFiuFFlI5rBEpg.png)

This will print the message count for each topic that matches the query.

### Here is the output 💻:

![](/blog/stackdriver-metrics-observability/1-XIIxXlsEqJPYRkSwRbrOFg.png)

## What can we do with it?

Once you have the raw values we can use them to :

- Building Kubernetes operator that auto-scales pods based on publish rate of messages.
- Autoscaling VMs based on publish rate of messages.
- Consuming metrics directly to show in a reporting dashboard to your clients, laying the foundation for more transparency/observability for your clients. ✨
- Building custom alerting tooling.
