// Built by @frenkiofficial — https://github.com/frenkiofficial
// All demo content lives in this single object. app.js only reads MEETING_DATA.
const MEETING_DATA = {
  title: "Client Kickoff — Luna Boutique Website Redesign",
  meetingMeta: "Wednesday, Dec 3, 2026 · 10:00–11:00 AM · Google Meet",

  participants: [
    { name: "Sarah Chen", role: "Owner", org: "Luna Boutique" },
    { name: "Marco Ruiz", role: "Designer", org: "Saber Soft" },
    { name: "Priya Nair", role: "Developer", org: "Saber Soft" },
    { name: "Frenki", role: "Project lead", org: "Saber Soft" }
  ],

  sampleNotes: [
    "Client Kickoff — Luna Boutique Website Redesign",
    "Date: Wednesday, Dec 3, 2026 · 10:00–11:00 AM · Google Meet",
    "Attendees: Sarah Chen (Luna Boutique, owner), Marco Ruiz (designer), Priya Nair (developer), Frenki (project lead, Saber Soft)",
    "",
    "Sarah opened the meeting by saying the current website loses sales because the checkout takes four steps and the mobile menu is hard to use on phones.",
    "Marco showed three homepage mockups. Sarah liked the second one best — clean hero image, one clear call to action, and the bestsellers row right below it.",
    "DECISION: We will use homepage mockup 2 as the design direction, with the brand colours sage green and cream.",
    "Priya said the store runs on Shopify, so the new design will be built as a custom Shopify theme instead of rebuilding on another platform.",
    "DECISION: The site stays on Shopify. No platform migration in this phase.",
    "Sarah asked for the launch to happen before the spring collection drops on March 1, so the hard deadline is February 20, 2027.",
    "DECISION: Launch deadline is February 20, 2027. No new features after February 6 (code freeze).",
    "The budget was agreed at $2,400 for design and build, plus $300 per month for social media management after launch.",
    "DECISION: Budget approved — $2,400 one-off build, $300/month social media management from March.",
    "ACTION: Marco will send the revised homepage design with the new colour palette by Dec 10.",
    "ACTION: Priya will set up a staging store and share the preview link by Dec 12.",
    "ACTION: Sarah will send the spring collection photos and product descriptions by Dec 15.",
    "ACTION: Frenki will send the written quote and the project timeline by Dec 5.",
    "Sarah asked for weekly progress updates every Monday at 10 AM, and a shared Google Doc for all decisions so nothing gets lost.",
    "Priya warned that the Instagram feed widget slows the homepage down, so it will load only after the main content.",
    "DECISION: The Instagram feed will load after the main content to keep the homepage fast.",
    "Sarah confirmed the boutique will handle product photography, and Saber Soft will handle copywriting for the homepage and about page.",
    "Next meeting: Monday, Dec 8, 2026, 10:00 AM — design review."
  ].join("\n"),

  // Words that boost a sentence's score when picking the summary.
  summaryKeywords: [
    "launch", "deadline", "budget", "design", "shopify", "checkout",
    "homepage", "decision", "brand", "photos", "sales", "mobile",
    "collection", "spring", "staging", "quote", "timeline"
  ],

  stopwords: [
    "the", "and", "for", "with", "that", "this", "will", "from", "have",
    "been", "are", "was", "were", "our", "your", "their", "they", "she",
    "her", "his", "him", "you", "but", "not", "all", "any", "can", "per",
    "new", "one", "two", "also", "after", "before", "into", "over", "under",
    "about", "more", "than", "then", "when", "what", "who", "how", "why",
    "its", "it", "is", "to", "of", "a", "an", "in", "on", "at", "by", "as",
    "so", "no", "do", "did", "get", "got", "use", "used", "say", "said",
    "ask", "asked", "dec", "2026", "2027", "am", "pm"
  ],

  // Fallback only — used when the pasted notes contain no DECISION:/ACTION: lines.
  fallbackDecisions: [
    "Use homepage mockup 2 as the design direction.",
    "The site stays on Shopify — no platform migration.",
    "Launch deadline is February 20, 2027."
  ],
  fallbackActions: [
    { owner: "Marco", task: "Send the revised homepage design with the new colour palette.", due: "Dec 10" },
    { owner: "Priya", task: "Set up a staging store and share the preview link.", due: "Dec 12" },
    { owner: "Sarah", task: "Send the spring collection photos and product descriptions.", due: "Dec 15" },
    { owner: "Frenki", task: "Send the written quote and the project timeline.", due: "Dec 5" }
  ]
};
