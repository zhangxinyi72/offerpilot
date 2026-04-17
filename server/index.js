require('dotenv').config();

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');

const app = express();
const port = process.env.PORT || 2727;
const projectRoot = path.resolve(__dirname, '..');
const dataRoot = path.join(__dirname, 'data');
const storeFile = path.join(dataRoot, 'app-db.json');
function readProviderSecret(value) {
  const normalized = String(value || '').trim();
  const lower = normalized.toLowerCase();

  if (!normalized) return '';
  if (
    lower === 'hf_your_token_here' ||
    lower === 'your_huggingface_token' ||
    lower.includes('your-key') ||
    lower.includes('your_token') ||
    lower.includes('placeholder')
  ) {
    return '';
  }

  return normalized;
}

const HF_TOKEN = readProviderSecret(process.env.HF_TOKEN);
const HF_MODEL = String(process.env.HF_MODEL || 'Qwen/Qwen2.5-7B-Instruct').trim();

if (!HF_TOKEN) {
  console.warn('No Hugging Face token found. Add HF_TOKEN to enable /api/chat and AI helpers.');
}

function createStore() {
  return {
    users: [],
    sessions: [],
    userData: {},
    passwordResets: []
  };
}

function ensureStoreFile() {
  if (!fs.existsSync(dataRoot)) {
    fs.mkdirSync(dataRoot, { recursive: true });
  }

  if (!fs.existsSync(storeFile)) {
    fs.writeFileSync(storeFile, JSON.stringify(createStore(), null, 2));
  }
}

function readStore() {
  ensureStoreFile();

  try {
    const raw = fs.readFileSync(storeFile, 'utf8');
    const parsed = raw ? JSON.parse(raw) : {};

    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      userData: parsed.userData && typeof parsed.userData === 'object' ? parsed.userData : {},
      passwordResets: Array.isArray(parsed.passwordResets) ? parsed.passwordResets : []
    };
  } catch (error) {
    console.error('Failed to read store file, resetting it.', error);
    const fallback = createStore();
    fs.writeFileSync(storeFile, JSON.stringify(fallback, null, 2));
    return fallback;
  }
}

let store = readStore();

function writeStore() {
  ensureStoreFile();
  fs.writeFileSync(storeFile, JSON.stringify(store, null, 2));
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function createPasswordRecord(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPassword(password, salt);
  return { salt, hash };
}

function verifyPassword(password, user) {
  if (!user?.passwordSalt || !user?.passwordHash) return false;
  const hashed = hashPassword(password, user.passwordSalt);
  return crypto.timingSafeEqual(Buffer.from(hashed, 'hex'), Buffer.from(user.passwordHash, 'hex'));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

function createResetCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashResetCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

function cleanupPasswordResets() {
  const now = Date.now();
  store.passwordResets = (store.passwordResets || []).filter(entry => {
    return entry && entry.expiresAt && new Date(entry.expiresAt).getTime() > now;
  });
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date().toISOString();

  store.sessions = store.sessions.filter(session => session.userId !== userId);
  store.sessions.push({
    token,
    userId,
    createdAt: now,
    lastSeenAt: now
  });

  writeStore();

  return token;
}

function findSession(token) {
  if (!token) return null;
  return store.sessions.find(session => session.token === token) || null;
}

function getAuthToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function requireAuth(req, res, next) {
  const token = getAuthToken(req);
  const session = findSession(token);

  if (!session) {
    return res.status(401).json({ error: 'Please sign in first.' });
  }

  const user = store.users.find(entry => entry.id === session.userId);

  if (!user) {
    store.sessions = store.sessions.filter(entry => entry.token !== token);
    writeStore();
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }

  session.lastSeenAt = new Date().toISOString();
  writeStore();

  req.user = user;
  req.session = session;
  next();
}

app.use(express.json({ limit: '1mb' }));

app.use('/js', express.static(path.join(projectRoot, 'js')));
app.use('/styles', express.static(path.join(projectRoot, 'styles')));
app.use('/assets', express.static(path.join(projectRoot, 'assets')));

app.get('/styles.css', (_req, res) => {
  res.sendFile(path.join(projectRoot, 'styles.css'));
});

app.get('/script.js', (_req, res) => {
  res.sendFile(path.join(projectRoot, 'script.js'));
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(projectRoot, 'index.html'));
});

app.post('/api/auth/register', (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || '');

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  if (store.users.some(user => user.email === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordRecord = createPasswordRecord(password);
  const user = {
    id: uid('user'),
    name,
    email,
    passwordHash: passwordRecord.hash,
    passwordSalt: passwordRecord.salt,
    createdAt: new Date().toISOString()
  };

  store.users.push(user);
  const token = createSession(user.id);

  return res.status(201).json({
    token,
    user: sanitizeUser(user)
  });
});

app.post('/api/auth/login', (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = store.users.find(entry => entry.email === email);

  if (!user || !verifyPassword(password, user)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = createSession(user.id);

  return res.json({
    token,
    user: sanitizeUser(user)
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email.' });
  }

  cleanupPasswordResets();

  const user = store.users.find(entry => entry.email === email);

  if (!user) {
    return res.status(404).json({
      error: 'No account found for this email yet.'
    });
  }

  const code = createResetCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  store.passwordResets = (store.passwordResets || []).filter(entry => entry.userId !== user.id);
  store.passwordResets.push({
    id: uid('reset'),
    userId: user.id,
    email: user.email,
    codeHash: hashResetCode(code),
    expiresAt,
    createdAt: new Date().toISOString()
  });
  writeStore();

  return res.json({
    ok: true,
    message: 'Reset code prepared. In this local prototype, use the code shown below.',
    devResetCode: code,
    expiresAt
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const code = String(req.body?.code || '').trim();
  const password = String(req.body?.password || '');

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email.' });
  }

  if (!code || code.length < 6) {
    return res.status(400).json({ error: 'Please enter the 6-digit reset code.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  cleanupPasswordResets();

  const user = store.users.find(entry => entry.email === email);
  const resetEntry = (store.passwordResets || []).find(entry => entry.email === email);

  if (!user || !resetEntry) {
    return res.status(400).json({ error: 'Reset request not found. Please request a new code.' });
  }

  if (resetEntry.codeHash !== hashResetCode(code)) {
    return res.status(400).json({ error: 'Incorrect reset code.' });
  }

  const nextPassword = createPasswordRecord(password);
  user.passwordHash = nextPassword.hash;
  user.passwordSalt = nextPassword.salt;
  store.passwordResets = store.passwordResets.filter(entry => entry.id !== resetEntry.id);
  store.sessions = store.sessions.filter(entry => entry.userId !== user.id);
  writeStore();

  return res.json({
    ok: true,
    message: 'Password updated. Please sign in with your new password.'
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({
    user: sanitizeUser(req.user)
  });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  store.sessions = store.sessions.filter(session => session.token !== req.session.token);
  writeStore();

  return res.json({ ok: true });
});

app.get('/api/data', requireAuth, (req, res) => {
  return res.json({
    data: store.userData[req.user.id] || null
  });
});

app.put('/api/data', requireAuth, (req, res) => {
  const nextData = req.body?.data;

  if (!nextData || typeof nextData !== 'object' || Array.isArray(nextData)) {
    return res.status(400).json({ error: 'A valid tracker payload is required.' });
  }

  store.userData[req.user.id] = nextData;
  writeStore();

  return res.json({
    ok: true,
    savedAt: new Date().toISOString()
  });
});

function trimLongString(value, maxLength) {
  if (typeof value !== 'string') return value;
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}...`;
}

function sanitizeContext(context) {
  if (!context || typeof context !== 'object') return {};

  return {
    generatedAt: context.generatedAt || null,
    summary: context.summary || {},
    reminders: Array.isArray(context.reminders) ? context.reminders.slice(0, 8) : [],
    upcomingDeadlines: Array.isArray(context.upcomingDeadlines)
      ? context.upcomingDeadlines.slice(0, 8)
      : [],
    recentApplications: Array.isArray(context.recentApplications)
      ? context.recentApplications.slice(0, 12).map(appEntry => ({
          ...appEntry,
          nextStep: trimLongString(appEntry.nextStep, 180)
        }))
      : [],
    recentContacts: Array.isArray(context.recentContacts)
      ? context.recentContacts.slice(0, 6)
      : [],
    activeIdeas: Array.isArray(context.activeIdeas)
      ? context.activeIdeas.slice(0, 6).map(idea => ({
          ...idea,
          summary: trimLongString(idea.summary, 200),
          next: trimLongString(idea.next, 200)
        }))
      : []
  };
}

function sanitizeChatHistory(history) {
  if (!Array.isArray(history)) return [];

  return history
    .slice(-10)
    .map(entry => ({
      role: entry?.role === 'assistant' ? 'assistant' : 'user',
      content: trimLongString(String(entry?.text || entry?.content || '').trim(), 1800)
    }))
    .filter(entry => entry.content);
}

function readHuggingFaceText(payload) {
  const content = payload?.choices?.[0]?.message?.content;

  if (typeof content === 'string') {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map(part => {
        if (typeof part === 'string') return part;
        return part?.text || '';
      })
      .join('\n')
      .trim();
  }

  return '';
}

function parseJsonFromText(text) {
  const raw = String(text || '').trim();
  if (!raw) {
    throw new Error('The AI returned an empty response.');
  }

  const fencedMatch = raw.match(/```json\s*([\s\S]*?)```/i) || raw.match(/```\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : raw;

  try {
    return JSON.parse(candidate);
  } catch (_error) {
    const objectMatch = raw.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      return JSON.parse(objectMatch[0]);
    }
    throw new Error('The AI did not return valid JSON.');
  }
}

function normalizeApplicationStatus(status) {
  const value = String(status || '').trim().toLowerCase();
  if (!value) return 'Applied';
  if (value.includes('screen')) return 'Screen';
  if (value.includes('oa')) return 'Screen';
  if (value.includes('interview')) return 'Interview';
  if (value.includes('offer')) return 'Offer';
  if (value.includes('reject')) return 'Reject';
  return 'Applied';
}

function normalizeTrack(track) {
  const value = String(track || '').trim().toLowerCase();
  if (!value) return 'A-Data';
  if (value.startsWith('b')) return 'B-Product';
  if (value.includes('product')) return 'B-Product';
  return 'A-Data';
}

function normalizeExtractedDraft(draft) {
  const nextDraft = draft && typeof draft === 'object' ? draft : {};
  const tags = Array.isArray(nextDraft.tags)
    ? nextDraft.tags.map(tag => String(tag || '').trim()).filter(Boolean).slice(0, 8)
    : [];

  return {
    company: String(nextDraft.company || '').trim(),
    role: String(nextDraft.role || '').trim(),
    status: normalizeApplicationStatus(nextDraft.status),
    source: String(nextDraft.source || 'Company Site').trim() || 'Company Site',
    track: normalizeTrack(nextDraft.track),
    nextStep: trimLongString(String(nextDraft.nextStep || '').trim(), 220),
    tags,
    appliedDate: String(nextDraft.appliedDate || '').trim(),
    date: String(nextDraft.date || '').trim(),
    interviewRound: Number(nextDraft.interviewRound || 0) || 0,
    desc: trimLongString(String(nextDraft.desc || '').trim(), 1600),
    link: trimLongString(String(nextDraft.link || '').trim(), 400)
  };
}

function normalizeReferralSuggestion(suggestion) {
  const nextSuggestion = suggestion && typeof suggestion === 'object' ? suggestion : {};
  const referralStatus = ['Not set', 'Can Ask', 'Asked', 'Referred', 'Not a fit'].includes(nextSuggestion.referralStatus)
    ? nextSuggestion.referralStatus
    : 'Can Ask';

  return {
    referralStatus,
    referralTarget: trimLongString(String(nextSuggestion.referralTarget || '').trim(), 180),
    reason: trimLongString(String(nextSuggestion.reason || '').trim(), 320),
    draftMessage: trimLongString(String(nextSuggestion.draftMessage || '').trim(), 1600)
  };
}

async function queryHuggingFace(data) {
  const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.error?.message || result?.error || `Hugging Face request failed (${response.status}).`;
    throw new Error(message);
  }

  return result;
}

async function runAiText({ systemPrompt, userPrompt, trackerContext, history = [], maxTokens = 900 }) {
  const context = sanitizeContext(trackerContext);

  if (!HF_TOKEN) {
    throw new Error('No Hugging Face token configured. Add HF_TOKEN in your .env file.');
  }

  const messages = [
    { role: 'system', content: systemPrompt }
  ];

  if (Object.keys(context).length) {
    messages.push({
      role: 'system',
      content: `Tracker context:\n${JSON.stringify(context, null, 2)}`
    });
  }

  messages.push(...sanitizeChatHistory(history));
  messages.push({ role: 'user', content: userPrompt });

  const response = await queryHuggingFace({
    messages,
    model: HF_MODEL,
    max_tokens: maxTokens,
    temperature: 0.2
  });

  return {
    provider: 'huggingface',
    model: HF_MODEL,
    responseId: response?.id || null,
    text: readHuggingFaceText(response),
    raw: response
  };
}

async function runAiJson({ systemPrompt, userPrompt, trackerContext, history = [], maxTokens = 900 }) {
  const result = await runAiText({
    systemPrompt,
    userPrompt,
    trackerContext,
    history,
    maxTokens
  });

  return {
    ...result,
    json: parseJsonFromText(result.text)
  };
}

app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const history = sanitizeChatHistory(req.body?.history);
  const trackerContext = sanitizeContext(req.body?.trackerContext);

  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  try {
    const response = await runAiText({
      systemPrompt: [
        'You are Lucy Copilot, an internship-search assistant embedded in an intern tracker.',
        'Use the provided tracker context as the source of truth.',
        'Be practical, warm, and concise.',
        'Prioritize next actions, follow-ups, interview prep, pipeline risks, and job-search strategy.',
        'If the user asks for a draft, provide something they can copy immediately.',
        'If tracker data is insufficient, say what is missing instead of inventing facts.'
      ].join(' '),
      userPrompt: `User message:\n${message}`,
      trackerContext,
      history,
      maxTokens: 900
    });

    return res.json({
      text: response.text || 'No text response returned.',
      responseId: response.responseId,
      model: response.model,
      provider: response.provider
    });
  } catch (error) {
    console.error('AI chat error:', error);

    return res.status(500).json({
      error: error?.message || 'AI request failed.'
    });
  }
});

app.post('/api/ai/extract-application', requireAuth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  const trackerContext = sanitizeContext(req.body?.trackerContext);

  if (!text) {
    return res.status(400).json({ error: 'Quick-capture text is required.' });
  }

  try {
    const response = await runAiJson({
      systemPrompt: [
        'You extract internship application details from messy user input.',
        'Return JSON only.',
        'Never include markdown fences.',
        'If a field is unknown, return an empty string or 0.',
        'Use statuses only from: Applied, Screen, Interview, Offer, Reject.',
        'Use track only from: A-Data, B-Product.',
        'Prefer concise nextStep text.',
        'tags must be an array of short strings.'
      ].join(' '),
      userPrompt: [
        'Convert the following quick-capture text into a structured internship application draft.',
        'Return JSON with these fields only:',
        '{',
        '  "company": "",',
        '  "role": "",',
        '  "status": "Applied",',
        '  "source": "",',
        '  "track": "A-Data",',
        '  "nextStep": "",',
        '  "tags": [],',
        '  "appliedDate": "",',
        '  "date": "",',
        '  "interviewRound": 0,',
        '  "desc": "",',
        '  "link": ""',
        '}',
        '',
        `Input:\n${text}`
      ].join('\n'),
      trackerContext,
      maxTokens: 700
    });

    return res.json({
      draft: normalizeExtractedDraft(response.json),
      model: response.model,
      provider: response.provider
    });
  } catch (error) {
    console.error('AI extraction error:', error);
    return res.status(500).json({
      error: error?.message || 'Could not extract an application draft.'
    });
  }
});

app.post('/api/ai/referral-suggestion', requireAuth, async (req, res) => {
  const contact = req.body?.contact;
  const trackerContext = sanitizeContext(req.body?.trackerContext);

  if (!contact || typeof contact !== 'object') {
    return res.status(400).json({ error: 'A contact payload is required.' });
  }

  try {
    const response = await runAiJson({
      systemPrompt: [
        'You help internship applicants decide how to ask for a referral.',
        'Use the contact details and tracker context to identify the best referral target and draft a short, sendable message.',
        'Return JSON only.',
        'Never include markdown fences.',
        'Keep draftMessage concise, warm, and ready to send.'
      ].join(' '),
      userPrompt: [
        'Based on this contact and the current tracker context, suggest the most relevant referral ask.',
        'Return JSON with these fields only:',
        '{',
        '  "referralStatus": "Can Ask",',
        '  "referralTarget": "",',
        '  "reason": "",',
        '  "draftMessage": ""',
        '}',
        '',
        `Contact:\n${JSON.stringify(contact, null, 2)}`
      ].join('\n'),
      trackerContext,
      maxTokens: 850
    });

    return res.json({
      suggestion: normalizeReferralSuggestion(response.json),
      model: response.model,
      provider: response.provider
    });
  } catch (error) {
    console.error('Referral suggestion error:', error);
    return res.status(500).json({
      error: error?.message || 'Could not generate a referral suggestion.'
    });
  }
});

app.listen(port, () => {
  console.log(`Lucy Tracker server running at http://localhost:${port}`);
});
