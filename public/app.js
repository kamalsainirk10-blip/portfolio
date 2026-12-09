import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';
import {
  Sparkles,
  Code2,
  Terminal,
  FolderGit2,
  MessageSquare,
  Send,
  Mail,
  Github,
  Linkedin,
  ExternalLink,
  Menu,
  X,
  ArrowUp,
  User,
  Target,
  Bot,
  Cpu,
  Braces,
  Palette,
  FileCode2,
  Laptop,
  Lightbulb,
  CheckCircle2,
  Rotate3d,
  ArrowUpRight,
  Rocket
} from 'lucide-react';
import { initThreeBackground } from './three-bg.js';
import { initCodingHuman } from './three-coder.js';

const html = htm.bind(React.createElement);

function getSkillIcon(name) {
  const n = name.toLowerCase();
  if (n.includes('html')) return html`<${FileCode2} size=${18} />`;
  if (n.includes('css')) return html`<${Palette} size=${18} />`;
  if (n.includes('javascript')) return html`<${Braces} size=${18} />`;
  if (n === 'c') return html`<${Cpu} size=${18} />`;
  if (n.includes('python')) return html`<${Terminal} size=${18} />`;
  return html`<${Code2} size=${18} />`;
}

function getProjectIcon(id) {
  if (id.includes('portfolio')) return html`<${Laptop} size=${20} />`;
  if (id.includes('python')) return html`<${Terminal} size=${20} />`;
  return html`<${Cpu} size=${20} />`;
}

function App() {
  const threeRef = useRef(null);
  const coderRef = useRef(null);
  const chatEndRef = useRef(null);

  const [portfolio, setPortfolio] = useState(null);
  const [navOpen, setNavOpen] = useState(false);

  // AI Chat state
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hello! Ask me anything about Kamal Saini's skills, projects, or how to get in touch."
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: '',
    website: ''
  });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
  const [contactLoading, setContactLoading] = useState(false);

  useEffect(() => {
    const cleanupBg = initThreeBackground(threeRef.current);
    const cleanupCoder = initCodingHuman(coderRef.current);
    return () => {
      cleanupBg();
      cleanupCoder();
    };
  }, []);

  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setPortfolio(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendChatQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed || chatLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: res.ok
            ? data.reply
            : data.error || 'Sorry, I could not process that request right now.'
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: 'The AI assistant is temporarily unavailable. You can still browse all sections or use the contact form below.'
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    setContactStatus({ type: '', text: '' });
    setContactLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setContactStatus({
          type: 'error',
          text: data.error || 'Please check your details and try again.'
        });
      } else {
        setContactStatus({
          type: 'success',
          text: data.message || 'Message sent!'
        });
        setContactForm({ name: '', email: '', message: '', website: '' });
      }
    } catch {
      setContactStatus({
        type: 'error',
        text: 'Unable to send message right now. Please try again later.'
      });
    } finally {
      setContactLoading(false);
    }
  }

  const owner = portfolio?.owner || {
    name: 'Kamal Saini',
    headline: 'Developer building clean, accessible web experiences and practical software.',
    intro:
      'I work with foundational web technologies and core programming languages—HTML, CSS, JavaScript, C, and Python—to create responsive, reliable applications.',
    bio: 'I am a developer focused on building a strong foundation in web development and programming. I enjoy turning ideas into clean, user-friendly interfaces and writing structured, maintainable code.',
    focus:
      'Currently focused on strengthening full-stack web fundamentals with Node.js and Express.js, responsive UI design, and practical problem solving in Python and C.'
  };

  const skills = portfolio?.skills || [];
  const projects = portfolio?.projects || [];
  const contact = portfolio?.contact || { email: 'kamal.saini@example.com', links: [] };
  const suggestedPrompts = portfolio?.suggestedPrompts || [
    'Which technologies does Kamal use?',
    'Show me the projects',
    'How can I contact Kamal?'
  ];

  return html`
    <div className="app-shell">
      <div ref=${threeRef} className="three-canvas-container" aria-hidden="true"></div>

      <a className="skip-link" href="#main-content">Skip to main content</a>

      <header className="site-header">
        <div className="container nav-container">
          <a href="#home" className="brand" aria-label="Kamal Saini Home">
            <span className="brand-mark" aria-hidden="true">KS</span>
            <span className="brand-name">${owner.name}</span>
          </a>

          <button
            className="nav-toggle"
            type="button"
            aria-expanded=${String(navOpen)}
            aria-label="Toggle navigation menu"
            onClick=${() => setNavOpen((v) => !v)}
          >
            ${navOpen ? html`<${X} size=${20} />` : html`<${Menu} size=${20} />`}
          </button>

          <nav className=${`primary-nav ${navOpen ? 'open' : ''}`} aria-label="Primary navigation">
            <ul>
              <li>
                <a href="#about" className="nav-link" onClick=${() => setNavOpen(false)}>
                  <${User} size=${15} /> About
                </a>
              </li>
              <li>
                <a href="#skills" className="nav-link" onClick=${() => setNavOpen(false)}>
                  <${Code2} size=${15} /> Skills
                </a>
              </li>
              <li>
                <a href="#projects" className="nav-link" onClick=${() => setNavOpen(false)}>
                  <${FolderGit2} size=${15} /> Projects
                </a>
              </li>
              <li>
                <a href="#ai-conversation" className="nav-link" onClick=${() => setNavOpen(false)}>
                  <${Bot} size=${15} /> AI Assistant
                </a>
              </li>
              <li>
                <a href="#contact" className="nav-cta" onClick=${() => setNavOpen(false)}>
                  <${Mail} size=${15} /> Contact
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <!-- Hero Section -->
        <section id="home" className="hero section">
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="hero-badges">
                <span className="eyebrow">
                  <${Sparkles} size=${14} /> 3D Developer Portfolio
                </span>
                <span className="status-pill">
                  <span className="status-dot" aria-hidden="true"></span>
                  Open to Collaborate
                </span>
              </div>

              <h1>${owner.name}</h1>
              <p className="hero-headline">${owner.headline}</p>
              <p className="hero-intro">${owner.intro}</p>

              <div className="hero-actions">
                <a href="#projects" className="btn btn-primary">
                  <${FolderGit2} size=${18} /> View Projects
                </a>
                <a href="#contact" className="btn btn-secondary">
                  <${Mail} size=${18} /> Contact Me
                </a>
                <a href="#ai-conversation" className="btn btn-secondary">
                  <${Bot} size=${18} /> Ask AI
                </a>
              </div>

              <div className="hero-tech-strip" aria-label="Core technologies">
                <span className="tech-pill"><${FileCode2} size=${14} /> HTML</span>
                <span className="tech-pill"><${Palette} size=${14} /> CSS</span>
                <span className="tech-pill"><${Braces} size=${14} /> JavaScript</span>
                <span className="tech-pill"><${Cpu} size=${14} /> C</span>
                <span className="tech-pill"><${Terminal} size=${14} /> Python</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-profile-card card glass-3d">
                <div className="viewport-wrapper">
                  <div
                    ref=${coderRef}
                    className="coder-3d-viewport"
                    aria-label="3D animated developer coding on MacBook Air"
                  ></div>
                  <span className="rotate-hint">
                    <${Rotate3d} size=${14} /> Drag 360°
                  </span>
                </div>

                <div className="hero-profile-header">
                  <div className="hero-avatar" aria-hidden="true">KS</div>
                  <div>
                    <h3 className="hero-profile-name">${owner.name}</h3>
                    <span className="hero-profile-role">Web & Software Developer</span>
                  </div>
                </div>

                <a href="#ai-conversation" className="btn btn-primary hero-card-btn">
                  <${Sparkles} size=${16} /> Ask Portfolio AI
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- About Section -->
        <section id="about" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-tag"><${User} size=${13} /> About</span>
              <h2>Background & Focus</h2>
            </div>
            <div className="about-grid">
              <div className="card glass-3d">
                <div className="card-title-row">
                  <span className="icon-badge"><${User} size=${20} /></span>
                  <h3>Who I Am</h3>
                </div>
                <p>${owner.bio}</p>
              </div>
              <div className="card glass-3d about-card-accent">
                <div className="card-title-row">
                  <span className="icon-badge icon-badge-orange"><${Rocket} size=${20} /></span>
                  <h3>Current Focus</h3>
                </div>
                <p>${owner.focus}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Skills Section -->
        <section id="skills" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-tag"><${Code2} size=${13} /> Skills</span>
              <h2>Technologies & Languages</h2>
              <p className="section-subtitle">
                Core web technologies and programming languages I work with.
              </p>
            </div>
            <div className="skills-grid">
              ${skills.map(
                (group) => html`
                  <div key=${group.category} className="card glass-3d">
                    <div className="card-title-row">
                      <span className="icon-badge">
                        ${group.category.includes('Web')
                          ? html`<${Code2} size=${20} />`
                          : html`<${Terminal} size=${20} />`}
                      </span>
                      <h3>${group.category}</h3>
                    </div>
                    ${group.description &&
                    html`<p className="section-subtitle">${group.description}</p>`}
                    <ul className="skill-list">
                      ${group.items.map(
                        (item) => html`
                          <li key=${item.name} className="skill-item">
                            <span className="skill-icon">${getSkillIcon(item.name)}</span>
                            <div>
                              <span className="skill-name">${item.name}</span>
                              <span className="skill-note">${item.note}</span>
                            </div>
                          </li>
                        `
                      )}
                    </ul>
                  </div>
                `
              )}
            </div>
          </div>
        </section>

        <!-- Projects Section -->
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-tag"><${FolderGit2} size=${13} /> Projects</span>
              <h2>Selected Work</h2>
              <p className="section-subtitle">
                Practical builds exploring web development, problem solving, and core programming.
              </p>
            </div>
            <div className="projects-grid">
              ${projects.map(
                (project) => html`
                  <article key=${project.id} className="card glass-3d project-card">
                    <div>
                      <div className="card-title-row">
                        <span className="icon-badge icon-badge-orange">
                          ${getProjectIcon(project.id)}
                        </span>
                        <h3>${project.title}</h3>
                      </div>
                      <p className="project-summary">${project.summary}</p>
                      ${project.problem &&
                      html`<p className="project-meta">
                        <${Lightbulb} size=${15} className="meta-icon" />
                        <span><strong>Problem:</strong> ${project.problem}</span>
                      </p>`}
                      ${project.solution &&
                      html`<p className="project-meta">
                        <${CheckCircle2} size=${15} className="meta-icon" />
                        <span><strong>Solution:</strong> ${project.solution}</span>
                      </p>`}
                    </div>
                    <div>
                      ${Array.isArray(project.stack) &&
                      html`
                        <div className="project-tags">
                          ${project.stack.map(
                            (tech) => html`<span key=${tech} className="tag">${tech}</span>`
                          )}
                        </div>
                      `}
                      ${(project.githubUrl || project.liveUrl) &&
                      html`
                        <div className="project-links">
                          ${project.githubUrl &&
                          html`<a href=${project.githubUrl} target="_blank" rel="noopener noreferrer">
                            <${Github} size=${15} /> GitHub <${ArrowUpRight} size=${14} />
                          </a>`}
                          ${project.liveUrl &&
                          html`<a href=${project.liveUrl} target="_blank" rel="noopener noreferrer">
                            <${ExternalLink} size=${15} /> Live Demo <${ArrowUpRight} size=${14} />
                          </a>`}
                        </div>
                      `}
                    </div>
                  </article>
                `
              )}
            </div>
          </div>
        </section>

        <!-- AI Conversation Section -->
        <section id="ai-conversation" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-tag"><${Bot} size=${13} /> AI Conversation</span>
              <h2>Ask About This Portfolio</h2>
              <p className="section-subtitle">
                An AI assistant grounded strictly in Kamal's published profile, skills, and projects.
              </p>
            </div>

            <div className="chat-panel card glass-3d">
              <div className="chat-prompts" aria-label="Suggested questions">
                ${suggestedPrompts.map(
                  (prompt) => html`
                    <button
                      key=${prompt}
                      type="button"
                      className="prompt-chip"
                      onClick=${() => sendChatQuestion(prompt)}
                    >
                      <${Sparkles} size=${13} /> ${prompt}
                    </button>
                  `
                )}
              </div>

              <div className="chat-messages" aria-live="polite" aria-label="Conversation history">
                ${messages.map(
                  (m, idx) => html`
                    <div
                      key=${idx}
                      className=${`chat-bubble ${
                        m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'
                      }`}
                    >
                      <span className="chat-role">
                        ${m.role === 'user'
                          ? html`<${User} size=${12} /> You`
                          : html`<${Bot} size=${12} /> Portfolio AI`}
                      </span>
                      <p>${m.text}</p>
                    </div>
                  `
                )}
                <div ref=${chatEndRef}></div>
              </div>

              <form
                className="chat-form"
                onSubmit=${(e) => {
                  e.preventDefault();
                  sendChatQuestion(chatInput);
                }}
              >
                <label htmlFor="chat-input" className="sr-only">
                  Ask a question about Kamal Saini's portfolio
                </label>
                <input
                  id="chat-input"
                  type="text"
                  placeholder="Ask a question about Kamal's skills or projects..."
                  maxLength=${500}
                  value=${chatInput}
                  onInput=${(e) => setChatInput(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled=${chatLoading}>
                  <${Send} size=${16} /> ${chatLoading ? 'Sending...' : 'Send'}
                </button>
              </form>
            </div>
          </div>
        </section>

        <!-- Contact Section -->
        <section id="contact" className="section">
          <div className="container contact-grid">
            <div className="contact-info">
              <span className="section-tag"><${Mail} size=${13} /> Contact</span>
              <h2>Get in Touch</h2>
              <p>
                Interested in collaborating, discussing a project, or connecting? Send a message using the form or reach out through the links below.
              </p>
              <div className="contact-links">
                ${contact.email &&
                html`
                  <a className="contact-link-card glass-3d" href=${`mailto:${contact.email}`}>
                    <span className="icon-badge icon-badge-orange"><${Mail} size=${18} /></span>
                    <div>
                      <span className="contact-link-label">Email</span>
                      <span className="contact-link-value">${contact.email}</span>
                    </div>
                    <${ArrowUpRight} size=${16} className="contact-arrow" />
                  </a>
                `}
                ${Array.isArray(contact.links) &&
                contact.links.map(
                  (link) => html`
                    <a
                      key=${link.label}
                      className="contact-link-card glass-3d"
                      href=${link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="icon-badge">
                        ${link.label.toLowerCase().includes('github')
                          ? html`<${Github} size=${18} />`
                          : html`<${Linkedin} size=${18} />`}
                      </span>
                      <div>
                        <span className="contact-link-label">Profile</span>
                        <span className="contact-link-value">${link.label}</span>
                      </div>
                      <${ArrowUpRight} size=${16} className="contact-arrow" />
                    </a>
                  `
                )}
              </div>
            </div>

            <form className="card glass-3d contact-form" onSubmit=${handleContactSubmit} noValidate>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex="-1"
                  autoComplete="off"
                  value=${contactForm.website}
                  onInput=${(e) => setContactForm({ ...contactForm, website: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-name"><${User} size=${14} /> Name</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Your name"
                  required
                  minLength=${2}
                  value=${contactForm.name}
                  onInput=${(e) => setContactForm({ ...contactForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email"><${Mail} size=${14} /> Email</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value=${contactForm.email}
                  onInput=${(e) => setContactForm({ ...contactForm, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message"><${MessageSquare} size=${14} /> Message</label>
                <textarea
                  id="contact-message"
                  rows="4"
                  placeholder="How can we work together?"
                  required
                  minLength=${10}
                  maxLength=${2000}
                  value=${contactForm.message}
                  onInput=${(e) => setContactForm({ ...contactForm, message: e.target.value })}
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary" disabled=${contactLoading}>
                <${Send} size=${16} /> ${contactLoading ? 'Sending...' : 'Send Message'}
              </button>

              ${contactStatus.text &&
              html`<p className=${`form-feedback ${contactStatus.type}`} aria-live="polite">
                ${contactStatus.text}
              </p>`}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>© ${new Date().getFullYear()} ${owner.name}. Built with React, Three.js, Lucide & Express.js.</p>
          <a href="#home" className="back-to-top">
            <${ArrowUp} size=${15} /> Back to top
          </a>
        </div>
      </footer>
    </div>
  `;
}

createRoot(document.getElementById('root')).render(html`<${App} />`);
