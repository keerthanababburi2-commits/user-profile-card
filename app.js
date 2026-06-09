/* =============================================
   PROFILE CARD GENERATOR — App Logic
   (Pure Frontend — No Server Required)
   ============================================= */

'use strict';

// ── DOM References ──────────────────────────────────────────
const form           = document.getElementById('profileForm');
const generateBtn    = document.getElementById('generateBtn');
const resetBtn       = document.getElementById('resetBtn');
const apiStatus      = document.getElementById('apiStatus');
const themeSelector  = document.getElementById('themeSelector');

const emptyState     = document.getElementById('emptyState');
const cardContainer  = document.getElementById('cardContainer');

const avatarInitials = document.getElementById('avatarInitials');
const avatarImg      = document.getElementById('avatarImg');
const cardName       = document.getElementById('cardName');
const cardTitleRole  = document.getElementById('cardTitleRole');
const cardLocation   = document.getElementById('cardLocation');
const locationText   = document.getElementById('locationText');
const cardBio        = document.getElementById('cardBio');
const cardSkills     = document.getElementById('cardSkills');
const cardSocials    = document.getElementById('cardSocials');

const copyBtn        = document.getElementById('copyBtn');
const downloadBtn    = document.getElementById('downloadBtn');
const shareBtn       = document.getElementById('shareBtn');
const toast          = document.getElementById('toast');
const bioCounter     = document.getElementById('bioCounter');

// ── State ───────────────────────────────────────────────────
let currentProfile = null;
let selectedTheme  = 'cosmic';
let toastTimeout   = null;

// ── Theme Config ─────────────────────────────────────────────
const THEME_CLASS_MAP = {
  cosmic: '',
  aurora: 'theme-aurora',
  ember:  'theme-ember',
  ocean:  'theme-ocean',
};

const SKILL_COLORS = {
  cosmic: { bg: 'rgba(139,92,246,0.12)',  border: 'rgba(139,92,246,0.30)',  text: '#a78bfa' },
  aurora: { bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.30)',  text: '#34d399' },
  ember:  { bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.30)',   text: '#fbbf24' },
  ocean:  { bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.30)',  text: '#60a5fa' },
};

function applyTheme(theme) {
  selectedTheme = theme;
  document.body.classList.remove('theme-aurora', 'theme-ember', 'theme-ocean');
  const cls = THEME_CLASS_MAP[theme];
  if (cls) document.body.classList.add(cls);

  document.querySelectorAll('.theme-btn').forEach(btn => {
    const active = btn.dataset.theme === theme;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  if (currentProfile) renderSkillTags(currentProfile.skills);
}

themeSelector.addEventListener('click', (e) => {
  const btn = e.target.closest('.theme-btn');
  if (btn) applyTheme(btn.dataset.theme);
});

// ── Bio Counter ──────────────────────────────────────────────
document.getElementById('bio').addEventListener('input', function () {
  bioCounter.textContent    = `${this.value.length} / 300`;
  bioCounter.style.color    = this.value.length > 250 ? '#f87171' : '';
});

// ── Validation ───────────────────────────────────────────────
function validateForm() {
  const nameField = document.getElementById('name');
  const nameError = document.getElementById('name-error');

  if (!nameField.value.trim()) {
    nameField.classList.add('error');
    nameError.textContent = 'Full name is required.';
    nameField.focus();
    return false;
  }
  nameField.classList.remove('error');
  nameError.textContent = '';
  return true;
}

document.getElementById('name').addEventListener('input', function () {
  if (this.value.trim()) {
    this.classList.remove('error');
    document.getElementById('name-error').textContent = '';
  }
});

// ── "Backend" Processing (runs in browser) ───────────────────
function processProfileData(raw) {
  return new Promise((resolve, reject) => {
    // Simulate realistic server latency
    setTimeout(() => {
      const name = raw.name.trim();
      if (!name) {
        reject(new Error('Name is required.'));
        return;
      }

      const profile = {
        id: `profile_${Date.now()}`,
        name,
        title:    raw.title.trim() || 'No title provided',
        bio:      raw.bio.trim()   || '',
        imageUrl: raw.imageUrl.trim() || null,
        location: raw.location.trim() || null,
        skills: raw.skills
          ? raw.skills.split(',').map(s => s.trim()).filter(s => s.length > 0).slice(0, 8)
          : [],
        socials: {
          twitter: raw.twitter ? raw.twitter.trim().replace(/^@/, '') : null,
          github:  raw.github  ? raw.github.trim()  : null,
          website: raw.website ? raw.website.trim() : null,
        },
        theme: raw.theme,
        initials: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
        generatedAt: new Date().toISOString(),
      };

      resolve({ success: true, profile });
    }, 700);
  });
}

// ── Form Submit ──────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validateForm()) {
    showToast('Please fix the errors before continuing.', 'error');
    return;
  }

  const raw = {
    name:     document.getElementById('name').value,
    title:    document.getElementById('title').value,
    bio:      document.getElementById('bio').value,
    imageUrl: document.getElementById('imageUrl').value,
    location: document.getElementById('location').value,
    skills:   document.getElementById('skills').value,
    twitter:  document.getElementById('twitter').value,
    github:   document.getElementById('github').value,
    website:  document.getElementById('website').value,
    theme:    selectedTheme,
  };

  setLoading(true);
  setApiStatus('', '');

  try {
    const data = await processProfileData(raw);
    currentProfile = data.profile;
    renderProfileCard(currentProfile);
    setApiStatus(`✓ Profile generated · ID: ${data.profile.id}`, 'success');
    showToast('Profile card generated! 🎉', 'success');
  } catch (err) {
    setApiStatus(`✗ ${err.message}`, 'error');
    showToast(err.message, 'error');
  } finally {
    setLoading(false);
  }
});

// ── Render Card ───────────────────────────────────────────────
function renderProfileCard(profile) {
  cardName.textContent      = profile.name;
  cardTitleRole.textContent = profile.title !== 'No title provided' ? profile.title : '';

  if (profile.location) {
    locationText.textContent = profile.location;
    cardLocation.classList.remove('hidden');
  } else {
    cardLocation.classList.add('hidden');
  }

  if (profile.bio) {
    cardBio.textContent = profile.bio;
    cardBio.classList.add('has-content');
  } else {
    cardBio.classList.remove('has-content');
  }

  avatarInitials.textContent = profile.initials;

  if (profile.imageUrl) {
    avatarImg.src = profile.imageUrl;
    avatarImg.alt = `${profile.name}'s profile picture`;
    avatarImg.classList.remove('loaded');
    avatarImg.onload  = () => avatarImg.classList.add('loaded');
    avatarImg.onerror = () => avatarImg.classList.remove('loaded');
  } else {
    avatarImg.src = '';
    avatarImg.classList.remove('loaded');
  }

  renderSkillTags(profile.skills);
  renderSocials(profile.socials);

  // Show card
  emptyState.style.display       = 'none';
  cardContainer.style.display    = 'flex';
  cardContainer.classList.add('visible');
  cardContainer.setAttribute('aria-hidden', 'false');

  if (window.innerWidth < 900) {
    cardContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderSkillTags(skills) {
  cardSkills.innerHTML = '';
  if (!skills || !skills.length) return;

  const colors = SKILL_COLORS[selectedTheme] || SKILL_COLORS.cosmic;
  skills.forEach((skill, i) => {
    const tag = document.createElement('span');
    tag.className           = 'skill-tag';
    tag.textContent         = skill;
    tag.style.animationDelay = `${i * 60}ms`;
    tag.style.background    = colors.bg;
    tag.style.borderColor   = colors.border;
    tag.style.color         = colors.text;
    cardSkills.appendChild(tag);
  });
}

function renderSocials(socials) {
  cardSocials.innerHTML = '';
  const links = [
    { key: 'twitter', label: '𝕏 Twitter', href: v => `https://twitter.com/${v}` },
    { key: 'github',  label: '🐱 GitHub',  href: v => `https://github.com/${v}` },
    { key: 'website', label: '🌐 Website', href: v => v.startsWith('http') ? v : `https://${v}` },
  ];

  links.forEach(({ key, label, href }) => {
    if (!socials[key]) return;
    const a         = document.createElement('a');
    a.className     = 'social-link';
    a.href          = href(socials[key]);
    a.target        = '_blank';
    a.rel           = 'noopener noreferrer';
    a.textContent   = label;
    cardSocials.appendChild(a);
  });
}

// ── Loading State ─────────────────────────────────────────────
function setLoading(loading) {
  generateBtn.disabled = loading;
  generateBtn.classList.toggle('loading', loading);
}

function setApiStatus(msg, type) {
  apiStatus.textContent = msg;
  apiStatus.className   = `api-status ${type}`;
}

// ── Reset ─────────────────────────────────────────────────────
resetBtn.addEventListener('click', () => {
  form.reset();
  bioCounter.textContent  = '0 / 300';
  bioCounter.style.color  = '';
  document.getElementById('name').classList.remove('error');
  document.getElementById('name-error').textContent = '';
  setApiStatus('', '');

  emptyState.style.display      = '';
  cardContainer.style.display   = 'none';
  cardContainer.classList.remove('visible');
  cardContainer.setAttribute('aria-hidden', 'true');
  currentProfile = null;
  showToast('Form reset.', '');
});

// ── Copy JSON ─────────────────────────────────────────────────
copyBtn.addEventListener('click', () => {
  if (!currentProfile) return;
  const json = JSON.stringify(currentProfile, null, 2);

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(json)
      .then(() => showToast('Profile JSON copied! 📋', 'success'))
      .catch(fallbackCopy.bind(null, json));
  } else {
    fallbackCopy(json);
  }
});

function fallbackCopy(text) {
  const ta    = document.createElement('textarea');
  ta.value    = text;
  ta.style.position = 'fixed';
  ta.style.opacity  = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('Profile JSON copied! 📋', 'success');
}

// ── Download as standalone HTML ────────────────────────────────
downloadBtn.addEventListener('click', () => {
  if (!currentProfile) return;
  showToast('Preparing download…', '');

  try {
    const html = buildStandaloneCard(currentProfile, selectedTheme);
    const blob  = new Blob([html], { type: 'text/html' });
    const url   = URL.createObjectURL(blob);
    const a     = document.createElement('a');
    a.href      = url;
    a.download  = `${currentProfile.name.replace(/\s+/g, '_')}_ProfileCard.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Card downloaded! ↓', 'success');
  } catch {
    showToast('Download failed.', 'error');
  }
});

function buildStandaloneCard(p, theme) {
  const T = {
    cosmic: { g1:'#8b5cf6', g2:'#6366f1', g3:'#a78bfa', sb:'rgba(139,92,246,.15)', sc:'#a78bfa' },
    aurora: { g1:'#10b981', g2:'#06b6d4', g3:'#34d399', sb:'rgba(16,185,129,.15)',  sc:'#34d399' },
    ember:  { g1:'#f59e0b', g2:'#ef4444', g3:'#fbbf24', sb:'rgba(239,68,68,.15)',   sc:'#fbbf24' },
    ocean:  { g1:'#3b82f6', g2:'#0ea5e9', g3:'#60a5fa', sb:'rgba(59,130,246,.15)',  sc:'#60a5fa' },
  }[theme] || { g1:'#8b5cf6', g2:'#6366f1', g3:'#a78bfa', sb:'rgba(139,92,246,.15)', sc:'#a78bfa' };

  const avatar = p.imageUrl
    ? `<img src="${p.imageUrl}" alt="${p.name}" style="width:88px;height:88px;border-radius:50%;object-fit:cover;border:3px solid #13131f;" onerror="this.style.display='none'">`
    : `<div style="width:88px;height:88px;border-radius:50%;background:linear-gradient(135deg,${T.g1},${T.g2});display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:700;color:#fff;border:3px solid #13131f;">${p.initials}</div>`;

  const skills = p.skills.map(s =>
    `<span style="padding:4px 12px;border-radius:999px;background:${T.sb};border:1px solid ${T.sc}55;color:${T.sc};font-size:.72rem;font-weight:500;">${s}</span>`
  ).join('');

  const socials = [
    p.socials.twitter && `<a href="https://twitter.com/${p.socials.twitter}" target="_blank" style="color:${T.g3};text-decoration:none;">𝕏 @${p.socials.twitter}</a>`,
    p.socials.github  && `<a href="https://github.com/${p.socials.github}" target="_blank" style="color:${T.g3};text-decoration:none;">🐱 ${p.socials.github}</a>`,
    p.socials.website && `<a href="${p.socials.website}" target="_blank" style="color:${T.g3};text-decoration:none;">🌐 Website</a>`,
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.name} — Profile Card</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',sans-serif;background:#09090f;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
.card{width:380px;background:#13131f;border:1px solid rgba(255,255,255,.07);border-radius:20px;overflow:hidden;color:#f0f0ff}
.banner{height:100px;background:linear-gradient(135deg,${T.g1},${T.g2},${T.g3})}
.body{padding:0 24px 24px;text-align:center}
.av{margin-top:-44px;margin-bottom:14px;display:flex;justify-content:center}
h2{font-family:'Space Grotesk',sans-serif;font-size:1.4rem;font-weight:700;margin-bottom:4px}
.role{color:${T.g3};font-size:.875rem;margin-bottom:6px}
.loc{color:#5a5a7a;font-size:.78rem;margin-bottom:14px}
hr{border:none;border-top:1px solid rgba(255,255,255,.07);margin-bottom:14px}
.bio{color:#9a9abf;font-size:.855rem;line-height:1.7;margin-bottom:16px}
.skills{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:16px}
.socials{font-size:.78rem;color:#9a9abf;line-height:2}
.footer{padding:12px 24px;border-top:1px solid rgba(255,255,255,.07);text-align:center;font-size:.7rem;color:#5a5a7a}
</style>
</head>
<body>
<div class="card">
  <div class="banner"></div>
  <div class="body">
    <div class="av">${avatar}</div>
    <h2>${p.name}</h2>
    ${p.title !== 'No title provided' ? `<p class="role">${p.title}</p>` : ''}
    ${p.location ? `<p class="loc">📍 ${p.location}</p>` : ''}
    <hr>
    ${p.bio ? `<p class="bio">${p.bio}</p>` : ''}
    ${p.skills.length ? `<div class="skills">${skills}</div>` : ''}
    ${socials ? `<div class="socials">${socials}</div>` : ''}
  </div>
  <div class="footer">Made with ProfileForge ✦</div>
</div>
</body>
</html>`;
}

// ── Share ──────────────────────────────────────────────────────
shareBtn.addEventListener('click', () => {
  if (!currentProfile) return;
  if (navigator.share) {
    navigator.share({ title: `${currentProfile.name} — Profile Card`, text: `Check out my profile card!` }).catch(() => {});
  } else {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast('Link copied!', 'success'));
  }
});

// ── Toast ──────────────────────────────────────────────────────
function showToast(message, type = '') {
  clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.className   = `toast ${type} show`;
  toastTimeout = setTimeout(() => { toast.className = `toast ${type}`; }, 3000);
}

// ── Live name update ───────────────────────────────────────────
document.getElementById('name').addEventListener('input', function () {
  if (currentProfile) cardName.textContent = this.value || currentProfile.name;
});
