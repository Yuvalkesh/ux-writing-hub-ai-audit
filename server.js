require('dotenv').config({ path: '.env.local' });
const express = require('express');
const path    = require('path');
const crypto  = require('crypto');
const fs      = require('fs');

const { generateReport } = require('./lib/reportGenerator');
const { sendEmails }     = require('./lib/emailSender');

const app  = express();
const PORT = process.env.PORT || 3001;

const AC_URL     = process.env.ACTIVECAMPAIGN_URL || 'https://uxwritinghub.api-us1.com';
const AC_KEY     = process.env.ACTIVECAMPAIGN_API_KEY;
const AC_LIST_ID = 33;
const AC_TAG     = 'ai-workflow-audit-lead';
const ADMIN_TAG  = 'ai-workflow-audit-admin';
const ADMIN_EMAIL = 'yuval.kesh@gmail.com';

// ── In-memory report store (also persisted to data/reports.json) ──
const DATA_FILE = path.join(__dirname, 'data', 'reports.json');
const reports   = loadReports();

function loadReports() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { return {}; }
}

function saveReports() {
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(reports, null, 2)); }
  catch (e) { console.error('Could not save reports:', e.message); }
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Serve report page at /r/:id ──
app.get('/r/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'report.html'));
});

// ── Get report data (for the report page to load) ──
app.get('/api/report/:id', (req, res) => {
  const report = reports[req.params.id];
  if (!report) return res.status(404).json({ error: 'Report not found' });
  res.json(report);
});

// ── ActiveCampaign helpers ──
async function ac(method, endpoint, body) {
  const res = await fetch(`${AC_URL}/api/3${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'Api-Token': AC_KEY },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`AC ${method} ${endpoint} → ${res.status}`);
  return res.json();
}

async function getOrCreateTag(name) {
  const s = await ac('GET', `/tags?search=${encodeURIComponent(name)}`);
  if (s.tags?.length) return s.tags[0].id;
  const r = await ac('POST', '/tags', { tag: { tag: name, tagType: 'contact' } });
  return r.tag.id;
}

async function setupContact(email, firstName, listId, tagName, note) {
  const syncRes = await ac('POST', '/contact/sync', { contact: { email, firstName: firstName || '' } });
  const id = syncRes.contact?.id;
  if (!id) throw new Error('No contact ID');
  await ac('POST', '/contactLists', { contactList: { list: listId, contact: id, status: 1 } });
  const tagId = await getOrCreateTag(tagName);
  await ac('POST', '/contactTags', { contactTag: { contact: id, tag: tagId } });
  if (note) await ac('POST', '/notes', { note: { note, reltype: 'Subscriber', relid: id } });
  return id;
}

// ── Main submit endpoint ──
app.post('/api/submit', async (req, res) => {
  try {
    const { firstName, email, role, jobTitle, timeAreas, timeOther, aiUsage, aiOther, bottleneck, bottleneckOther } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // 1. Generate personalized report
    const report = generateReport(req.body);
    const reportId = crypto.randomUUID();
    reports[reportId] = report;
    saveReports();

    const baseUrl   = `${req.protocol}://${req.get('host')}`;
    const reportUrl = `${baseUrl}/r/${reportId}`;

    // 2. Build AC note
    const timeList = [...(timeAreas || []), timeOther ? `Other: ${timeOther}` : ''].filter(Boolean).join(', ');
    const aiList   = [...(aiUsage   || []), aiOther   ? `Other: ${aiOther}`   : ''].filter(Boolean).join(', ');
    const btVal    = bottleneck === 'Other' && bottleneckOther ? `Other: ${bottleneckOther}` : bottleneck;

    const acNote = [
      `AI Workflow Audit — ${new Date().toISOString().split('T')[0]}`,
      `Report: ${reportUrl}`,
      `Role: ${role || '?'}${jobTitle ? ` (${jobTitle})` : ''}`,
      `AI level: ${report.aiLevel}`,
      `Hours saved/week: ${report.weeklyHoursSaved}`,
      `Time sinks: ${timeList}`,
      `AI usage: ${aiList}`,
      `Bottleneck: ${btVal}`,
    ].join('\n');

    // 3. Sync lead in AC
    await setupContact(email, firstName, AC_LIST_ID, AC_TAG, acNote);

    // 4. Sync admin contact + note
    try {
      await setupContact(ADMIN_EMAIL, 'Yuval', AC_LIST_ID, ADMIN_TAG,
        `New audit lead: ${firstName || ''} <${email}>\n${acNote}`
      );
    } catch (e) { console.warn('Admin AC sync failed (non-fatal):', e.message); }

    // 5. Send emails
    await sendEmails(report, reportUrl);

    // 6. Console log
    console.log(`\n🎯  New lead: ${firstName || ''} <${email}>`);
    console.log(`    Role: ${role}${jobTitle ? ` — ${jobTitle}` : ''} | Level: ${report.aiLevel}`);
    console.log(`    Hours saved: ${report.weeklyHoursSaved}/week | Report: ${reportUrl}\n`);

    res.json({ success: true, reportUrl, reportId });

  } catch (err) {
    console.error('Submit error:', err.message);
    res.status(500).json({ error: 'Submission failed. Please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`\n✍  AI Workflow Audit → http://localhost:${PORT}`);
  console.log(`   Email sending: ${process.env.GMAIL_APP_PASSWORD ? '✅ configured' : '⚠️  not configured (set GMAIL_APP_PASSWORD in .env.local)'}\n`);
});
