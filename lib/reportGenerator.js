// ─────────────────────────────────────────────────────────────
//  AI Workflow Audit — Report Generator
//  Philosophy: every recommendation builds a SYSTEM, not a one-off prompt.
//  Content designers need repeatable workflows, not magic prompts.
// ─────────────────────────────────────────────────────────────

const TIME_SINK_DATA = {

  'Writing first drafts': {
    currentHrs: 6, aiHrs: 1.5,
    systemName: 'Copy Generation Engine',
    toolStack: ['Claude', 'Notion (brief templates)', 'Voice Doc (system prompt)'],
    setupTime: '2 hrs once',
    win: 'Stop starting from zero. Build a brief-to-copy pipeline: a standard input template (context, voice, constraints) that feeds directly into Claude. You stop writing and start directing.',
    blueprint: [
      'Write a 200-word Voice Doc: your brand tone, vocabulary, avoid-list, and 3 example sentences',
      'Build a Notion brief template: component name, use case, character limit, context',
      'Paste brief + Voice Doc into Claude → get 3 on-brand variants in 10 minutes',
      'Pick the best, refine once. Save the prompt as a reusable template for that component type',
    ],
    prompt: `You are a senior content designer for [Company].

BRAND VOICE:
[paste your 200-word voice doc]

TASK: Write 3 variants of [component] copy for [use case].
USER CONTEXT: [what the user just did / is about to do]
CONSTRAINTS: Max [X] chars. Active voice. No jargon. No exclamation marks.

For each variant: the copy + one sentence explaining the strategic choice behind it.`,
  },

  'Editing & stakeholder iterations': {
    currentHrs: 4, aiHrs: 1,
    systemName: 'Feedback Triage Pipeline',
    toolStack: ['Claude', 'Notion (decision log)', 'Loom (async reviews)'],
    setupTime: '1 hr once',
    win: 'Stop manually translating vague feedback into copy decisions. Build a system that takes raw stakeholder input, maps it to specific copy changes, and outputs a tracked decision log — automatically.',
    blueprint: [
      'Create a Notion "Feedback Log" table with fields: feedback text, copy version, decision, revised output',
      'When feedback arrives, paste it + current copy into Claude',
      'Get back: categorized changes, rationale, and a clean revised version',
      'Share the decision log with stakeholders — cuts follow-up rounds from 3 to 1',
    ],
    prompt: `CURRENT COPY:
[paste current copy]

STAKEHOLDER FEEDBACK:
[paste raw feedback verbatim]

For each piece of feedback:
1. Categorize as: APPLY DIRECTLY / APPLY WITH ADJUSTMENT / PUSH BACK (with rationale)
2. Show: old copy → new copy change
3. Flag anything that conflicts with good UX writing principles

Output: (a) a decision rationale table, (b) the clean revised copy at the end.`,
  },

  'Research & discovery': {
    currentHrs: 5, aiHrs: 1,
    systemName: 'Research-to-Brief Pipeline',
    toolStack: ['Perplexity (live research)', 'Claude (synthesis)', 'Notion (brief database)'],
    setupTime: '1.5 hrs once',
    win: 'Turn raw research inputs into a structured content brief in 30 minutes instead of a full day. Build a pipeline: dump quotes, screenshots, and data in — get a strategic brief out.',
    blueprint: [
      'Create a Notion "Research Intake" template with fixed fields: user quotes, competitor notes, analytics',
      'Use Perplexity for live competitive research — ask "what are users saying about X in [category]"',
      'Feed all inputs into Claude with your synthesis template',
      'Brief auto-populates → review takes 15 minutes instead of writing from scratch',
    ],
    prompt: `RESEARCH INPUTS:
User quotes: [paste verbatim quotes]
Competitor observations: [paste notes]
Analytics signals: [paste data points]

Synthesize into a content strategy brief:
1. Top 3 user pain points — use their exact language, not paraphrasing
2. The gap: what competitors say vs. what users actually need
3. Recommended content angle with one-sentence rationale
4. 3 copy hypotheses to test (specific, falsifiable)
5. The avoid list: what NOT to say because it's already everywhere`,
  },

  'Documentation & handoffs': {
    currentHrs: 3, aiHrs: 0.5,
    systemName: 'Auto-Doc Generator',
    toolStack: ['Claude', 'Notion or Confluence', 'Figma (design context)'],
    setupTime: '1 hr once',
    win: 'Stop writing documentation from scratch after every sprint. Build a template that turns finalized copy into a complete component doc — usage rules, do/don\'ts, edge cases — in one pass.',
    blueprint: [
      'Create a "Component Doc" template (fields: name, use case, all copy variants, rules, examples, edge cases)',
      'After sign-off, paste finalized copy + design context into Claude',
      'Claude populates every field in the template automatically',
      'Review takes 10 minutes. Publish directly to Notion/Confluence',
    ],
    prompt: `COMPONENT: [name]
FINALIZED COPY: [paste all approved variants]
DESIGN CONTEXT: [what the component does, where it lives in the product]
BRAND VOICE: [2–3 adjectives]

Generate a complete component documentation entry:
- Component name + one-line description
- When to use / when NOT to use
- All copy variants with character counts
- Do / Don't examples (3 of each)
- Edge case copy: empty state, error state, loading state
- Localization flags (anything culture-specific or hard to translate)`,
  },

  'Meetings & async comms': {
    currentHrs: 3, aiHrs: 1,
    systemName: 'Meeting Intelligence Layer',
    toolStack: ['Otter.ai (transcription)', 'Claude (extraction)', 'Slack or Notion (distribution)'],
    setupTime: '30 min once',
    win: 'Turn every meeting into a structured content decision log in under 5 minutes. Otter records, Claude extracts — you paste the summary to Slack and move on.',
    blueprint: [
      'Install Otter.ai (free tier works) — auto-joins your Google Meet/Zoom calls',
      'After meeting: export transcript → paste into Claude',
      'Claude outputs: decisions made, content tasks with owners, open questions, copy changes requested',
      'Paste the 3-sentence Slack summary. Total time: 4 minutes',
    ],
    prompt: `MEETING TRANSCRIPT:
[paste full transcript]

Extract and structure:
1. DECISIONS MADE — each as a one-sentence statement
2. CONTENT TASKS — task | owner | deadline if mentioned
3. COPY CHANGES REQUESTED — specific items that need rewriting
4. OPEN QUESTIONS — needs follow-up before work continues

Then: write a 3-sentence Slack update a non-attendee can fully understand in 30 seconds.`,
  },

  'Getting & giving feedback': {
    currentHrs: 3, aiHrs: 0.75,
    systemName: 'Content Quality Gate',
    toolStack: ['Claude', 'Notion (quality checklist)', 'Loom (async video feedback)'],
    setupTime: '1 hr once',
    win: 'Build a pre-review layer that catches 80% of issues before copy reaches a human. Every piece goes through an automated quality gate — you only escalate the decisions that need a human.',
    blueprint: [
      'Build a "Quality Checklist" in Notion: voice match, clarity, action clarity, length, accessibility',
      'Before sharing any copy, run it through Claude with your checklist as the evaluation rubric',
      'Get a scored review with line-level fixes for anything below threshold',
      'Human review now focuses only on strategy — not typos or tone drift',
    ],
    prompt: `COPY TO REVIEW:
[paste copy]

SCORE on each criterion (1–5 with one-sentence note):
1. Voice match — does it sound like [Brand], not generic SaaS?
2. Clarity — would someone unfamiliar with the product understand this?
3. Action clarity — is the next step completely unambiguous?
4. Economy — is every word earning its place?
5. Inclusivity — no jargon, idioms, or cultural assumptions?

For any score below 4: show the exact revised version, not just notes.
Final verdict: SHIP / REVISE / REWRITE`,
  },

  'Content audits & inventories': {
    currentHrs: 4, aiHrs: 0.5,
    systemName: 'Living Content Inventory',
    toolStack: ['Claude (batch scoring)', 'Airtable (living inventory)', 'Google Sheets (bulk import)'],
    setupTime: '2 hrs once',
    win: 'Replace the annual content audit with a living inventory that runs continuously. Batch-score your copy against brand and UX standards — always know what to fix first.',
    blueprint: [
      'Export your product copy into Airtable with fields: location, copy text, component type, last reviewed',
      'Create a scoring template: clarity, voice fit, UX quality, freshness',
      'Batch-process copy through Claude in groups of 20 — get a scored table back',
      'Sort by lowest score → fix the bottom 10% first. Schedule quarterly re-review',
    ],
    prompt: `CONTENT BATCH FOR AUDIT:
[paste 10–20 copy strings, one per line, with component name]

AUDIT CRITERIA — score each 1–5:
- Clarity: Is the message immediately clear?
- Voice: Does it match [Brand] tone (not generic)?
- Action: Does it drive the right user behavior?
- Freshness: Does it still reflect how the product works?

Output as a table: Copy | Clarity | Voice | Action | Freshness | Priority Fix
Flag the bottom 3 with a specific rewrite recommendation.`,
  },

  'Learning new tools': {
    currentHrs: 2, aiHrs: 0.5,
    systemName: 'Personal AI Learning Stack',
    toolStack: ['Claude (role-specific tutor)', 'Notion or Obsidian (knowledge base)', 'YouTube (workflow demos)'],
    setupTime: '1 hr once',
    win: 'Stop learning AI tools the generic way. Build a personal knowledge base filtered through your role — so every hour of learning maps directly to something you can ship this week.',
    blueprint: [
      'Create an "AI Toolkit" page in Notion with one entry per tool: what it does, your top 3 prompts, when to use it',
      'For each new tool: ask Claude for a content-designer-specific use case map (not the generic tutorial)',
      'Document what works → build a personal prompt library with version history',
      'Review and prune monthly — remove tools you haven\'t used in 30 days',
    ],
    prompt: `I am a [role] primarily working on: [list 3 main work types — e.g. UI copy, content strategy, design systems].

I am learning [tool name].

Teach me specifically for my role:
1. The 3 use cases where this tool saves the most time FOR CONTENT DESIGNERS (not generic)
2. A workflow I can run in the next 30 minutes that produces a real work output
3. The single prompt or template that delivers the most value immediately
4. What NOT to use this tool for — where a different tool is better
5. How this fits into a content design system (not just one-off use)`,
  },
};

// ─── Bottleneck systems ───────────────────────────────────────

const BOTTLENECK_SOLUTIONS = {
  'Getting first drafts out faster': {
    systemName: 'The Copy Brief System',
    headline: 'Speed comes from a system, not trying harder',
    body: 'The block isn\'t creativity — it\'s starting from zero every time. The fix is a "Brief → Copy" pipeline: a standard input template (brief, voice doc, constraints) that feeds Claude with enough context to produce 3 usable variants. First draft time: 2 hours → 15 minutes. You spend your time on strategy, not generation.',
    action: 'This week: write a 200-word Voice Doc for your brand. Test it as a Claude system prompt on your next 3 real copy requests. You\'ll know it works when you stop editing for tone.',
    tools: ['Claude', 'Notion (brief template)', 'Voice Doc as system prompt'],
  },
  'Surviving endless feedback cycles': {
    systemName: 'The Feedback Decision Log',
    headline: 'Fewer revision rounds starts with clearer decisions',
    body: 'Most revision cycles aren\'t caused by bad copy — they\'re caused by unresolved decision-making disguised as feedback. The fix is a decision log: every piece of feedback gets categorized (apply / adjust / push back), documented, and signed off. Stakeholders stop reopening closed decisions.',
    action: 'This week: before your next review, build a Notion table with three columns — Feedback, Decision, Revised Copy. Share it instead of sending updated files. One table kills three rounds of back-and-forth.',
    tools: ['Claude (change mapper)', 'Notion (decision log)', 'Loom (async explainer videos)'],
  },
  'Proving the value of content design': {
    systemName: 'The Impact Story System',
    headline: 'You can\'t prove value you haven\'t tracked',
    body: 'The best content designers build a running "before/after" log: copy changes with the metric that moved. AI makes this fast — Claude can help you structure case studies from your own Slack threads, Figma comments, and analytics data. You\'re not manufacturing evidence; you\'re systematizing what already happened.',
    action: 'This week: pick your last shipped project. Find one metric that changed (task completion, support tickets, conversion). Ask Claude to help you turn it into a 5-slide impact story.',
    tools: ['Claude (story builder)', 'Notion (case study template)', 'Figma (before/after visuals)'],
  },
  'Integrating AI without losing my voice': {
    systemName: 'The Voice Doc System',
    headline: 'Generic AI output is a prompt problem, not an AI problem',
    body: 'When AI sounds generic, it\'s because it received generic instructions. The fix is a Voice Doc: a 200-word brand guide — tone, vocabulary, avoid-list, example sentences — that you paste as a system prompt into every AI session. Once it\'s built, every output sounds like you. This is the single highest-leverage thing you can build.',
    action: 'This week: write your Voice Doc. Format: brand personality (3 words), how we sound (3 sentences), vocabulary we use (5 words), vocabulary we avoid (5 words), 2 example sentences that nail it.',
    tools: ['Claude (drafting + testing voice)', 'Notion (Voice Doc storage)', 'Your existing copy (training data)'],
  },
  'Scaling output without burning out': {
    systemName: 'The Content Operating System',
    headline: 'Scaling means eliminating repetitive decisions, not working more hours',
    body: 'Every time you start a new piece of work and make the same decisions you\'ve made before — that\'s a system problem. The fix: identify your 5 most common work types and build a brief template + prompt chain for each. You stop reinventing the process and start executing at speed.',
    action: 'This week: list your 5 most repetitive copy tasks. For each, write: standard inputs, standard constraints, and one Claude prompt that handles the generation. That\'s your Content OS v1.',
    tools: ['Claude (generation engine)', 'Notion (brief templates + prompt library)', 'Airtable (work tracker)'],
  },
};

// ─── Role advice ──────────────────────────────────────────────

const ROLE_ADVICE = {
  'UX Writer / Content Designer': {
    focus: 'Your highest-leverage system is a Copy Generation Engine tied to a Voice Doc. Once built, you produce on-brand copy at 4× speed without sacrificing quality.',
    topSystems: ['Copy Generation Engine', 'Feedback Triage Pipeline', 'Content Quality Gate'],
    topTools: ['Claude (copy + feedback)', 'Notion (brief + doc system)', 'Figma AI (design handoff)', 'Otter.ai (meeting notes)'],
    salaryBase: 110000,
    salaryAI: 172000,
    companies: ['Google ($138K–$202K)', 'Stripe ($188K–$282K)', 'Roblox ($192K–$229K)'],
  },
  'Content Strategist': {
    focus: 'Your highest-leverage system is a Research-to-Brief Pipeline. You can run more projects in parallel when research synthesis stops being a bottleneck.',
    topSystems: ['Research-to-Brief Pipeline', 'Living Content Inventory', 'Meeting Intelligence Layer'],
    topTools: ['Perplexity (research)', 'Claude (synthesis + strategy)', 'Notion (content database)', 'Airtable (content ops)'],
    salaryBase: 115000,
    salaryAI: 180000,
    companies: ['Google ($150K–$220K)', 'Meta ($175K–$260K)', 'Airbnb ($160K–$240K)'],
  },
  'AI Content Developer': {
    focus: 'Your highest-leverage system is a fully automated content pipeline. You\'re not just using AI — you\'re building the infrastructure other content designers run on.',
    topSystems: ['Auto-Doc Generator', 'Living Content Inventory', 'Copy Generation Engine'],
    topTools: ['Claude API (pipelines)', 'n8n or Make.com (automation)', 'Airtable (content ops)', 'Notion AI (docs)'],
    salaryBase: 130000,
    salaryAI: 220000,
    companies: ['OpenAI ($200K–$350K)', 'Anthropic ($200K–$400K)', 'AI-native startups ($160K–$280K)'],
  },
};

// ─── Main generator ───────────────────────────────────────────

function generateReport(data) {
  const {
    firstName, email,
    role, jobTitle,
    timeAreas = [], timeOther,
    aiUsage = [], aiOther,
    bottleneck, bottleneckOther,
  } = data;

  const name        = firstName || 'there';
  const displayRole = role || 'Content Professional';
  const roleData    = ROLE_ADVICE[role] || ROLE_ADVICE['UX Writer / Content Designer'];

  // Build opportunity list from selected time sinks
  const opportunities = timeAreas
    .filter(t => TIME_SINK_DATA[t])
    .map(t => ({ area: t, ...TIME_SINK_DATA[t] }));

  if (timeOther) {
    opportunities.push({
      area: `Other: ${timeOther}`,
      currentHrs: 3, aiHrs: 1,
      systemName: 'Custom Workflow System',
      toolStack: ['Claude', 'Notion'],
      setupTime: '1–2 hrs once',
      win: `Build a repeatable system for this task. Describe your current process to Claude and ask it to design a step-by-step AI-assisted workflow you can run every time.`,
      blueprint: [
        `Document your current process: inputs, steps, outputs`,
        `Share the process with Claude and ask for an AI-assisted version`,
        `Test on 3 real examples and refine`,
        `Save the prompt chain as a reusable template`,
      ],
      prompt: `I currently do this task manually: ${timeOther}\n\nHere is my current process step by step:\n[describe your process]\n\nDesign an AI-assisted workflow that:\n1. Cuts the time by at least 50%\n2. Produces consistent quality output\n3. Requires minimal setup per use\n\nFor each step, tell me: what I do, what AI does, what tool to use.`,
    });
  }

  // Hours calculation
  const totalCurrentHrs  = opportunities.reduce((s, o) => s + o.currentHrs, 0);
  const totalAiHrs       = opportunities.reduce((s, o) => s + o.aiHrs, 0);
  const weeklyHoursSaved = Math.round(totalCurrentHrs - totalAiHrs);
  const annualHoursSaved = weeklyHoursSaved * 48;

  // Salary data
  const { salaryBase, salaryAI } = roleData;
  const salaryDelta = salaryAI - salaryBase;

  // AI proficiency level
  const activeAiUse = (aiUsage).filter(a =>
    !['Not using AI regularly yet', 'Just experimenting occasionally'].includes(a)
  );
  let aiLevel = 'Beginner';
  if (activeAiUse.length >= 4) aiLevel = 'Advanced';
  else if (activeAiUse.length >= 2) aiLevel = 'Intermediate';

  // Top 3 highest-impact systems (by hours saved)
  const top3 = [...opportunities]
    .sort((a, b) => (b.currentHrs - b.aiHrs) - (a.currentHrs - a.aiHrs))
    .slice(0, 3);

  // Bottleneck solution
  const btKey      = (bottleneck === 'Other') ? null : bottleneck;
  const btSolution = BOTTLENECK_SOLUTIONS[btKey] || {
    systemName: 'Custom Bottleneck System',
    headline: 'Your bottleneck has a system solution',
    body: `For "${bottleneckOther || bottleneck}" — the fix is to build a repeatable system specifically for this task. Start by describing your current process to Claude and asking it to design a faster, AI-assisted version.`,
    action: 'This week: describe your bottleneck to Claude and ask it to design a step-by-step AI workflow that solves it.',
    tools: ['Claude', 'Notion'],
  };

  return {
    name, email, displayRole, jobTitle,
    aiLevel, aiUsage, aiOther,
    opportunities, top3,
    weeklyHoursSaved, annualHoursSaved,
    totalCurrentHrs, totalAiHrs,
    salaryBase, salaryAI, salaryDelta,
    roleData, btSolution,
    generatedAt: new Date().toISOString(),
  };
}

module.exports = { generateReport };
