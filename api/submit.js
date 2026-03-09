require('dotenv').config({ path: require('path').join(__dirname, '..', '.env.local') });

const { generateReport } = require('../lib/reportGenerator');
const { sendEmails }     = require('../lib/emailSender');

const AC_URL     = process.env.ACTIVECAMPAIGN_URL;
const AC_KEY     = process.env.ACTIVECAMPAIGN_API_KEY;
const AC_LIST_ID = 33;
const AC_TAGS    = ['ai-workflow-audit-lead', 'ai-content-design-workshop'];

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

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = req.body;
    const { firstName, email } = body;

    if (!email) return res.status(400).json({ error: 'Email is required' });

    // 1. Generate personalized report
    const report = generateReport(body);

    // 2. Encode report as base64 in URL (no database needed — fully serverless)
    const encoded   = Buffer.from(JSON.stringify(report)).toString('base64');
    const proto     = req.headers['x-forwarded-proto'] || 'https';
    const host      = req.headers.host;
    const reportUrl = `${proto}://${host}/report.html?d=${encodeURIComponent(encoded)}`;

    // 3. ActiveCampaign — sync contact + tag (non-blocking)
    tagContact(email, firstName).catch(e => console.error('AC error:', e.message));

    // 4. Emails
    sendEmails(report, reportUrl).catch(e => console.error('Email error:', e.message));

    // 6. Return report URL immediately
    res.status(200).json({ success: true, reportUrl });

  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: 'Submission failed. Please try again.' });
  }
};
