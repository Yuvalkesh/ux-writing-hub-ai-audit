require('dotenv').config({ path: '.env.local' });
const express = require('express');
const path    = require('path');

const { generateReport } = require('./lib/reportGenerator');
const { sendEmails }     = require('./lib/emailSender');

const app  = express();
const PORT = process.env.PORT || 3001;

const AC_URL     = process.env.ACTIVECAMPAIGN_URL || 'https://uxwritinghub.api-us1.com';
const AC_KEY     = process.env.ACTIVECAMPAIGN_API_KEY;
const AC_LIST_ID = 33;
const AC_TAGS    = ['ai-workflow-audit-lead', 'ai-content-design-workshop'];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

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

async function tagContact(email, firstName) {
  const syncRes = await ac('POST', '/contact/sync', { contact: { email, firstName: firstName || '' } });
  const id = syncRes.contact?.id;
  if (!id) throw new Error('No contact ID');
  await ac('POST', '/contactLists', { contactList: { list: AC_LIST_ID, contact: id, status: 1 } });
  const tagIds = await Promise.all(AC_TAGS.map(getOrCreateTag));
  await Promise.all(tagIds.map(tagId => ac('POST', '/contactTags', { contactTag: { contact: id, tag: tagId } })));
}

// ── Main submit endpoint ──
app.post('/api/submit', async (req, res) => {
  try {
    const { firstName, email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // 1. Generate personalized report
    const report    = generateReport(req.body);
    const encoded   = Buffer.from(JSON.stringify(report)).toString('base64');
    const baseUrl   = `${req.protocol}://${req.get('host')}`;
    const reportUrl = `${baseUrl}/report.html?d=${encodeURIComponent(encoded)}`;

    // 2. ActiveCampaign — sync contact + tag (non-blocking)
    tagContact(email, firstName).catch(e => console.error('AC error:', e.message));

    // 3. Send emails
    await sendEmails(report, reportUrl);

    console.log(`\n🎯  New lead: ${firstName || ''} <${email}> | Level: ${report.aiLevel} | ${report.weeklyHoursSaved}h/week saved\n`);

    res.json({ success: true, reportUrl });

  } catch (err) {
    console.error('Submit error:', err.message);
    res.status(500).json({ error: 'Submission failed. Please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`\n✍  AI Workflow Audit → http://localhost:${PORT}`);
  console.log(`   Email sending: ${process.env.RESEND_API_KEY ? '✅ configured' : '⚠️  not configured (set RESEND_API_KEY in .env.local)'}\n`);
});
