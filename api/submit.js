require('dotenv').config({ path: require('path').join(__dirname, '..', '.env.local') });

const { generateReport } = require('../lib/reportGenerator');
const { sendEmails }     = require('../lib/emailSender');

const AC_URL     = process.env.ACTIVECAMPAIGN_URL;
const AC_KEY     = process.env.ACTIVECAMPAIGN_API_KEY;
const AC_LIST_ID = 33;
const AC_TAG     = 'ai-workflow-audit-lead';
const ADMIN_TAG  = 'ai-workflow-audit-admin';
const ADMIN_EMAIL = 'yuval.kesh@gmail.com';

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
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = req.body;
    const { firstName, email, role, jobTitle, timeAreas, timeOther, aiUsage, aiOther, bottleneck, bottleneckOther } = body;

    if (!email) return res.status(400).json({ error: 'Email is required' });

    // 1. Generate personalized report
    const report = generateReport(body);

    // 2. Encode report as base64 in URL (no database needed — fully serverless)
    const encoded    = Buffer.from(JSON.stringify(report)).toString('base64');
    const proto      = req.headers['x-forwarded-proto'] || 'https';
    const host       = req.headers.host;
    const reportUrl  = `${proto}://${host}/report.html?d=${encodeURIComponent(encoded)}`;

    // 3. Build AC note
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

    // 4. ActiveCampaign (non-blocking — don't fail form if AC is slow)
    Promise.all([
      setupContact(email, firstName, AC_LIST_ID, AC_TAG, acNote),
      setupContact(ADMIN_EMAIL, 'Yuval', AC_LIST_ID, ADMIN_TAG, `New audit lead: ${firstName || ''} <${email}>\n${acNote}`),
    ]).catch(e => console.error('AC error:', e.message));

    // 5. Emails
    sendEmails(report, reportUrl).catch(e => console.error('Email error:', e.message));

    // 6. Return report URL immediately
    res.status(200).json({ success: true, reportUrl });

  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: 'Submission failed. Please try again.' });
  }
};
