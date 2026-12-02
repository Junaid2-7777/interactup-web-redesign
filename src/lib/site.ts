/**
 * Single source of truth for InteractUp content.
 * Figures, programmes and links are carried over from interactup.in.
 */

export const LINKS = {
  whatsappCommunity: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  whatsappTeam: "https://wa.me/918383848516",
  connectCircle: "https://forms.gle/EJ5njy2RpcLyCZdo7",
  fluency: "https://forms.gle/SZy3e6jAoV2F4b1NA",
  linkedinBranding: "https://lnkd.in/dD9iUi76",
  mindNutrients: "https://forms.gle/HPDf9FKAobU9k91t7",
  blueprint: "https://forms.gle/HYiU5XBBmQqhFTzx6",
  theatre: "https://forms.gle/PW6s6u4vn4RMKpxs8",
  proMba: "https://forms.gle/VrsZXdP883nYTSEh6",
  proNonMba: "https://forms.gle/LbWEk6DzjZNLBHP2A",
} as const;

export const waMessage = (text: string) => `${LINKS.whatsappTeam}?text=${encodeURIComponent(text)}`;

export const NAV = [
  { href: "/", label: "Home", note: "The story" },
  { href: "/programs", label: "Programs", note: "14+ ways in" },
  { href: "/booth", label: "Speaker Booth", note: "30 seconds. Go." },
  { href: "/immersion", label: "Immersion", note: "For colleges" },
  { href: "/partners", label: "Partners", note: "For companies" },
  { href: "/circle", label: "Find Your Circle", note: "3 questions" },
  { href: "/team", label: "Team", note: "Who runs this" },
] as const;

export type PersonaId = "student" | "college" | "company" | "community";

export const PERSONAS: {
  id: PersonaId;
  label: string;
  short: string;
  headline: string;
  lead: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  points: string[];
}[] = [
  {
    id: "student",
    label: "Students & young professionals",
    short: "Student",
    headline: "Your voice is the skill.",
    lead: "Kill stage fear in weekend speaking battles, find friends who cheer for you, and build a portfolio of certified wins. Every bit of it is free.",
    primary: { label: "Find your circle", href: "/circle" },
    secondary: { label: "Try the 30-second booth", href: "/booth" },
    points: ["Weekend impromptu battles", "Verified streak certificates", "Wellness circles of 10–12 peers", "Leader talks from industry"],
  },
  {
    id: "college",
    label: "Colleges & institutions",
    short: "College",
    headline: "Theory, meet the real world.",
    lead: "Bring your cohort to New Delhi for a 2–7 day immersion: live market challenges, strategic mind games, 360° behavioural observation, and a faculty insight report at the end.",
    primary: { label: "Plan an immersion", href: "/immersion" },
    secondary: { label: "Start a campus chapter", href: "/partners#chapter" },
    points: ["Built for Deans, IQAC & placement cells", "From ₹3,000 per student, per day", "Calibrated per department", "Qualitative cohort report"],
  },
  {
    id: "company",
    label: "Companies & brands",
    short: "Company",
    headline: "Meet India's next leaders early.",
    lead: "5,000+ ambitious students across 45+ campuses, gathered around the one skill every team hires for. Put your brand, your leaders and your briefs in the room.",
    primary: { label: "Partner with us", href: "/partners" },
    secondary: { label: "See the impact", href: "/#impact" },
    points: ["Title competitions & live briefs", "Leader talks & mentorship", "Campus activations", "CSR-aligned fellowships"],
  },
  {
    id: "community",
    label: "Communities & entrepreneurs",
    short: "Community",
    headline: "Build it with people who show up.",
    lead: "Pitch in safe rooms, find a co-founder whose strengths cover your gaps, and trade what you know in invite-only peer circles.",
    primary: { label: "Join the community", href: LINKS.whatsappCommunity },
    secondary: { label: "Explore programs", href: "/programs" },
    points: ["Startup Launchpad check-ins", "Co-founder matchmaking", "Mind Nutrients peer teaching", "City meetups"],
  },
];

export const STATS = [
  { value: 5000, suffix: "+", label: "Active members", note: "students & young professionals" },
  { value: 45, suffix: "+", label: "Campus chapters", note: "Tier-1 B-schools to regional universities" },
  { value: 120, suffix: "+", label: "National showcases", note: "impromptu & parliamentary formats" },
  { value: 15000, suffix: "+", label: "Peer connections", note: "zero business-card bias" },
  { value: 98, suffix: "%", label: "Report less anxiety", note: "within their first 3 speaking cohorts" },
] as const;

export type Track = "Speak" | "Lead" | "Build" | "Belong";

export interface Program {
  slug: string;
  name: string;
  track: Track;
  tag: string;
  blurb: string;
  detail: string;
  format: string;
  href?: string;
  internal?: string;
  cta: string;
}

export const PROGRAMS: Program[] = [
  {
    slug: "orators-arena",
    name: "The Orator's Arena",
    track: "Speak",
    tag: "Competition",
    blurb: "Surprise topic. Two minutes. A room that wants you to win.",
    detail: "Weekend impromptu debates, turncoat rounds and JAM clashes with peer-evaluated scoring and a certified winner badge.",
    format: "Weekly · Online + city chapters",
    href: LINKS.whatsappCommunity,
    cta: "Register via WhatsApp",
  },
  {
    slug: "speaker-booth",
    name: "30-Second Speaker Booth",
    track: "Speak",
    tag: "Try it now",
    blurb: "Get a topic, speak for 30 seconds, get an instant confidence scorecard.",
    detail: "A practice room in your browser: live waveform, pace, filler-word count and a fluency score you can share.",
    format: "Anytime · In your browser",
    internal: "/booth",
    cta: "Open the booth",
  },
  {
    slug: "fluency-coaching",
    name: "Certified Fluency Coaching",
    track: "Speak",
    tag: "Coaching",
    blurb: "Four people per batch, so every voice gets diagnosed.",
    detail: "Mrs. Shweta Shukla's weekly impromptu-speaking and fluency batches, strictly capped at four for real feedback.",
    format: "Weekly · Batches of 4",
    href: LINKS.fluency,
    cta: "Apply for a slot",
  },
  {
    slug: "mock-press",
    name: "Mock Press & Leader Talks",
    track: "Speak",
    tag: "Showcase",
    blurb: "Hold the mic under cross-examination. Then hear from people who do it for a living.",
    detail: "Role-played press conferences, plus Inspire and Leader Talks with operators from consulting, fintech, automotive and startups.",
    format: "Monthly · Live sessions",
    href: LINKS.whatsappCommunity,
    cta: "Get the schedule",
  },
  {
    slug: "streak-ladder",
    name: "Certificate Streak Ladder",
    track: "Lead",
    tag: "Recognition",
    blurb: "Six rungs from Bronze to Gold. A loss pauses your streak. It never resets it.",
    detail: "Every certificate carries a verification ID you can put on your resume and LinkedIn.",
    format: "Ongoing · Verified credentials",
    internal: "/programs#streak",
    cta: "See the ladder",
  },
  {
    slug: "casing-challenge",
    name: "Soft-Skills Casing Challenge",
    track: "Lead",
    tag: "Competition",
    blurb: "Teams of three. One real business or social problem. Lead your way out.",
    detail: "Collaborative case rounds that build structured thinking, team leadership and the communication interviews test for.",
    format: "Ongoing · Teams of 3",
    href: LINKS.whatsappCommunity,
    cta: "Register via WhatsApp",
  },
  {
    slug: "core-committee",
    name: "National Core Committee",
    track: "Lead",
    tag: "Leadership",
    blurb: "Run a national NGO before you graduate.",
    detail: "A one-year tenure with an executive offer letter, completion certificate, Founder's Office LOR and lifetime alumni access.",
    format: "Annual tenure · By selection",
    internal: "/team",
    cta: "Meet the committee",
  },
  {
    slug: "immersion",
    name: "University Immersion Program",
    track: "Lead",
    tag: "For colleges",
    blurb: "Two to seven days in New Delhi where theory has to survive a live market.",
    detail: "Market challenges, ten strategic mind games, expert workshops, city exposure and a faculty insight report.",
    format: "2–7 days · Cohorts of 20+",
    internal: "/immersion",
    cta: "Explore immersion",
  },
  {
    slug: "international-youth-summit",
    name: "International Youth Summit",
    track: "Lead",
    tag: "December edition",
    blurb: "Global themes, cross-university teams, one stage.",
    detail: "Discussions and collaboration across universities and borders. Top performers from every InteractUp platform meet in the Winners' Arena.",
    format: "Annual · By eligibility",
    href: LINKS.whatsappTeam,
    cta: "Ask about the summit",
  },
  {
    slug: "startup-launchpad",
    name: "Startup Launchpad",
    track: "Build",
    tag: "Entrepreneurship",
    blurb: "Ship the MVP. Pitch it on the weekend. Fix it by Monday.",
    detail: "Weekly peer check-ins for early feedback, launch roadblocks and venture pitching in safe showcases.",
    format: "Weekly · Peer check-ins",
    href: LINKS.blueprint,
    cta: "Submit your pitch",
  },
  {
    slug: "blueprint-syndicate",
    name: "Blueprint Syndicate",
    track: "Build",
    tag: "Co-founders",
    blurb: "Find the CA, the MBA or the engineer your idea is missing.",
    detail: "Co-founder matchmaking for builders who want to co-create business ideas and co-lead startup projects.",
    format: "Rolling · Matched partners",
    href: LINKS.blueprint,
    cta: "Apply to co-create",
  },
  {
    slug: "mind-nutrients",
    name: "Mind Nutrients",
    track: "Build",
    tag: "Invite-only",
    blurb: "Learn it this week. Teach it in ten minutes.",
    detail: "Groups of 6–7 pick hard topics — operations, case frameworks, valuation — study alone, then teach each other against the clock.",
    format: "Weekly · Groups of 6–7",
    href: LINKS.mindNutrients,
    cta: "Apply for an invite",
  },
  {
    slug: "linkedin-branding",
    name: "LinkedIn Personal Branding",
    track: "Build",
    tag: "Paid · Lifetime",
    blurb: "Turn the wins into a profile recruiters remember.",
    detail: "A lifetime-access programme for growing your reach and network by giving first.",
    format: "Lifetime access",
    href: LINKS.linkedinBranding,
    cta: "Get access",
  },
  {
    slug: "connect-circle",
    name: "Connect Circles",
    track: "Belong",
    tag: "Wellness",
    blurb: "Ten to twelve people. No résumés. Just honest conversation.",
    detail: "Curated wellness circles and mixers: stories, bonding games and a group that has your back through placement season.",
    format: "Weekly · Circles of 10–12",
    href: LINKS.connectCircle,
    cta: "Join a circle",
  },
  {
    slug: "weirdo-theatre",
    name: "Weirdo Theatre Collective",
    track: "Belong",
    tag: "Creative",
    blurb: "Write it, read it, act it. Be gloriously strange.",
    detail: "A volunteer collective for writing, script-reading and live acting meetups.",
    format: "Meetups · Volunteers",
    href: LINKS.theatre,
    cta: "Volunteer",
  },
  {
    slug: "professionals-mba",
    name: "Professionals Group · MBA / CA",
    track: "Belong",
    tag: "City chapters",
    blurb: "Local MBA and CA meetups without the card-swapping.",
    detail: "City networking for MBA students, CAs and finance professionals: referrals, CV reviews and real support.",
    format: "City meetups",
    href: LINKS.proMba,
    cta: "Join your city",
  },
  {
    slug: "professionals",
    name: "Professionals Group · Corporate",
    track: "Belong",
    tag: "City chapters",
    blurb: "Corporate chapters and referrals for everyone else building a career.",
    detail: "Unlock local corporate chapters, peer referrals and mentorship across functions.",
    format: "City meetups",
    href: LINKS.proNonMba,
    cta: "Join your city",
  },
];

export const TRACKS: { id: Track; line: string }[] = [
  { id: "Speak", line: "Find the voice. Lose the fear." },
  { id: "Lead", line: "Take the room. Take responsibility." },
  { id: "Build", line: "Make the thing. With people." },
  { id: "Belong", line: "Be known. Be backed." },
];

export const LIVE_NOW = [
  {
    status: "Active competition",
    title: "Impromptu Debates & Stage Presence",
    blurb: "A surprise topic, two minutes, and a certified winner badge. Friendly and supportive.",
    href: LINKS.whatsappCommunity,
  },
  {
    status: "Live workshop",
    title: "Connect Circle Wellness Mixer",
    blurb: "Share stories, play bonding games, and meet people who support your goals.",
    href: LINKS.connectCircle,
  },
  {
    status: "Ongoing challenge",
    title: "Collaborative Casing Challenge",
    blurb: "Solve practical business and social problems in friendly groups of three.",
    href: LINKS.whatsappCommunity,
  },
];

export const VOICES = [
  {
    quote:
      "In my first week at B-school, I shook every time a professor called my name. Four weeks at InteractUp completely rewired my confidence. I ended up placing in top-bracket consulting.",
    name: "Arjun S.",
    role: "MBA student, Class of 2026",
  },
  {
    quote:
      "Most college clubs are about ego and hierarchy. InteractUp is the complete opposite. It is an authentic safe space where people genuinely cheer for your growth.",
    name: "Rhea K.",
    role: "Undergraduate leader, Delhi chapter",
  },
  {
    quote:
      "The Connect Circles saved my mental health during placement season. Having a group of 5,000 supportive peers behind you makes you unstoppable.",
    name: "Tanvi M.",
    role: "Core Committee member",
  },
];

const G = "https://www.interactup.in/assets/gallery/";
export type ArchiveKind = "Leader talks" | "Debates & battles" | "Workshops & meetups";

export const ARCHIVE: { title: string; kind: ArchiveKind; blurb: string; img: string }[] = [
  { title: "Leader Talk · VP, Bain & Company", kind: "Leader talks", blurb: "Case interview frameworks and operations mastery from a top-tier consulting leader.", img: G + "bain_talk.png" },
  { title: "Leader Talk · VP, Paytm", kind: "Leader talks", blurb: "Scaling customer products and starting up as an early-stage Gen-Z builder.", img: G + "paytm_talk.png" },
  { title: "Leader Talk · HR Lead, Volvo India", kind: "Leader talks", blurb: "Recruitment psychology, resume reviews and corporate communication.", img: G + "volvo_talk.png" },
  { title: "The Orator's Arena Tournament", kind: "Debates & battles", blurb: "Public speaking battles with dynamic topics and peer-evaluated scoring.", img: G + "orators_arena.png" },
  { title: "Turncoat Debate Challenge", kind: "Debates & battles", blurb: "Argue both sides. Build mental agility in three days.", img: G + "turncoat.png" },
  { title: "Intense Speaking Battle", kind: "Debates & battles", blurb: "A high-energy impromptu tournament built to dissolve speaking anxiety.", img: G + "speaking_battle_intense.png" },
  { title: "Inspire Talk · Agam Agarwal", kind: "Leader talks", blurb: "A tech lead on scaling operations and software mastermind frameworks.", img: G + "inspire_agam.png" },
  { title: "Inspire Talk · Rajeev Tiwari", kind: "Leader talks", blurb: "VP-level insight on leading teams and driving execution.", img: G + "inspire_rajeev.png" },
  { title: "Leader Talk · Darpan Vashishtha", kind: "Leader talks", blurb: "Career blueprints, beating imposter syndrome and structured personal branding.", img: G + "darpan_talk.png" },
  { title: "Leader Talk · CA & CFA", kind: "Leader talks", blurb: "A masterclass for CA and CFA aspirants on corporate casework.", img: G + "cfa_talk.png" },
  { title: "StartUp to ScaleUp · Satya Mehta", kind: "Workshops & meetups", blurb: "Founding checklists, MVPs and pitch frameworks for early builders.", img: G + "startup_scaleup.png" },
  { title: "Professional Meetup · Bengaluru", kind: "Workshops & meetups", blurb: "An offline mixer bringing CA, MBA and tech builders together.", img: G + "meetup_bangalore.png" },
  { title: "Hustle & Market Masterclass", kind: "Workshops & meetups", blurb: "Marketing strategy, brand cases and collaborative startup ideation.", img: G + "hustle_market.png" },
  { title: "CV Review & Mock Interviews", kind: "Workshops & meetups", blurb: "One-on-one resume feedback and interview drills.", img: G + "cv_review.png" },
  { title: "Weekly Speaking Battle", kind: "Debates & battles", blurb: "Weekend showcases under Mrs. Shweta Shukla's coaching.", img: G + "speaking_battle.png" },
];

const C = "https://www.interactup.in/assets/images/committee/";
export const COMMITTEE: { name: string; role: string; traits: string; img?: string }[] = [
  { name: "Megha", role: "President", traits: "Energetic · People-oriented · Cultivated mind", img: C + "megha.png" },
  { name: "Farahan", role: "Core Member", traits: "Curious initiator · Vocal visionary", img: C + "farahan.png" },
  { name: "Nishita", role: "Core Member", traits: "Driven dreamer · Articulate organizer", img: C + "nishita.png" },
  { name: "Indhuja", role: "Core Member", traits: "Dynamic explorer · Tech catalyst", img: C + "indhuja.png" },
  { name: "Deven", role: "Core Member", traits: "Resourceful strategist · Inspiring collaborator", img: C + "deven.png" },
  { name: "Sai", role: "Core Member", traits: "Meticulous planner · Operational anchor", img: C + "sai.png" },
  { name: "Ananya", role: "Core Member", traits: "Eloquent communicator · Community builder", img: C + "ananya.png" },
  { name: "Somyaditya", role: "Core Member", traits: "Proactive networker · Growth catalyst", img: C + "somyaditya.png" },
  { name: "Vedika", role: "Core Member", traits: "Empathetic mentor · Creative thinker", img: C + "vedika.png" },
  { name: "Ankur", role: "Core Member", traits: "Dedicated student leader · Empowering peers" },
];

export const COMMITTEE_BENEFITS = [
  { k: "Onboarding", title: "Executive Offer Letter", body: "An authenticated appointment letter on formal InteractUp stationery certifying your tenure, role and credentials." },
  { k: "End of tenure", title: "Certificate of Completion", body: "Formal accreditation with a verifiable credential code when your tenure concludes." },
  { k: "Founder's Office", title: "Letter of Recommendation", body: "A reference for admissions, grants and leadership roles, written on your performance and initiative. Signed by the founders and board." },
  { k: "Lifetime", title: "Executive Alum Guild", body: "Lifetime access to the closed alumni directory and every future alum initiative." },
  { k: "Board fund", title: "Board Share & Endowment", body: "Annual distributions from the Special Board Fund for 20 years post-tenure, weighted by contribution, position and standing." },
  { k: "Annual pool", title: "Community Fund", body: "The fund built across the tenure is distributed at year-end in the exact ratio of each member's contribution." },
];

export const LADDER = [
  { id: "newcomer", name: "Newcomer", metal: "none" },
  { id: "b2", name: "Bronze II", metal: "bronze" },
  { id: "b1", name: "Bronze I", metal: "bronze" },
  { id: "s2", name: "Silver II", metal: "silver" },
  { id: "s1", name: "Silver I", metal: "silver" },
  { id: "g2", name: "Gold II", metal: "gold" },
  { id: "g1", name: "Gold I", metal: "gold" },
] as const;

/* ───────── Immersion ───────── */
export const IMMERSION = {
  rate: 3000,
  facts: [
    { k: "Duration", v: "2–7 days" },
    { k: "Cohort", v: "20+ students" },
    { k: "Location", v: "New Delhi" },
    { k: "From", v: "₹3,000 / student / day" },
  ],
  cycle: [
    { n: "01", title: "Applied Simulation", body: "Students navigate ambiguous briefs, live markets and constrained resources." },
    { n: "02", title: "Facilitated Debrief", body: "External trainers dissect decision-making, biases and team dynamics after each round." },
    { n: "03", title: "360° Observation", body: "Continuous tracking of leadership, composure and analytical clarity beyond grades." },
    { n: "04", title: "Faculty Insights", body: "Your institution receives a qualitative cohort summary of strengths and growth areas." },
  ],
  competencies: [
    "Leadership & Decision-Making", "Teamwork & Collaboration", "Critical Thinking & Logic", "Communication & Negotiation",
    "Creativity & Innovation", "Adaptability & Composure", "Entrepreneurial Initiative", "Analytical & Data Reasoning",
    "Digital & Technical Fluency", "Ethical Judgement", "Executive Stage Presence", "Crisis & Resource Management",
  ],
  arenas: [
    { title: "Personality & Leadership Workshops", body: "Expert-led sessions with external trainers on self-awareness and executive presence." },
    { title: "AdMack", body: "Turn an unexpected product brief into a persuasive, high-impact advertising campaign." },
    { title: "Business Pitch", body: "Convert a raw concept into a structured, defensible pitch under time constraints." },
    { title: "Spotlight Arena & Creative Showdown", body: "Spontaneous public speaking on stage alongside unconventional team challenges." },
  ],
  market: [
    "Entrepreneurial opportunity spotting", "Quantitative pricing & margins", "Live stakeholder negotiation",
    "Resource & capital optimisation", "Customer & market discovery", "Digital & pitch analytics",
  ],
  games: [
    { title: "The Sealed Brief", cat: "Strategy", focus: "Information-based strategy", fit: "All disciplines", desc: "Teams decode incomplete briefs under shifting constraints to formulate a coherent, defensible strategy." },
    { title: "Blind Commander", cat: "Leadership", focus: "Communication & coordination", fit: "Management & Engineering", desc: "Tests clarity, trust and precision when instructions must flow without direct visual contact." },
    { title: "Survival Simulation", cat: "Strategy", focus: "Resource management", fit: "All disciplines", desc: "Forces rapid prioritisation of scarce assets when every allocation carries an immediate trade-off." },
    { title: "Build Under Pressure", cat: "Technical", focus: "Creative & technical execution", fit: "Engineering & Design", desc: "Rapid ideation meets hands-on structural or workflow prototyping against a ticking clock." },
    { title: "The Great Negotiation", cat: "Leadership", focus: "Strategic decision-making", fit: "Management, Law & Policy", desc: "Multi-party negotiation where teams balance competition, alliances and InteractUp Credits." },
    { title: "The Final Code", cat: "Strategy", focus: "Observation & logic", fit: "All disciplines", desc: "A high-stakes analytical puzzle demanding sharp observation, pattern recognition and teamwork." },
    { title: "The Market Pulse", cat: "Technical", focus: "Quantitative & pricing", fit: "Commerce & Management", desc: "A data-driven market simulation testing unit economics, demand forecasting and margin strategy." },
    { title: "Digital & Tech Sprint", cat: "Technical", focus: "Applied technical thinking", fit: "Computer Science & STEM", desc: "Teams architect a rapid digital workflow or AI-assisted solution for a real urban challenge." },
    { title: "Crisis Room Simulation", cat: "Leadership", focus: "Crisis leadership", fit: "Management & Media", desc: "Simulated PR, operational and stakeholder emergencies requiring calm, decisive action." },
    { title: "Boardroom Ethics Dilemma", cat: "Leadership", focus: "Ethical judgement", fit: "Law, Policy & MBA", desc: "Evaluates principled decision-making when commercial incentives clash with stakeholder trust." },
  ],
  landmarks: [
    { tag: "National landmark", name: "India Gate", body: "The civic monument on Kartavya Path, for historical context and evening reflection." },
    { tag: "UNESCO World Heritage", name: "Qutub Minar", body: "A 12th-century sandstone tower tracing Delhi's architectural evolution." },
    { tag: "UNESCO World Heritage", name: "Humayun's Tomb", body: "Celebrated Mughal garden-tomb architecture and design perspective." },
    { tag: "Architectural icon", name: "Lotus Temple", body: "An expressionist marble landmark among reflecting pools and quiet grounds." },
    { tag: "UNESCO World Heritage", name: "Red Fort", body: "The historic Mughal citadel and national symbol, subject to itinerary timing." },
  ],
  itinerary: [
    {
      tab: "Day 1",
      title: "Arrival, workshops & market kickoff",
      items: [
        "Early-morning arrival in New Delhi & accommodation check-in",
        "Orientation, icebreakers and introductory team-building challenges",
        "Expert-led interactive workshop & personality-based activities",
        "Strategic competitions and the first Real Delhi Market Challenge",
        "Evening live singer performance with an interactive jam session",
      ],
    },
    {
      tab: "Day 2",
      title: "Market mastery, mind games & grand finale",
      items: [
        "Practical market-based challenge execution & team competitions",
        "Curated mind games, technical sprints and decision-making arenas",
        "Guided Delhi sightseeing across key landmarks",
        "Open-stage student talent showcase",
        "Grand Finale with awards, prizes & InteractUp Credits",
      ],
    },
    {
      tab: "Day 3",
      title: "Morning check-out (2-day cohorts)",
      items: ["Accommodation check-out by 11:00 AM", "Group departure with faculty cohort debrief and post-immersion pathways"],
    },
    {
      tab: "Day 3–7+",
      title: "Extendable deep-immersion modules",
      items: [
        "Corporate, startup or NCR industry visits tailored to your department",
        "Extended hackathons, policy debates or quantitative case competitions",
        "More Delhi circuits: Pradhanmantri Sangrahalaya, National Museum, Dilli Haat",
        "Final-day Grand Finale, faculty feedback debrief and departure",
      ],
    },
  ],
  included: [
    "Student accommodation", "Meals throughout the programme", "Structured immersion & market challenges", "Expert-led workshops & facilitators",
    "Behavioural tracking & InteractUp Credits", "Curated mind games & technical sprints", "Guided Delhi sightseeing", "On-ground coordination & all materials",
  ],
  outcomes: [
    "Stronger confidence & public communication", "Practical teamwork & leadership", "Sharper analytical decision-making", "Adaptability in unfamiliar environments",
    "Entrepreneurial & quantitative thinking", "Clear awareness of personal strengths", "Cross-campus & metropolitan exposure", "Access to future summits & arenas",
  ],
};

/* ───────── Partners ───────── */
export const PARTNER_FORMATS = [
  { n: "01", title: "Title a competition", body: "Put your name and a live brief on a national speaking, casing or pitch competition. Students solve your real problem in public.", fit: "Brand · Employer brand" },
  { n: "02", title: "Send a leader", body: "Leader Talks and firesides put your people in front of the students who will be applying in two years.", fit: "Talent · Thought leadership" },
  { n: "03", title: "Activate a campus", body: "Take a format to 45+ chapters, from a single flagship to a multi-city tour with on-ground coordination.", fit: "Reach · Sampling" },
  { n: "04", title: "Fund equal expression", body: "Back free speech and fluency coaching for students from Tier-2 and Tier-3 colleges. 850+ have been through it already.", fit: "CSR · Impact" },
  { n: "05", title: "Join the Youth Summit", body: "Shape a theme, host a track or mentor finalists at the International Youth Summit each December.", fit: "Global · Convening" },
  { n: "06", title: "Hire from the arena", body: "Meet candidates who have already been observed under pressure: mock interviews, CV clinics and case rooms.", fit: "Hiring · Assessment" },
];

export const MILESTONES = [
  { tag: "Flagship event", title: "National Inter-College Impromptu Debate Championship", body: "1,200+ delegates from 35 campuses in spontaneous clash rounds, adjudicated by debate masters and corporate alumni.", figure: "1,200+" },
  { tag: "Community outreach", title: "Tier-2 & Tier-3 Equal Expression Fellowship", body: "100% free speech coaching and English-fluency cohorts for 850+ students from small-town colleges.", figure: "850+" },
  { tag: "Executive mentorship", title: "Corporate Leaders Fireside & Casing Conclave", body: "Industry directors and consulting alumni delivering casing masterclasses and boardroom communication simulations.", figure: "Board-level" },
];

/* ───────── Booth ───────── */
export const TOPICS = [
  "Is a college degree still the best investment a 20-year-old can make?",
  "Convince us that failure deserves a place on your résumé.",
  "Should attendance be optional in college?",
  "Your phone has one app left. Which one, and why?",
  "Is hustle culture ambition or burnout in disguise?",
  "Pitch your hometown as India's next startup capital.",
  "Remote work or office: which builds better leaders?",
  "Should AI be allowed to write your college assignments?",
  "Defend the most underrated subject you ever studied.",
  "Is it better to be liked or to be respected?",
  "Sell us a pen, but it's the last pen on Earth.",
  "Should every student run for an election once?",
  "Is social media making us better communicators or worse?",
  "The one rule you would change about Indian education.",
  "Why should a company hire the nervous candidate?",
  "Internships should pay. Argue for or against.",
  "Describe the year 2040 in thirty seconds.",
  "Is competition healthier than collaboration?",
  "Make a case for boredom.",
  "What should every 18-year-old be taught about money?",
];

export const FILLERS = ["um", "uh", "umm", "uhh", "like", "you know", "basically", "actually", "literally", "i mean", "sort of", "kind of", "so yeah"];

/* ───────── Circle quiz ───────── */
export const QUIZ = [
  {
    q: "Who are you right now?",
    options: [
      { id: "ug", label: "College or university student" },
      { id: "mba", label: "MBA student, CA or finance professional" },
      { id: "founder", label: "Early-stage founder or entrepreneur" },
      { id: "corp", label: "Working professional" },
      { id: "creative", label: "Writer, actor or artist" },
    ],
  },
  {
    q: "What do you want most?",
    options: [
      { id: "speak", label: "To speak without fear" },
      { id: "brand", label: "A personal brand and network" },
      { id: "well", label: "Wellness, support and real friends" },
      { id: "case", label: "Sharper case and business skills" },
      { id: "pitch", label: "To pitch and build a startup" },
    ],
  },
  {
    q: "How much time can you give?",
    options: [
      { id: "weekly", label: "Every week. I'm in." },
      { id: "biweekly", label: "A couple of times a month" },
      { id: "casual", label: "Weekends, when I can" },
    ],
  },
] as const;

export function matchPrograms(answers: string[]): string[] {
  const [who, want, time] = answers;
  const score = new Map<string, number>();
  const add = (slug: string, n: number) => score.set(slug, (score.get(slug) ?? 0) + n);

  const byWant: Record<string, [string, number][]> = {
    speak: [["orators-arena", 5], ["fluency-coaching", 4], ["speaker-booth", 3], ["mock-press", 2]],
    brand: [["linkedin-branding", 5], ["streak-ladder", 3], ["mock-press", 2], ["core-committee", 2]],
    well: [["connect-circle", 5], ["weirdo-theatre", 3], ["orators-arena", 1]],
    case: [["casing-challenge", 5], ["mind-nutrients", 4], ["mock-press", 1]],
    pitch: [["startup-launchpad", 5], ["blueprint-syndicate", 4], ["mind-nutrients", 2]],
  };
  const byWho: Record<string, [string, number][]> = {
    ug: [["orators-arena", 2], ["core-committee", 2], ["connect-circle", 1], ["streak-ladder", 1]],
    mba: [["professionals-mba", 4], ["casing-challenge", 2], ["mind-nutrients", 1]],
    founder: [["blueprint-syndicate", 3], ["startup-launchpad", 3]],
    corp: [["professionals", 4], ["linkedin-branding", 2]],
    creative: [["weirdo-theatre", 5], ["mock-press", 1]],
  };
  const byTime: Record<string, [string, number][]> = {
    weekly: [["fluency-coaching", 2], ["mind-nutrients", 2], ["core-committee", 1], ["connect-circle", 1]],
    biweekly: [["mock-press", 2], ["casing-challenge", 1], ["startup-launchpad", 1]],
    casual: [["speaker-booth", 3], ["orators-arena", 2], ["streak-ladder", 1]],
  };
  byWant[want]?.forEach(([s, n]) => add(s, n));
  byWho[who]?.forEach(([s, n]) => add(s, n));
  byTime[time]?.forEach(([s, n]) => add(s, n));
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s]) => s);
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
