// ── AI opportunity data per time sink ──
const TIME_SINK_DATA = {
  'Writing first drafts': {
    currentHrs: 6, aiHrs: 1.5,
    tool: 'Claude',
    win: 'Use a custom UX copy prompt with your brand voice. Generate 3 variants in 10 minutes instead of 2 hours — then refine.',
    prompt: 'Act as a senior UX writer for [Company]. Voice: [adjectives]. Write 3 microcopy variants for [component] in [use case]. Max [X] chars each. Prioritize clarity over cleverness.',
  },
  'Editing & stakeholder iterations': {
    currentHrs: 4, aiHrs: 1,
    tool: 'Claude',
    win: 'Paste stakeholder feedback + your current copy → ask AI to apply all changes at once. Cuts revision rounds from 5 to 2.',
    prompt: 'Here is my current copy: [copy]. Here is the stakeholder feedback: [feedback]. Apply all changes while preserving brand voice. Show before/after for each change.',
  },
  'Research & discovery': {
    currentHrs: 5, aiHrs: 1,
    tool: 'Perplexity + Claude',
    win: 'Feed user interview transcripts and competitive screenshots into Claude. Get a structured research brief in 30 minutes instead of a full day.',
    prompt: 'Analyze these user quotes: [quotes]. Extract: (1) top 3 pain points, (2) exact language users use, (3) unmet needs. Format as a one-pager brief.',
  },
  'Documentation & handoffs': {
    currentHrs: 3, aiHrs: 0.5,
    tool: 'Claude',
    win: 'Paste your finalized copy + context → AI generates structured component docs, usage guidelines, and handoff notes automatically.',
    prompt: 'I\'m handing off this UX copy to engineering: [copy]. Component context: [context]. Generate: component name, usage rules, do/don\'t examples, edge cases, character limits.',
  },
  'Meetings & async comms': {
    currentHrs: 3, aiHrs: 1,
    tool: 'Otter.ai + Claude',
    win: 'Record every meeting → auto-transcribe → paste into Claude for action items, decisions, and a 3-sentence async update. Prep time: 5 minutes.',
    prompt: 'Here is a meeting transcript: [transcript]. Extract: (1) decisions made, (2) action items with owners, (3) open questions. Write a 3-sentence async Slack update.',
  },
  'Getting & giving feedback': {
    currentHrs: 3, aiHrs: 0.75,
    tool: 'Claude',
    win: 'Build an AI feedback pre-screener. Copy goes through AI review against your guidelines before it reaches a human — saves 2 rounds of back-and-forth.',
    prompt: 'Review this UX copy against our guidelines: [guidelines]. Flag: (1) tone violations, (2) clarity issues, (3) length problems. Score 1-10 with specific edits.',
  },
  'Content audits & inventories': {
    currentHrs: 4, aiHrs: 0.5,
    tool: 'Claude + spreadsheet',
    win: 'Dump your copy into Claude with audit criteria. Get a categorized, scored inventory in 45 minutes instead of 2 days.',
    prompt: 'Audit this copy inventory: [copy list]. For each item score: clarity (1-5), tone match (1-5), length (ok/too long/too short). Flag the bottom 20% for rewrite.',
  },
  'Learning new tools': {
    currentHrs: 2, aiHrs: 0.5,
    tool: 'Claude',
    win: 'Ask Claude to create a personalized learning plan for any tool — in the context of UX writing specifically. Cut ramp time by 60%.',
    prompt: 'I\'m a UX writer learning [tool]. Teach me the 5 things I need to know as a content person. Skip the developer stuff. Give me practical workflows I can use this week.',
  },
};

// ── Bottleneck solutions ──
const BOTTLENECK_SOLUTIONS = {
  'Getting first drafts out faster': {
    headline: 'Your Writing Speed Problem Has a System Fix',
    body: 'The issue isn\'t creativity — it\'s not having a prompt library. Build 5 reusable prompts tuned to your brand and the most common copy types you write. First draft time drops from 2 hours to 20 minutes.',
    action: 'This week: write one custom prompt for your highest-volume copy type and run it on 3 real pieces.',
  },
  'Surviving endless feedback cycles': {
    headline: 'Stakeholder Feedback Is Eating Your Week',
    body: 'Most revision cycles are caused by misaligned expectations, not bad copy. Use AI to pre-validate copy against stakeholder goals before sharing. Fewer surprises = fewer rounds.',
    action: 'This week: before your next review, paste the brief + your copy into Claude and ask "what will stakeholders push back on and why?"',
  },
  'Proving the value of content design': {
    headline: 'AI Can Help You Build the Business Case',
    body: 'The best way to prove content\'s value is with before/after data and a clear narrative. Use AI to help you structure case studies, quantify copy changes, and build impact decks faster.',
    action: 'This week: take your last shipped project and ask Claude to help you build a 5-slide impact story from it.',
  },
  'Integrating AI without losing my voice': {
    headline: 'The Voice Problem Is a Prompt Problem',
    body: 'Generic AI output comes from generic prompts. Build a "voice document" — your brand principles, vocabulary, avoid list, and tone examples — and inject it into every prompt. Suddenly AI sounds like you.',
    action: 'This week: write a 200-word voice document for your brand and test it as a system prompt.',
  },
  'Scaling output without burning out': {
    headline: 'You Need a Personal Content Operating System',
    body: 'Scaling isn\'t about working more — it\'s about eliminating repetitive decisions. Build templates and prompt chains for your 5 most common work types so you stop reinventing the wheel every project.',
    action: 'This week: identify your 2 most repetitive tasks and build one AI-assisted template for each.',
  },
};

// ── Role-specific advice ──
const ROLE_ADVICE = {
  'UX Writer / Content Designer': {
    focus: 'Your biggest AI leverage is in copy generation speed and consistency across components.',
    topTools: ['Claude (copy generation)', 'Figma AI (design handoff)', 'Grammarly (tone checking)'],
    salaryBase: 110000,
    salaryAI: 172000,
    companies: ['Google ($138K–$202K)', 'Stripe ($188K–$282K)', 'Roblox ($192K–$229K)'],
  },
  'Content Strategist': {
    focus: 'Your biggest AI leverage is in research synthesis and framework development at scale.',
    topTools: ['Perplexity (research)', 'Claude (synthesis)', 'Notion AI (docs)'],
    salaryBase: 115000,
    salaryAI: 180000,
    companies: ['Google ($150K–$220K)', 'Meta ($175K–$260K)', 'Airbnb ($160K–$240K)'],
  },
  'AI Content Developer': {
    focus: 'Your leverage is in building reusable prompt systems and automated content pipelines.',
    topTools: ['Claude API (pipelines)', 'n8n (automation)', 'Make.com (workflows)'],
    salaryBase: 130000,
    salaryAI: 220000,
    companies: ['OpenAI ($200K–$350K)', 'Anthropic ($200K–$400K)', 'Any AI-native company'],
  },
};

// ── Main report generator ──
function generateReport(data) {
  const {
    firstName, email,
    role, jobTitle,
    timeAreas = [], timeOther,
    aiUsage = [], aiOther,
    bottleneck, bottleneckOther,
  } = data;

  const name = firstName || 'there';
  const displayRole = role || 'Content Professional';
  const roleData = ROLE_ADVICE[role] || ROLE_ADVICE['UX Writer / Content Designer'];

  // Calculate hours saved
  const opportunities = timeAreas
    .filter(t => TIME_SINK_DATA[t])
    .map(t => ({ area: t, ...TIME_SINK_DATA[t] }));

  // Add "Other" time sink if provided
  if (timeOther) {
    opportunities.push({
      area: `Other: ${timeOther}`,
      currentHrs: 3, aiHrs: 1,
      tool: 'Claude',
      win: `Use AI to handle this task — describe your process to Claude and ask it to create a reusable workflow.`,
      prompt: `I currently spend time on: ${timeOther}. Help me build an AI-assisted workflow to do this faster and more consistently.`,
    });
  }

  const totalCurrentHrs = opportunities.reduce((s, o) => s + o.currentHrs, 0);
  const totalAiHrs      = opportunities.reduce((s, o) => s + o.aiHrs, 0);
  const weeklyHoursSaved = Math.round(totalCurrentHrs - totalAiHrs);
  const annualHoursSaved = weeklyHoursSaved * 48; // 48 working weeks

  // Salary delta
  const salaryBase  = roleData.salaryBase;
  const salaryAI    = roleData.salaryAI;
  const salaryDelta = salaryAI - salaryBase;

  // AI proficiency label
  const aiToolsUsed = aiUsage.filter(a => !['Not using AI regularly yet', 'Just experimenting occasionally'].includes(a));
  let aiLevel = 'Beginner';
  if (aiToolsUsed.length >= 4) aiLevel = 'Advanced';
  else if (aiToolsUsed.length >= 2) aiLevel = 'Intermediate';

  // Top 3 wins (highest savings first)
  const top3 = [...opportunities].sort((a, b) => (b.currentHrs - b.aiHrs) - (a.currentHrs - a.aiHrs)).slice(0, 3);

  // Bottleneck solution
  const btKey = bottleneck === 'Other' ? null : bottleneck;
  const btSolution = BOTTLENECK_SOLUTIONS[btKey] || {
    headline: 'Your Bottleneck Has an AI Solution',
    body: `Based on what you described — "${bottleneckOther || bottleneck}" — the fix is to build a repeatable AI workflow for this specific task. Start with one prompt, run it 10 times, refine.`,
    action: 'This week: describe your bottleneck to Claude and ask it to design a step-by-step AI workflow for you.',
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
