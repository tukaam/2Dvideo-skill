/**
 * subskills.mjs — catalog for the named /createv-* skills.
 *
 * Every entry is a thin preset that pins one look (style skills) or one story
 * shape (genre skills) for the main `createv` pipeline. The SKILL.md files under
 * subskills/ are generated from this file by tools/build-subskills.mjs — edit
 * here, then re-run:
 *
 *   node tools/build-subskills.mjs
 *
 * Style skills read their palette / backdrop / art-direction lines from
 * createv/styles.mjs, so they can never drift from what the renderer does.
 */

/** Style presets — ids must exist in createv/styles.mjs. */
export const STYLE_SKILLS = {
  anime: {
    title: "Anime",
    tagline: "The house look: 90s TV-anime cel, clean lineart, two-tone shading, warm rim light, soft bloom and film grain over the scene backdrop.",
    triggers: ["2D anime", "anime short", "cel anime", "Shinkai lighting", "the default look"],
    captions: "bold Arial, white with mint-cyan (Aryan) / pastel-yellow (Meera) highlights",
    suggestedGenre: "auto (works with every genre)",
    when: "Default choice for any topic. Highest contrast on mobile and the fastest look to read at a glance.",
    examples: [
      "Hard work is overrated when you ignore tools that already exist",
      "The myth of 10,000 hours",
      "100 people driving solo cars in traffic vs. taking the metro",
    ],
    tips: [
      "Add `--anim twos` (or `--anim auto`) for a hand-drawn TV broadcast feel; leave the default `smooth` for crisp kinetic motion.",
      "Add `--all-cast` to keep Aryan and Meera in all 15+ shots (no graphic-only countdown / chart beats).",
      "Best pairings: any `--genre`.",
    ],
  },

  inkwash: {
    title: "Ink wash (sumi-e)",
    tagline: "Cream rice paper, wet ink-wash mountain bands, dry-brush strokes, swaying bamboo and a red hanko seal; dark-ink captions printed straight on the paper.",
    triggers: ["ink wash", "sumi-e", "ink painting", "minimal ink", "calm ink look"],
    captions: "serif, dark indigo ink printed on the paper (no scrim), teal + burnt-orange speaker highlights",
    suggestedGenre: "quote, story, motivation",
    when: "Calm, reflective or philosophical lines — quotes, lessons, slow-burn stories. Lots of negative space makes every word land.",
    examples: [
      "Discipline is choosing what you want most over what you want now",
      "The quieter the mind, the clearer the move",
      "How I stopped rushing and finished more",
    ],
    tips: [
      "Write the topic as one clean sentence — this style gives empty space to the line, not to dense lists.",
      "Pair with `--genre quote` or `--genre story`, and add `--anim auto` (or `--anim threes`) for a painted, held feel.",
      "Great with a Hindi voiceover: add \"in Hindi\" to the topic or pass `--lang hi`.",
    ],
  },

  ukiyoe: {
    title: "Ukiyo-e woodblock",
    tagline: "Edo woodblock print: washi and woodgrain, indigo bokashi band, vermilion sun disc, kasumi cloud bars, seigaiha wave band, carved border and cartouche.",
    triggers: ["ukiyo-e", "ukiyoe", "woodblock print", "Edo style", "Hokusai look"],
    captions: "serif, dark indigo ink printed on the washi (no scrim) with vermilion highlights",
    suggestedGenre: "story, myth, explainer",
    when: "Heritage, history, tradition and old-wisdom stories; also a striking look for myth-busting and timeless lessons.",
    examples: [
      "The myth of 10,000 hours",
      "Old wisdom for people who scroll too much",
      "Why the first shortcuts were invented in Edo",
    ],
    tips: [
      "Pairs well with `--genre story` (origin stories) and `--genre myth` (old beliefs vs new truth).",
      "Keep the topic punchy: four to ten words give the bold woodblock composition room.",
    ],
  },

  riso: {
    title: "Risograph print",
    tagline: "Two-ink risograph: fluorescent pink and teal fields, two jittering misregistered halftone plates, crop marks and a four-colour ink bar.",
    triggers: ["risograph", "riso print", "zine look", "punk poster", "duotone print"],
    captions: "heavy sans, dark navy printed on the stock with a misregistered pink/cyan ink offset",
    suggestedGenre: "promo, listicle, comparison",
    when: "Youthful, loud, design-led topics: launches, listicles, hot takes, streetwear and creator-economy content.",
    examples: [
      "Launch promo for my new chai brand",
      "5 habits that quietly kill your focus",
      "Notion vs. a plain notebook: be honest",
    ],
    tips: [
      "Pairs well with `--genre promo` and `--genre listicle`.",
      "Short, punchy sentences read best in the heavy riso captions.",
    ],
  },

  blueprint: {
    title: "Blueprint / CAD",
    tagline: "Engineering blueprint: every shot is a drafting sheet with a cyan glow, drafting grid, wireframe cube, gear callout, dimension lines, title block and sheet index.",
    triggers: ["blueprint", "CAD", "schematic", "engineering drawing", "technical explainer look"],
    captions: "monospace, white on a blue-print scrim",
    suggestedGenre: "explainer, comparison, listicle",
    when: "Technical and systems topics — how-it-works, architecture, productivity systems, study plans, product breakdowns.",
    examples: [
      "How the metro moves 100 people in one train",
      "How to design a morning routine that survives a bad day",
      "How one cache lookup saves a million database reads",
    ],
    tips: [
      "Pairs well with `--genre explainer` (steps read like a spec sheet).",
      "Use `--genre comparison` for A-vs-B technical decisions.",
      "For a longer walkthrough pass `--seconds 90` (23 shots).",
    ],
  },

  newsprint: {
    title: "Newsprint / dossier",
    tagline: "Aged newsprint with halftone dots, a fixed masthead and column rules, a red dossier stamp and a folded corner; dark-ink captions over the stock.",
    triggers: ["newsprint", "newspaper", "dossier", "halftone", "tabloid expose look"],
    captions: "serif, dark ink printed on the newsprint (no scrim), teal + burnt-orange accents",
    suggestedGenre: "myth, story, comparison",
    when: "Exposes, myth-busting and headline journalism: \"the truth about…\", \"why X is a lie\", corrections of common advice.",
    examples: [
      "The myth of 10,000 hours",
      "Why your 8-hour study day is a lie",
      "The truth about morning routines",
    ],
    tips: [
      "Pairs best with `--genre myth` — the MYTH / TRUTH stamp beats land like front-page headlines.",
      "Put the myth in the topic (\"The myth of …\") and let the engine write the correction.",
    ],
  },
};

/** Genre presets — ids must be valid `--genre` values in createv.mjs. */
export const GENRE_SKILLS = {
  explainer: {
    title: "Explainer",
    tagline: "How something works: hook → problem → why it happens → step one → step two → proof → scale → shortcut → loop.",
    triggers: ["explain ...", "how does ... work", "how to ...", "why does ..."],
    suggestedStyle: "anime, or blueprint for technical topics",
    when: "Tutorials, how-it-works breakdowns, and \"why X works\" topics where the answer is a method or a mechanism.",
    examples: [
      "why morning routines fail and what actually works",
      "how to learn a language with 15 minutes a day",
      "how the metro moves 100 people in one train",
    ],
    tips: [
      "Name the goal and the mistake in the topic — the script contrast is built from it.",
      "Use `--style blueprint` when the topic is technical or systems-heavy.",
    ],
  },

  comparison: {
    title: "Comparison",
    tagline: "A vs B: hook → the old way → the cost → the pause → the fix → win → proof → scale → countdown → loop.",
    triggers: ["X vs Y", "X versus Y", "instead of ...", "better than ...", "compare ..."],
    suggestedStyle: "anime, or blueprint for technical A/B",
    when: "Head-to-head choices: old way vs new way, two apps, two habits, two approaches.",
    examples: [
      "100 people driving solo cars in traffic vs. taking the metro",
      "Notion vs. a plain notebook: be honest",
      "Studying late at night vs. revising early in the morning",
    ],
    tips: [
      "Put both sides in the topic with \"vs\" (or pass `--genre comparison` explicitly).",
      "The engine labels the beats \"THE OLD WAY\" and \"THE FIX\" — name the two sides clearly.",
    ],
  },

  listicle: {
    title: "Listicle",
    tagline: "Numbered tips: hook → the cost → mistake one → the fix → win → proof → scale → countdown → loop.",
    triggers: ["5 ways ...", "3 tips ...", "reasons to...", "mistakes ...", "habits ..."],
    suggestedStyle: "riso, or anime",
    when: "Tips, habits, reasons, mistakes — anything the prompt numbers or lists.",
    examples: [
      "5 habits that quietly kill your focus",
      "3 mistakes beginners make with AI tools",
      "7 ways to make a messy desk work for you",
    ],
    tips: [
      "Start the topic with the number (\"5 habits …\") so the list framing is obvious.",
      "First shot is the hook, then one mistake/fix pair, then a countdown beat.",
    ],
  },

  story: {
    title: "Story",
    tagline: "Mini-doc: hook → where it started → what broke → the turn → what changed → result → proof → lesson → loop.",
    triggers: ["story", "when I ...", "how I ...", "last year ...", "my journey ..."],
    suggestedStyle: "anime, or ukiyoe for heritage stories",
    when: "Personal or brand stories with a turn — a failure, a change, a result.",
    examples: [
      "How I failed 3 exams and still shipped my first app",
      "How I stopped rushing and finished more",
      "The year our chai cart became a shop",
    ],
    tips: [
      "Write the topic as a first-person beat (\"How I …\", \"When we …\") to trigger the story shape.",
      "Add `--anim auto` for the TV-anime hold rate (story draws on twos); the default is `smooth` (on ones).",
    ],
  },

  myth: {
    title: "Myth-buster",
    tagline: "Myth vs truth: hook → the truth → why it sticks → the cost → the fix → proof → win → countdown → loop.",
    triggers: ["the myth of ...", "misconception", "the truth about ...", "why X is wrong", "biggest lie ..."],
    suggestedStyle: "newsprint, or anime",
    when: "Correcting popular advice, old-wife wisdom, viral hacks or \"everyone says X\" claims.",
    examples: [
      "The myth of 10,000 hours",
      "The truth about morning routines",
      "Why your 8-hour study day is a lie",
    ],
    tips: [
      "Start with \"The myth of …\" or \"The truth about …\" so the genre is detected.",
      "Pair with `--style newsprint`: the MYTH / TRUTH stamp beats land like front-page headlines.",
    ],
  },

  promo: {
    title: "Promo",
    tagline: "Launch ad: hook → the old way → the shift → demo → win → proof → cost of waiting → scale → countdown → loop.",
    triggers: ["launch promo for ...", "product launch", "introducing ...", "new app / feature", "sale / offer"],
    suggestedStyle: "riso, or anime",
    when: "Product, app, brand or service launches and offers aimed at cold viewers.",
    examples: [
      "Launch promo for my new chai brand",
      "Introducing a note app that writes your standup for you",
      "New batch of handmade candles — 48 hour drop",
    ],
    tips: [
      "State the product and the old way in the topic: \"Launch promo for X — stop doing Y\".",
      "Pair with `--style riso` for a loud poster feel.",
    ],
  },

  motivation: {
    title: "Motivation",
    tagline: "Mindset shift: hook → the grind → the trap → the pause → the shift → scale → proof → win → countdown → loop.",
    triggers: ["discipline", "mindset", "motivation", "consistency", "never give up"],
    suggestedStyle: "inkwash, or anime",
    when: "Habit, discipline and mindset shorts that still need a concrete fix, not empty hype.",
    examples: [
      "Discipline is choosing what you want most over what you want now",
      "You are not lazy, you are doing it the slow way",
      "Consistency beats intensity every single time",
    ],
    tips: [
      "Add `--anim auto` (or `--anim twos`) for a held TV-anime feel; `--style inkwash` makes it calm and quotable.",
      "Tie the line to a system or habit so the script has something concrete to land on.",
    ],
  },

  quote: {
    title: "Quote",
    tagline: "Quote breakdown: the line → its meaning → why it bites → the shift → proof → win → scale → countdown → loop.",
    triggers: ["a quote in quotation marks", "what does this quote mean", "quote breakdown", "a line to unpack"],
    suggestedStyle: "inkwash, or anime",
    when: "A single line, aphorism or famous quote that needs unpacking into 60 s.",
    examples: [
      "Discipline is choosing what you want most over what you want now",
      "The quieter the mind, the clearer the move",
      "Amateurs practice until they get it right; professionals until they can't get it wrong",
    ],
    tips: [
      "Add `--anim auto` for a held, poster-like feel (quote draws on threes, 10 drawings/s).",
      "Use `--style inkwash` for the cleanest quote-card look.",
    ],
  },
};
