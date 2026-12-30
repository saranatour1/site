export type Link = { name: string; url: string; description: string };

export const linkGroups: { id: string; title: string; links: Link[]; redirectDomains?: string[] }[] = [
  {
    id: "websites",
    title: "Websites I own",
    redirectDomains: ["428.lol", "sarant.dev", "saranatour.com"],
    links: [
      { name: "matilda-is-a-bot.app", url: "https://matilda-is-a-bot.app/", description: "Matilda, the assistant that actually calls you." },
      { name: "convex-meetings.stream", url: "https://convex-meetings.stream/", description: "Open-source meetings app built with Convex." },
      { name: "two-people-only.online", url: "https://two-people-only.online/", description: "A game for two people and one pet." },
    ],
  },
  {
    id: "tools",
    title: "Tools",
    links: [
      { name: "Email Bro", url: "https://email-bro.428.lol/", description: "All your Gmail inboxes in one place, sorted by AI." },
      { name: "Article Drafts", url: "https://github.com/saranatour1/article-drafting-tool", description: "Draft an article once, copy it for every platform." },
      { name: "Slam Ideas", url: "https://slam.428.lol/", description: "Get your ideas criticized, anonymously." },
      { name: "Job Tracking Helper", url: "https://ye.saranatour.dev/", description: "Keeps track of a job search." },
      { name: "No More Ads", url: "https://github.com/saranatour1/no-more-ads", description: "Hides ads and promoted posts from your feeds." },
      { name: "Convex Regions", url: "https://zany-puma-173.convex.site/", description: "Which Convex region is closest to you?" },
      { name: "Motion Canvas", url: "https://github.com/saranatour1/motion-canvas", description: "My fork of the code-based animation editor." },
      { name: "Cloudflare Email Component", url: "https://www.npmjs.com/package/@sarant/cloudflare-email-component", description: "Send, receive and store email from Convex." },
    ],
  },
  {
    id: "fun",
    title: "Games and fun",
    links: [
      { name: "Agent Arena", url: "https://moonlit-minnow-371.convex.site/", description: "Put AI agents in an arena and watch them fight." },
      { name: "Splitfall", url: "https://animated-cardinal-839.convex.site/", description: "A ball-drop arcade game." },
      { name: "Rampart Rebound", url: "https://superb-civet-74.convex.site/", description: "A bouncy-ball castle platformer." },
      { name: "Speed Test", url: "https://github.com/saranatour1/speed-test", description: "How fast can you type?" },
      { name: "Convex Listening Lounge", url: "https://github.com/saranatour1/convex-listening-lounge", description: "Pick a record and see who's tuning in." },
      { name: "Secret Christmas Gift", url: "https://secrets.428.lol/", description: "Someone left you a note. Can you keep a secret?" },
      { name: "Story Time", url: "https://story-time.saranatour.dev/", description: "A personal scrapbook and journal." },
      { name: "Slottd", url: "https://slottd.428.lol/", description: "Rent ad slots on office fridges. A concept." },
      { name: "Dream Home", url: "https://saranatour1.github.io/dream-home/", description: "My dream home, made out of containers." },
      { name: "Opus-folio", url: "https://opus5.428.lol/", description: "I asked Opus 5 to make its own personal site." },
    ],
  },
];

const featured = {
  "Email Bro": "Email Bro",
  Matilda: "matilda-is-a-bot.app",
  "Convex Meetings": "convex-meetings.stream",
  "Agent Arena": "Agent Arena",
  "Convex Regions": "Convex Regions",
  "Story Time": "Story Time",
};
export const featuredLinks: Link[] = Object.entries(featured).map(([name, listedAs]) => {
  const link = linkGroups.flatMap(({ links }) => links).find((l) => l.name === listedAs);
  if (!link) throw new Error(`links.ts: no link named "${listedAs}"`);
  return { ...link, name };
});
