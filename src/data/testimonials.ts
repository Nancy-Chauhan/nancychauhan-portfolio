// All testimonials, shared by the homepage section and /wall-of-love.
// `highlight` must be copied word for word from the person's quote.

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  img?: string;
}

export const testimonials: Testimonial[] = [
  {
    quote: "Nancy is great. Her technical chops are great, and she excels at communication. She rolls with the punches in a fast-changing startup and works incredibly hard. She's particularly good at in-person events where her ability to adapt quickly makes her able to carry on a productive conversation no matter what angle someone brings to the interaction.",
    name: "Laurie Voss",
    title: "Head of DevRel at Kaggle, part of Google DeepMind · Co-founder of npm",
    img: "/logos/laurie.jpeg",
  },
  {
    quote: "Nancy is an incredible dev advocate with deep technical skills. She is versatile and able to adjust to changing priorities, and does so with thoughtfulness and minimal supervision. For example, she was tasked with running a webinar program, and was able to bring together all the stakeholders across the company, work with marketing on building and running the series, then connected with internal and external people to present content. This work had a noticeable uptick in YouTube views for the team, and built the foundations for a program that is slowly growing. She is highly skilled in AI engineering and evals, working on hard problems and building in depth content around it. She is also very good at working with customers, as demonstrated by her ability to be dropped into a conference and give high quality customer demos of newly released features despite only having seen them the day before. Nancy is an asset to any dev rel team, and someone I'm very happy to work with.",
    name: "Jim Bennett",
    title: "Principal DevX Engineer at Arize AI · Microsoft MVP",
    img: "/logos/jim.jpeg",
  },
  {
    quote: "Nancy makes an immediate impact through her positive attitude, strong work ethic, and ability to quickly grasp complex domains. She excels at turning challenging topics into clear, actionable insights. Any team would be fortunate to have her.",
    name: "Dan Mattox",
    title: "Director of Engineering, Qualcomm",
    img: "/logos/dan.jpeg",
  },
  {
    quote: "She worked in the relatively new DevRel team at Gitpod, where she delivered some incredible projects including the launch of our community-curated templates (gitpod-samples), wrote a number of high-quality technical blog posts, and built meaningful relationships with our partners. I've known Nancy to be reliable with high attention to detail in everything she creates, she's a real team player and is a joy to collaborate with. She has so much potential to be even better, and I'm excited to continue to watch her career grow! 🌱 Best of luck in the future, Nancy - I hope we can cross paths again.",
    name: "Pauline P. Narvas",
    title: "Developer Experience at OpenAI, prev Vercel",
    img: "/logos/pauline.jpeg",
  },
  {
    quote: "She is very skilled technically and a good communicator too, these strengths do not always come together :) The technical articles she worked on were really well written and always valuable content. I really appreciated her approach and execution.",
    name: "Julia Leyton",
    title: "CSM Automation Architect, IBM",
    img: "/logos/julia.jpeg",
  },
  {
    quote: "Nancy is an enthusiastic person. She conducted and participated in lot of meetups and online conferences. She has a great knowledge blog which covers some hard technology problems she solved at grofers.",
    name: "Devika Razdan",
    title: "Design Product Tech @ LXME",
    img: "/logos/devika.jpeg",
  },
  {
    quote: "What I really liked about her is her all-around skill. She never backs down from any challenge and has experience in DevOps and Backend - a Jack of all trades. She impressed everyone with her sheer dedication to work.",
    name: "Avinash Jain",
    title: "Security @ Quince | Ex-Microsoft",
    img: "/logos/avinash.jpeg",
  },
  {
    quote: "Nancy has great enthusiasm in everything she does. She supercharged the content initiatives at Gitpod and empowered others. She is highly creative, technical, collaborative, humble and knows her craft. She's also into open-source, so that's a plus :)",
    name: "Aminur Rahman",
    title: "Community Engineer, Gitpod",
    img: "/logos/aminur.jpeg",
  },
  {
    quote: "Nancy proved she had the technical skills to pull off a project requiring skills from digital design to software development to DevOps. She was also excellent in communicating and documenting her progress. A combination of skills hard to find even among people with much longer experience.",
    name: "Olof Kindgren",
    title: "Engineer and Actor at Qamcom",
    img: "/logos/olof.jpeg",
  },
  {
    quote: "Nancy was working on CI pipelines for the OpenRISC project during her GSoC. The project was a success - all major goals achieved within the timeframe, and code quality was compliant with standards. It was adopted by several open hardware projects including OpenRISC.",
    name: "Oleg Nenashev",
    title: "FOSS Maintainer, CNCF/CDF Ambassador, PhD",
    img: "/logos/oleg.png",
  },
  {
    quote: "Nancy is highly proactive in learning whatever comes in her way, honest with herself and whom she works with, and has a really good work ethic. She worked with the continuous delivery team at Grofers, starting as an intern and then becoming a full-time member of the team obviously because the team loved her work. She worked on complex projects ranging from building Jenkins shared libraries to setting up Tekton as a common CI/CD platform. With a small team, to work on those projects, she took all the difficulties that came her way as learning opportunities, be it technical or of collaborative nature and she came out stronger every time. She was very open to feedback and also gave feedback which helped not just herself improve but also the people who worked with her. I'd recommend Nancy as a software engineer for any team that promotes learning and open culture.",
    name: "Ashish Dubey",
    title: "Engineering Lead",
    img: "/logos/ashish.jpeg",
  },
  {
    quote: "I had the pleasure of working directly with Nancy on the same team. Nancy's standout quality is her remarkable ability to rapidly grasp complex new domains. Particularly evident in her quick mastery of our GPU platform products she worked in Exostellar. She didn't just learn, she approached it with impressive creativity to find efficient paths to understanding. Beyond her technical aptitude, Nancy brings significant influence from the CNCF community. This perspective and her network are invaluable assets for any product operating in the cloud-native space. Any organization would be incredibly fortunate to have Nancy on their team. She delivers tangible benefits and elevates the work around her.",
    name: "Zain Malik",
    title: "Senior Staff Engineer, Qualcomm",
    img: "/logos/zain.jpeg",
  },
  {
    quote: "She was a standout from day one. Sharp, full of proactive energy, and brought a ton of momentum to every project. Nancy is incredibly well connected in the Kubernetes space and brings both technical insight and strong communication skills to the table.",
    name: "Nick Cox",
    title: "VP of Products, Exostellar",
    img: "/logos/nick.jpeg",
  },
  {
    quote: "Her contributions, especially through engaging videos and well-organized meetups, significantly elevated our outreach and community engagement. Nancy's collaborative spirit, openness to feedback, and friendly demeanor make her a joy to work with.",
    name: "Anca Ghenade",
    title: "Customer Education Engineer @ Postman | AWS Community Builder",
    img: "/logos/anca.jpeg",
  },
  {
    quote: "Nancy joined the Developer Relations & Design Team at LocalStack at an early stage and quickly ramped up efforts in developer education, developer experience, documentation, partnerships, and more. She was instrumental in launching LocalStack Academy, taking it from a rough idea to production while producing high-quality content that served our customers and users better. We also worked together to organize various in-person and virtual meetups, with over 1,000 RSVPs, built relationships with technical partners through case studies and videos, and supported the wider open-source community in collaboration with Engineering and GTM. From my perspective, Nancy has been someone I can always count on. Her attention to detail is remarkable, and she brings a great degree of creativity and passion to the table. Throughout this experience, Nancy has been authentic, empathetic, open to feedback, and has an infectious personality. It was a pleasure working with her, and I'm sure Nancy's work will make a strong impact wherever she goes next!",
    name: "Harsh Mishra",
    title: "Engineer @ LocalStack",
    img: "/logos/harsh.jpeg",
  },
  {
    quote: "Nancy is really diligent and sincere. Her willingness to take initiatives and make sure all her teammates work harmoniously is commendable. She will be an asset to every company or organization she works for.",
    name: "Manaswini Das",
    title: "Software Engineer at Red Hat",
    img: "/logos/manaswini.jpeg",
  },
  {
    quote: "She consistently gave 100 percent effort and played a significant role in ensuring we completed many projects with perfection & keen details. She had a knack for keeping everyone calm and productive during intense crunch periods. Any team would be lucky to have Nancy.",
    name: "Siddhant Khare",
    title: "Engineer @ Okta",
    img: "/logos/siddhant.jpeg",
  },
  {
    quote: "Her passion was evident in the conduct of her coding workshop for young girls in our Udayan Shalini Fellowship Programme. Clear headed, confident and articulate, she was able to inspire them to pursue a career in Coding.",
    name: "Kiran Modi",
    title: "Founder, Udayan Care, an NGO",
    img: "/logos/kiran.jpeg",
  },
];

// Featured above the carousel. `highlight` must be copied word for word from the quote.
export const featured = [
  {
    name: "Laurie Voss",
    context: "Worked together at Arize AI, now part of Dynatrace",
    highlight: "Nancy is great. Her technical chops are great, and she excels at communication. She rolls with the punches in a fast-changing startup and works incredibly hard.",
  },
  {
    name: "Pauline P. Narvas",
    context: "Worked together at Gitpod, now part of OpenAI",
    highlight: "I've known Nancy to be reliable with high attention to detail in everything she creates",
  },
  {
    name: "Zain Malik",
    context: "Worked together at Exostellar, now part of Qualcomm",
    highlight: "Nancy's standout quality is her remarkable ability to rapidly grasp complex new domains. Particularly evident in her quick mastery of our GPU platform products she worked in Exostellar.",
  },
  {
    name: "Ashish Dubey",
    context: "Worked together at Blinkit",
    highlight: "She worked on complex projects ranging from building Jenkins shared libraries to setting up Tekton as a common CI/CD platform.",
  },
].map((f) => ({ ...f, ...testimonials.find((t) => t.name === f.name)! }));

export const featuredNames = new Set(featured.map((f) => f.name));

// Themed groups for /wall-of-love (featured people are listed above these).
export const themes = [
  {
    title: "Engineering & technical depth",
    blurb: "From DevOps and backend work to GPU platforms and open hardware.",
    names: ["Dan Mattox", "Julia Leyton", "Avinash Jain", "Olof Kindgren", "Oleg Nenashev", "Nick Cox", "Devika Razdan"],
  },
  {
    title: "Developer relations & education",
    blurb: "Content, programs and launches built for developers.",
    names: ["Jim Bennett", "Aminur Rahman", "Anca Ghenade", "Harsh Mishra"],
  },
  {
    title: "Teamwork & giving back",
    blurb: "On teams, in crunch time, and in the classroom.",
    names: ["Manaswini Das", "Siddhant Khare", "Kiran Modi"],
  },
].map((theme) => ({ ...theme, people: theme.names.map((n) => testimonials.find((t) => t.name === n)!) }));
