require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const PORTFOLIO_PATH = path.join(__dirname, 'data', 'portfolio.json');

function loadPortfolio() {
  const raw = fs.readFileSync(PORTFOLIO_PATH, 'utf8');
  return JSON.parse(raw);
}

// Simple in-memory rate limiter for API endpoints
const rateLimitStore = new Map();
function createRateLimiter({ windowMs, maxRequests }) {
  return (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = rateLimitStore.get(ip) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    rateLimitStore.set(ip, record);

    if (record.count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.'
      });
    }
    next();
  };
}

const chatLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 20 });
const contactLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/portfolio', (req, res) => {
  try {
    const portfolio = loadPortfolio();
    res.json(portfolio);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load portfolio data.' });
  }
});

/**
 * Deterministic, strictly grounded responder used when no external LLM key is configured
 * or if the external LLM call fails. Never invents unverified facts.
 */
function buildGroundedFallbackReply(question, portfolio) {
  const q = question.toLowerCase();

  if (q.includes('skill') || q.includes('tech') || q.includes('language') || q.includes('stack') || q.includes('use')) {
    const webSkills = portfolio.skills[0]?.items.map((i) => i.name).join(', ') || 'HTML, CSS, JavaScript';
    const progSkills = portfolio.skills[1]?.items.map((i) => i.name).join(', ') || 'C, Python';
    return `Kamal Saini works with Web Development technologies (${webSkills}) and Programming Languages (${progSkills}).`;
  }

  if (q.includes('project') || q.includes('work') || q.includes('built') || q.includes('build')) {
    const list = portfolio.projects
      .map((p) => `• ${p.title}: ${p.summary} (Stack: ${p.stack.join(', ')})`)
      .join('\n');
    return `Here are the projects listed in Kamal's portfolio:\n${list}`;
  }

  if (q.includes('contact') || q.includes('email') || q.includes('reach') || q.includes('hire') || q.includes('github') || q.includes('linkedin')) {
    const links = portfolio.contact.links.map((l) => `${l.label}: ${l.url}`).join(' | ');
    return `You can reach Kamal via the Contact form on this page, by email at ${portfolio.contact.email}, or through: ${links}.`;
  }

  if (q.includes('about') || q.includes('who') || q.includes('kamal') || q.includes('bio') || q.includes('focus')) {
    return `${portfolio.owner.name}: ${portfolio.owner.headline} ${portfolio.owner.focus}`;
  }

  if (q.includes('experience') || q.includes('job') || q.includes('education') || q.includes('degree') || q.includes('certif') || q.includes('year')) {
    return 'I only answer from Kamal’s approved portfolio information, and specific employment history, certifications, or education details are not listed in the published profile.';
  }

  return `I can answer questions about Kamal Saini's skills (HTML, CSS, JavaScript, C, Python), projects, background, and contact details. Try asking: "Which technologies does Kamal use?", "Show me the projects", or "How can I contact Kamal?"`;
}

app.post('/api/chat', chatLimiter, async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!message) {
    return res.status(400).json({ error: 'Please enter a question.' });
  }
  if (message.length > 500) {
    return res.status(400).json({ error: 'Question is too long (maximum 500 characters).' });
  }

  let portfolio;
  try {
    portfolio = loadPortfolio();
  } catch (err) {
    return res.status(500).json({ error: 'Portfolio knowledge source is currently unavailable.' });
  }

  const apiKey = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim();
  if (apiKey) {
    try {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const systemPrompt = [
        'You are the AI portfolio assistant for Kamal Saini.',
        'Answer visitor questions ONLY using the approved portfolio JSON provided below.',
        'If the answer is not in the JSON, clearly state that you do not have that information.',
        'Do NOT invent job history, years of experience, certifications, education, or proficiency percentages.',
        'Keep answers concise, friendly, and accurate.',
        '',
        `APPROVED PORTFOLIO DATA:\n${JSON.stringify(portfolio)}`
      ].join('\n');

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          max_tokens: 250,
          temperature: 0.2
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return res.json({ reply, mode: 'llm' });
        }
      }
    } catch (err) {
      // Fall through to deterministic grounded responder
    }
  }

  const reply = buildGroundedFallbackReply(message, portfolio);
  return res.json({ reply, mode: 'grounded-local' });
});

app.post('/api/contact', contactLimiter, (req, res) => {
  const { name, email, message, website } = req.body || {};

  // Honeypot spam check: real users leave 'website' empty
  if (typeof website === 'string' && website.trim().length > 0) {
    return res.status(200).json({
      success: true,
      message: 'Thank you for your message!'
    });
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (!cleanMessage || cleanMessage.length < 10) {
    return res.status(400).json({ error: 'Please enter a message (at least 10 characters).' });
  }

  if (cleanMessage.length > 2000) {
    return res.status(400).json({ error: 'Message is too long (maximum 2000 characters).' });
  }

  // In production, connect this to an email service (e.g. Nodemailer, Resend, or Formspree)
  console.log(`[Contact Form] From: ${cleanName} <${cleanEmail}> | Length: ${cleanMessage.length} chars`);

  return res.status(200).json({
    success: true,
    message: `Thank you, ${cleanName}! Your message has been received.`
  });
});

app.listen(PORT, () => {
  console.log(`Kamal Saini Portfolio server running at http://localhost:${PORT}`);
});
