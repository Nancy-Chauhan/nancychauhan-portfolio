---
title: "Insights from the Cloud Native Sustainability India Mini-Conference"
description: "A recap of the first in-person Cloud Native Sustainability mini-conference in India: energy measurement tools, green computing strategies and cloud cost savings."
pubDate: 2023-10-17
tags: ["sustainability", "cloud-native"]
image: "/blog/cloud-native-sustainability-india.jpg"
canonicalUrl: "https://www.linkedin.com/pulse/insights-from-cloud-native-sustainability-india-nancy-chauhan-jw4fc"
---

*Originally published on [LinkedIn](https://www.linkedin.com/pulse/insights-from-cloud-native-sustainability-india-nancy-chauhan-jw4fc).*

Last Saturday, we hosted the first in-person 'Cloud Native Sustainability' mini-conference in India at the VMware office 🌎♻️🌱 This event had been in the [planning](https://www.linkedin.com/posts/nancy-chauhan_we-are-doing-the-first-cncf-cloud-native-activity-7096841804565680128-CL-R) since August, and with the generous support and involvement of [Humble](https://www.linkedin.com/in/humblec/) and [Prakash](https://www.linkedin.com/in/prakash-mishra/), our co-organizers, as well as the entire CNCF TAG ENV team ([Leonard Pahlke](https://www.linkedin.com/in/leonardpahlke/), [Kristina](https://www.linkedin.com/in/krisde/)) - we were able to gather and engage in discussions about cloud-native sustainability.

This event was part of 'Cloud Native Sustainability Week.' [The CNCF Global Week of Cloud Native Sustainability](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Ftag-env-sustainability.cncf.io%2Fcloud-native-sustainability-week%2F&urlhash=rWKH) is an initiative organized by the CNCF TAG Environmental Sustainability and the broader Cloud Native Computing Foundation (CNCF) community. Its aim is to address the emerging topic of environmental sustainability in the cloud-native industry and open-source space.

This collaborative effort brought together people from across the globe. In total, during the month of October, there were 21 local meetups worldwide, virtual mini-conferences, live streams, and blogs. It's truly remarkable how individuals from various corners of the world came together to engage in meaningful discussions about cloud-native sustainability. You can read more about it at the [tag-env-sustainability](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Ftag-env-sustainability.cncf.io%2F&urlhash=WFKb) website.

## What is cloud-native sustainability, and why should we care about it?

Presently, data centers, i.e., every compute resource accessible, are responsible for consuming 2% of the world's energy. This percentage is predicted to conservatively increase by 1-2% in the coming years and possibly surge to 12% by 2040 [\[1\]](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fwww.cncf.io%2Fblog%2F2022%2F05%2F31%2Fcncf-wg-environmental-sustainability%2F&urlhash=Nwp7). It is imperative that we immediately begin looking for ways to reduce the environmental impact of these data centers. This is a pressing issue because the IT sector has a substantial environmental footprint due to its extensive use.

As engineers, it is crucial for us to consider sustainability when making pivotal decisions while developing software. This involves examining the number of workloads we utilize, the choice of infrastructure for deployment, and the efficiency of the code we write, particularly its impact on CPU usage, the optimization of virtual machines (VMs) and containers.

Therefore, it is essential that we engage in more discussions on this critical subject. As a community, we have the potential to contribute to every project, encouraging them to adopt sustainability in their development processes.

## Key Takeaways from the Cloud Native Sustainability Mini-Conference

We had a wonderful lineup of talks featuring amazing speakers passionate about the field of cloud-native sustainability. We kicked off the event with a brief introduction and welcome by [Sudheesh C Sudhakaran](https://www.linkedin.com/in/sudheeshcs/), Senior Director Of Engineering - Tanzu Kubernetes Platform.

![](/blog/cloud-native-sustainability-india/1697530897150.jpg)

He later shared insights into VMware's initiatives in this domain. You can also watch the video on [VMware: Built to Drive Sustainability](https://www.youtube.com/watch?v=QWiCF4EhM68)

### Introduction to CNCF & Environmental Sustainability Initiatives - Nancy Chauhan

![](/blog/cloud-native-sustainability-india/1697532316946.jpg)

I kicked off the event by discussing environmental sustainability initiatives. During my presentation, I highlighted the first step to reduce energy usage and how individuals can contribute to the CNCF TAG ENV.

One of the initial steps an engineer can take is ensuring they have the necessary tools to measure energy consumption in their solutions. I specifically talked about Kepler, a Kubernetes-based Efficient Power Level Exporter. Kepler provides a means to estimate power consumption at various levels, including processes, containers, and Kubernetes pods. For more details, you can explore this topic in the blog post titled "[Exploring Kepler’s Potentials: Unveiling Cloud Application Power Consumption](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fwww.cncf.io%2Fblog%2F2023%2F10%2F11%2Fexploring-keplers-potentials-unveiling-cloud-application-power-consumption%2F%23%3A~%3Atext%3DOnce%2520all%2520the%2520data%2520that%2Cprocess%2520and%2520system%2520resource%2520utilization.&urlhash=MC7o)."

I also delved into the CNCF TAG Environmental Sustainability (TAG ENV), which was established as a technical advisory group to address sustainability challenges, with a specific focus on the cloud-native domain. To become part of this initiative, you can:

1.  Join the [CNCF Slack channel](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fcommunityinviter.com%2Fapps%2Fcloud-native%2Fcncf&urlhash=ExhQ) \#tag-env-sustainability and attend TAG ENV meetings.
2.  Browse open issues and look for relevant labels.
3.  Ask where you can offer support (similar to how I started)
4.  Read open-source guides and articles.- Visit [contribute.cncf.io/contributors](https://www.linkedin.com/redir/redirect?url=http%3A%2F%2Fcontribute.cncf.io%2Fcontributors&urlhash=D2Xm) and cncf [- CONTRIBUTING.md](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fgithub.com%2Fcncf%2Ftag-env-sustainability%2Fblob%2Fmain%2FCONTRIBUTING.md&urlhash=Kqxs) for more information on contributing.

### Green Tech: Beyond the renewable energy integration - Sancheeta Kaushal

![](/blog/cloud-native-sustainability-india/1697530862858.jpg)

Next, we had [Sancheeta](https://www.linkedin.com/in/sancheeta-kaushal-84344375/)'s talk. Sancheeta has been actively building a community, ClimateTechCollective, with a focus on developing hands-on skills in technology. This community comprises individuals with backgrounds in engineering, data, and design. You can find more about it on her [LinkedIn post](https://www.linkedin.com/posts/sancheeta-kaushal-84344375_tally-forms-activity-7101822763367088128-ejgB). She has a keen interest in this topic and regularly writes articles on sustainability in her newsletter. You can read her articles on her [Substack page](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fsubstack.com%2F%40kulh&urlhash=wiFS).

In her talk, she began by posing the question, 'Why should I care about sustainability?' This made the audience pause and ponder. She then shifted the focus to solutions, discussing how engineers can contribute to reducing carbon footprints. Sancheeta shared various solutions, including:

- Energy monitoring and reporting
- Power-down strategies
- Energy-aware hardware
- Green data centers
- Energy-efficient algorithms

### Sustainable Computing from Code to Containers - the new KRA for developers and SREs  - Vinay Rajagopal

![](/blog/cloud-native-sustainability-india/1697532524390.jpg)

Next, we had a talk by [Vinay G. Rajagopa](https://www.linkedin.com/in/vinayrajagopal/)l, Principal Technologist Partner Ecosystem - at Red Hat.

He shared his leadership vision and informed us that sustainability is among the top five priorities for CEOs. He emphasized the importance of organizations having solutions to track the impact of their decisions, including the need for real-time power and emissions monitoring capabilities.

Vinay discussed three stages in the sustainability journey:

1.  Hybrid-cloud infrastructure measurements
2.  Sustainable software engineering practices
3.  Application optimization by design

In the context of sustainable computing, he mentioned [Kepler,](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fgithub.com%2Fsustainable-computing-io%2Fkepler&urlhash=u7V-) [Quarkus](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fgithub.com%2Fquarkusio%2Fquarkus&urlhash=ciG6), and [Kruize](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fgithub.com%2Fkruize%2Fkruize&urlhash=EmP4), which can assist in monitoring, taking actions, optimizing costs, improving application performance, and reducing carbon footprint.

### Strategies for Thriving in the Cloud: Sustainability and Scalability in a Changing Macroeconomic Environment - Sandeep Raghuwanshi 

![](/blog/cloud-native-sustainability-india/1697530727127.jpg)

We had a final talk that focused on cloud-native sustainability, given by [Sandeep](https://www.linkedin.com/in/sandeepraghuwanshi/), who is a DevOps Lead at Razorpay. In his presentation, he highlighted the sustainable steps his team took, which ultimately led to a reduction in costs. Sandeep discussed various measures they implemented to achieve this, and it was fascinating to see the case study of how these actions translated into cost savings.

He mentioned how their team optimized AWS and Kubernetes usage by taking steps such as Night stage shutdown and enabling auto-scaling based on requirements. They also evaluated existing bin-packing algorithm tools, like Cast AI, to ensure optimal resource utilization. Additionally, they utilized Karpenter to reduce compute costs.

Sandeep discussed various strategies, and you can find a more detailed explanation in his presentation slides, available on the [Cloud Native Community Speaker Deck](https://www.linkedin.com/redir/redirect?url=https%3A%2F%2Fspeakerdeck.com%2Fcnic&urlhash=qL6d)

------------------------------------------------------------------------

![](/blog/cloud-native-sustainability-india/1697553253376.jpg)

- Container Internals \| Building Your Own Docker by [Pratham K](https://www.linkedin.com/in/git-bruh/)
- Our Journey from 500 Backend Servers to 3500 Backend Servers by [Ajay](https://www.linkedin.com/in/xyphanajay/)
- Secure Your Kubernetes Cluster with eBPF  by [Bala Vignesh](https://www.linkedin.com/in/bala-vighnesh-04a860157/)

## Wrapping up

In conclusion, I'm very pleased with the success of the event. Our goal was to kickstart a conversation about cloud-native sustainability, and it seems we've achieved just that. Some attendees expressed their interest in taking the discussions back to their teams, which is amazing to hear. Many people gained valuable insights and now have a keen interest in getting involved in this subject, the CNCF TAG ENV team, and contributing more. They also look forward to more meetups focused on this crucial topic.

------------------------------------------------------------------------

I appreciate everyone who attended the conference, even though there was a cricket match on the same day.

A big thanks goes out to [Kiran Mova](https://www.linkedin.com/in/kiranmova/), Humble, and the entire VMware team for their support and assistance with logistics during the event despite many challenges. This has been really crucial in making the event a success. We are extremely grateful to VMWare for hosting our event in a very beautiful venue which got two prestigious awards on sustainability, and a shout-out to [Abhishek Mohanty](https://www.linkedin.com/in/abhishek-mohanty-8938a5144/) for creating our event poster, [Nikhita](https://www.linkedin.com/in/nikinath/), [Nabarun](https://www.linkedin.com/in/palnabarun/), [Rajas,](https://www.linkedin.com/in/rajaskakodkar/) and [Madhav](https://www.linkedin.com/in/madhav-jivrajani/) for their help from the very beginning in brainstorming ideas. Your contributions have been incredibly valuable!

\
