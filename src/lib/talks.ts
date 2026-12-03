import talksData from "../data/talks/talks.json";

export type Talk = {
  title: string;
  event: string;
  year: number;
  date?: string;
  type: string;
  video?: string;
  coSpeaker?: string;
  homeOrder?: number;
  unavailable?: boolean;
  noEmbed?: boolean;
  highlight?: { label: string; photo: string; post?: string };
};

export const talks = talksData as Talk[];

export const youTubeId = (url: string) => url.match(/(?:v=|\/)([\w-]{11})/)?.[1] ?? null;

const isWebinar = (talk: Talk) => talk.type === "Webinar" || talk.type === "Explainer";
const newestFirst = (a: Talk, b: Talk) => b.year - a.year || (b.date ?? "").localeCompare(a.date ?? "");

export const stageTalks = talks.filter((t) => t.video && !isWebinar(t)).sort(newestFirst);
export const webinars = talks.filter((t) => t.video && isWebinar(t)).sort(newestFirst);
export const homeTalks = talks.filter((t) => t.video && t.homeOrder).sort((a, b) => a.homeOrder! - b.homeOrder!);
export const keynote = stageTalks.find((t) => t.highlight);
