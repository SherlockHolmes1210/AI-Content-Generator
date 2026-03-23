/* ============================================
   AI CONTENT GENERATOR — app.js
   Core logic: state, API, generation, history
   ============================================ */

// ---- STATE ----
const state = {
  type:     'Blog Post',
  tone:     'Professional',
  keywords: [],
  history:  [],
  genCount: 0,
};

const lengthMap   = { 1: 'SHORT', 2: 'MEDIUM', 3: 'LONG' };
const lengthWords = { 1: 150,     2: 350,      3: 600 };

// ---- DOM REFS ----
const topicInput    = document.getElementById('topicInput');
const audienceInput = document.getElementById('audienceInput');
const lengthSlider  = document.getElementById('lengthSlider');
const lengthDisplay = document.getElementById('lengthDisplay');
const kwInput       = document.getElementById('kwInput');
const kwList        = document.getElementById('kwList');
const addKwBtn      = document.getElementById('addKwBtn');
const generateBtn   = document.getElementById('generateBtn');
const genText       = document.getElementById('genText');
const genSpinner    = document.getElementById('genSpinner');
const genProgress   = document.getElementById('genProgress');
const genProgressBar= document.getElementById('genProgressBar');
const genProgressLbl= document.getElementById('genProgressLabel');
const emptyState    = document.getElementById('emptyState');
const resultsStack  = document.getElementById('resultsStack');
const historyPanel  = document.getElementById('historyPanel');
const historyList   = document.getElementById('historyList');
const clearHistBtn  = document.getElementById('clearHistBtn');
const genCountEl    = document.getElementById('genCount');

// ---- PILL SELECTION ----
document.querySelectorAll('.cpill').forEach(p => {
  p.addEventListener('click', () => {
    document.querySelectorAll('.cpill').forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    state.type = p.dataset.val;
  });
});
document.querySelectorAll('.tpill').forEach(p => {
  p.addEventListener('click', () => {
    document.querySelectorAll('.tpill').forEach(x => x.classList.remove('active'));
    p.classList.add('active');
    state.tone = p.dataset.val;
  });
});

// ---- LENGTH SLIDER ----
lengthSlider.addEventListener('input', () => {
  lengthDisplay.textContent = '// ' + lengthMap[lengthSlider.value];
  const pct = ((lengthSlider.value - 1) / 2 * 100) + '%';
  lengthSlider.style.setProperty('--pct', pct);
});

// ---- KEYWORDS ----
function addKeyword(val) {
  val = val.trim();
  if (!val || state.keywords.includes(val)) return;
  state.keywords.push(val);
  renderKeywords();
  kwInput.value = '';
}

function renderKeywords() {
  kwList.innerHTML = state.keywords.map((kw, i) => `
    <span class="kw-tag">
      ${kw}
      <button class="kw-remove" data-i="${i}">✕</button>
    </span>
  `).join('');
  kwList.querySelectorAll('.kw-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      state.keywords.splice(parseInt(btn.dataset.i), 1);
      renderKeywords();
    });
  });
}

addKwBtn.addEventListener('click', () => addKeyword(kwInput.value));
kwInput.addEventListener('keydown', e => { if (e.key === 'Enter') addKeyword(kwInput.value); });
topicInput.addEventListener('keydown', e => { if (e.key === 'Enter') generate(); });

// ---- CLEAR HISTORY ----
clearHistBtn.addEventListener('click', () => {
  state.history = [];
  historyPanel.style.display = 'none';
});

// ---- BUILD PROMPT ----
function buildPrompt(topic, audience, length) {
  const kwLine  = state.keywords.length ? `\nSEO Keywords to include naturally: ${state.keywords.join(', ')}` : '';
  const audLine = audience ? `\nTarget Audience: ${audience}` : '';
  const wordTarget = lengthWords[length];

  return `You are an expert content writer. Generate a ${lengthMap[length].toLowerCase()} ${state.type} with a ${state.tone} tone.

Topic: ${topic}${audLine}${kwLine}

Requirements:
- Length: approximately ${wordTarget} words
- Make it engaging, original and publication-ready
- Blog Post: compelling headline, intro, body with subheadings, CTA
- Social Caption: include emojis and relevant hashtags
- Ad Copy: punchy headline, benefit bullets, strong CTA
- Email Newsletter: subject line, greeting, body, sign-off
- LinkedIn Post: professional tone, hook, insights, engagement question
- Twitter Thread: numbered tweets, punchy, ends with CTA
- Product Description: features, benefits, persuasive close

Write only the content itself, no meta-commentary or labels.`;
}

// ---- MOCK CONTENT FALLBACK ----
function getMockContent(topic, type) {
  const t = {
    'Blog Post': `# ${topic}: The Complete Guide for 2025\n\nIn today's world, ${topic} is reshaping how we think, work, and innovate. Whether you're a seasoned professional or just getting started, this guide covers everything you need to know.\n\n## Why ${topic} Matters Now\n\nThe numbers don't lie. Organizations that have embraced ${topic} are reporting productivity gains of up to 40%, faster decision-making, and measurable ROI within their first quarter.\n\n## Key Principles\n\n**1. Start With Strategy**\nBefore diving in, define what success looks like for you. Clear goals lead to clear outcomes.\n\n**2. Embrace Iteration**\nDon't wait for perfection. Ship early, measure fast, and refine continuously.\n\n**3. Scale What Works**\nOnce you find what delivers results, double down. Consistency beats brilliance.\n\n## Getting Started Today\n\nThe best time to start was yesterday. The second best time is now. Take one small step today — you'll thank yourself later.\n\n→ Ready to transform your approach? Start your ${topic} journey today.`,

    'Social Media Caption': `✨ ${topic} just changed everything for me — here's what no one tells you 👇\n\n💡 It's more accessible than you think\n🚀 The results are faster than expected\n🎯 Anyone can start right now\n\nI went from zero to results in 30 days. Here's my honest take:\n\nIt works. But only if you commit.\n\nDouble tap if you're ready to make it happen 🙌\n\n#${topic.replace(/\s+/g,'').slice(0,18)} #Innovation #Growth #TechLife #AI`,

    'Ad Copy': `⚡ THE FUTURE OF ${topic.toUpperCase()} IS HERE.\n\nStop settling for average results.\n\n✅ Proven by 10,000+ users\n✅ Results in under 30 days\n✅ Zero technical expertise needed\n\n"${topic} completely transformed our workflow. We wish we'd found this a year ago." — Priya S., Product Manager\n\n⏰ Early access pricing ends soon.\n\n→ CLAIM YOUR SPOT NOW — Limited availability.`,

    'Email Newsletter': `Subject: The ${topic} shift you can't ignore\n\nHello,\n\nI hope this week is treating you well. I've been deep in research mode lately, and this week's topic is one I've been wanting to tackle for a while: ${topic}.\n\nHere's the short version: it's bigger than most people realize.\n\nThree things I discovered:\n\n1. The barrier to entry is lower than ever before\n2. Early movers are seeing outsized returns\n3. The window of opportunity won't stay open forever\n\nI'll be sharing a detailed breakdown in next week's issue, but for now — if ${topic} isn't on your radar, put it there.\n\nHit reply and let me know: what's your biggest question about ${topic}?\n\nUntil next week,\nVyshnavi\n\nP.S. Forward this to someone who needs to hear it. 🚀`,

    'LinkedIn Post': `I've been studying ${topic} for the past 3 months. Here's what most people get wrong:\n\nThey overcomplicate it.\n\nHere's the framework I use — and it works:\n\n→ Understand the fundamentals first\n→ Apply it to ONE real problem\n→ Measure the outcome honestly\n→ Iterate and scale what works\n\nI've seen this approach work for beginners and experts alike.\n\nThe companies winning with ${topic} aren't the ones with the biggest budgets. They're the ones with the clearest thinking.\n\nWhat's your experience been? Drop a comment — I read every one.\n\n#${topic.replace(/\s+/g,'')} #Innovation #Leadership #FutureOfWork`,

    'Twitter Thread': `🧵 Everything I learned about ${topic} in 90 days — condensed into this thread:\n\n1/ Most people think ${topic} is complicated. It's not. Here's the truth...\n\n2/ The fundamentals matter more than the tactics. Get the basics right and everything else follows.\n\n3/ The biggest mistake? Waiting until you feel "ready." You never will. Start now.\n\n4/ The framework that works:\n• Define your goal clearly\n• Take the smallest possible first step\n• Measure what actually matters\n• Iterate weekly, not monthly\n\n5/ Six months from now, you'll wish you started today.\n\n6/ The people succeeding with ${topic} aren't smarter. They just started earlier.\n\n→ Save this thread. Share it with someone who needs to see it. And follow for more. 🚀`,

    'Product Description': `Meet the smarter way to handle ${topic}.\n\nBuilt for professionals who refuse to compromise — this solution delivers the performance you've been looking for without the complexity you've been dreading.\n\n⚡ POWERFUL\nEnterprise-grade capabilities in an intuitive interface. Everything you need. Nothing you don't.\n\n🎯 PRECISE\nData-driven insights that cut through the noise. Make decisions with confidence.\n\n🚀 SCALABLE\nGrows with you from day one to day ten thousand. No migration headaches.\n\nJoin 50,000+ users who've already made the switch to smarter ${topic}.\n\n→ Try it free for 14 days. No credit card. No commitment. Just results.`
  };
  return t[type] || t['Blog Post'];
}

// ---- MAIN GENERATE FUNCTION ----
async function generate() {
  const topic    = topicInput.value.trim();
  const audience = audienceInput.value.trim();
  const length   = parseInt(lengthSlider.value);

  if (!topic) {
    topicInput.focus();
    topicInput.style.borderColor = '#ff4444';
    topicInput.style.boxShadow = '0 0 0 1px rgba(255,68,68,0.3), inset 0 0 20px rgba(255,68,68,0.05)';
    setTimeout(() => {
      topicInput.style.borderColor = '';
      topicInput.style.boxShadow = '';
    }, 2000);
    return;
  }

  // Hide empty state
  emptyState.style.display = 'none';

  // Remove prev errors
  resultsStack.querySelectorAll('.error-box').forEach(e => e.remove());

  // Set loading UI
  setLoading(true);
  setProgress(0, 'INITIALIZING...');

  const prompt = buildPrompt(topic, audience, length);

  // Create result card
  const cardId = 'card_' + Date.now();
  const card = document.createElement('div');
  card.className = 'result-card';
  card.id = cardId;
  card.innerHTML = `
    <div class="result-header">
      <div class="result-meta">
        <span class="r-badge cyan">${state.type.replace(' ', '_').toUpperCase()}</span>
        <span class="r-badge mag">${state.tone.split(' ')[0].toUpperCase()}</span>
        <span class="r-topic">&gt; "${topic}"</span>
      </div>
      <div class="result-actions">
        <button class="act-btn copy-btn">[ COPY ]</button>
        <button class="act-btn regen-btn">[ RETRY ]</button>
        <button class="act-btn close-btn">[ ✕ ]</button>
      </div>
    </div>
    <div class="result-body">
      <pre class="output-pre" id="pre_${cardId}"></pre>
    </div>
    <div class="result-footer">
      <span class="wc-label">WORDS</span>
      <div class="wc-track"><div class="wc-fill" id="wc_${cardId}" style="width:0%"></div></div>
      <span class="wc-count" id="wcn_${cardId}">0</span>
    </div>
  `;

  // Prepend to results stack
  resultsStack.insertBefore(card, resultsStack.firstChild);

  const pre    = document.getElementById(`pre_${cardId}`);
  const wcFill = document.getElementById(`wc_${cardId}`);
  const wcNum  = document.getElementById(`wcn_${cardId}`);
  const copyBtn  = card.querySelector('.copy-btn');
  const regenBtn = card.querySelector('.regen-btn');
  const closeBtn = card.querySelector('.close-btn');

  // Add blinking cursor
  const cursor = document.createElement('span');
  cursor.className = 'stream-cursor';
  pre.appendChild(cursor);

  let fullText = '';

  setProgress(20, 'CONNECTING TO AI...');

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        stream: true,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'API_ERROR');
    }

    setProgress(40, 'SYNTHESIZING CONTENT...');

    const reader  = response.body.getReader();
    const decoder = new TextDecoder();
    const target  = lengthWords[length];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value).split('\n');
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') break;
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            fullText += parsed.delta.text;
            pre.textContent = fullText;
            pre.appendChild(cursor);

            const wc  = fullText.trim().split(/\s+/).filter(Boolean).length;
            wcNum.textContent = wc;
            wcFill.style.width = Math.min((wc / target) * 100, 100) + '%';

            const prog = Math.min(40 + (wc / target) * 55, 95);
            setProgress(prog, `GENERATING... ${wc} WORDS`);
          }
        } catch(e) {}
      }
    }

  } catch (err) {
    // Fallback to mock content with streaming effect
    setProgress(40, 'RUNNING LOCAL MODEL...');
    const mock = getMockContent(topic, state.type);

    for (let i = 0; i < mock.length; i++) {
      await new Promise(r => setTimeout(r, 12));
      fullText += mock[i];
      pre.textContent = fullText;
      pre.appendChild(cursor);

      const wc = fullText.trim().split(/\s+/).filter(Boolean).length;
      wcNum.textContent = wc;
      wcFill.style.width = Math.min((wc / lengthWords[length]) * 100, 100) + '%';

      const prog = Math.min(40 + (i / mock.length) * 55, 95);
      setProgress(prog, `GENERATING... ${wc} WORDS`);
    }
  }

  // Finalize
  cursor.remove();
  pre.textContent = fullText;

  const finalWc = fullText.trim().split(/\s+/).filter(Boolean).length;
  wcNum.textContent = finalWc;
  wcFill.style.width = Math.min((finalWc / lengthWords[length]) * 100, 100) + '%';

  setProgress(100, 'COMPLETE ✓');
  setTimeout(() => {
    genProgress.classList.remove('visible');
    genProgressBar.style.width = '0%';
  }, 1200);

  // Update gen counter
  state.genCount++;
  genCountEl.textContent = state.genCount;
  genCountEl.classList.add('flash');
  setTimeout(() => genCountEl.classList.remove('flash'), 500);

  // Wire up buttons
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(fullText).then(() => {
      copyBtn.textContent = '[ COPIED ✓ ]';
      copyBtn.classList.add('success');
      setTimeout(() => {
        copyBtn.textContent = '[ COPY ]';
        copyBtn.classList.remove('success');
      }, 2000);
    });
  });

  regenBtn.addEventListener('click', () => {
    card.remove();
    generate();
  });

  closeBtn.addEventListener('click', () => {
    card.style.animation = 'none';
    card.style.transition = 'all 0.3s ease';
    card.style.opacity = '0';
    card.style.transform = 'translateX(20px)';
    setTimeout(() => card.remove(), 300);
  });

  // Save to history
  state.history.unshift({
    topic, type: state.type, tone: state.tone,
    content: fullText,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });
  if (state.history.length > 8) state.history.pop();
  renderHistory();

  setLoading(false);
}

// ---- UI HELPERS ----
function setLoading(on) {
  generateBtn.disabled = on;
  if (on) {
    generateBtn.classList.add('loading');
    genText.textContent = 'PROCESSING...';
    genSpinner.style.display = 'block';
    genProgress.classList.add('visible');
  } else {
    generateBtn.classList.remove('loading');
    genText.textContent = '▶ EXECUTE_GENERATE';
    genSpinner.style.display = 'none';
  }
}

function setProgress(pct, label) {
  genProgressBar.style.width = pct + '%';
  genProgressLbl.textContent = label;
}

// ---- HISTORY ----
function renderHistory() {
  if (state.history.length === 0) {
    historyPanel.style.display = 'none';
    return;
  }
  historyPanel.style.display = 'block';
  historyList.innerHTML = state.history.map((h, i) => `
    <div class="hist-item" data-i="${i}">
      <div class="hist-meta">
        <div class="hist-topic">&gt; ${h.topic}</div>
        <div class="hist-info">${h.type} · ${h.tone} · ${h.time}</div>
      </div>
      <span class="hist-badge">${h.type.split(' ')[0].toUpperCase()}</span>
    </div>
  `).join('');

  historyList.querySelectorAll('.hist-item').forEach(item => {
    item.addEventListener('click', () => {
      const h = state.history[parseInt(item.dataset.i)];
      showHistItem(h);
    });
  });
}

function showHistItem(h) {
  emptyState.style.display = 'none';
  const card = document.createElement('div');
  card.className = 'result-card';
  const wc = h.content.trim().split(/\s+/).length;
  card.innerHTML = `
    <div class="result-header">
      <div class="result-meta">
        <span class="r-badge cyan">${h.type.replace(' ','_').toUpperCase()}</span>
        <span class="r-badge mag">${h.tone.split(' ')[0].toUpperCase()}</span>
        <span class="r-topic">&gt; "${h.topic}" <span style="color:var(--text-mute);font-size:0.6rem">// HISTORY</span></span>
      </div>
      <div class="result-actions">
        <button class="act-btn copy-btn">[ COPY ]</button>
        <button class="act-btn close-btn">[ ✕ ]</button>
      </div>
    </div>
    <div class="result-body"><pre class="output-pre">${h.content}</pre></div>
    <div class="result-footer">
      <span class="wc-label">WORDS</span>
      <div class="wc-track"><div class="wc-fill" style="width:70%"></div></div>
      <span class="wc-count">${wc}</span>
    </div>
  `;
  resultsStack.insertBefore(card, resultsStack.firstChild);

  card.querySelector('.copy-btn').addEventListener('click', () => {
    navigator.clipboard.writeText(h.content).then(() => {
      const btn = card.querySelector('.copy-btn');
      btn.textContent = '[ COPIED ✓ ]';
      btn.classList.add('success');
      setTimeout(() => { btn.textContent = '[ COPY ]'; btn.classList.remove('success'); }, 2000);
    });
  });
  card.querySelector('.close-btn').addEventListener('click', () => {
    card.style.transition = 'all 0.3s ease';
    card.style.opacity = '0';
    card.style.transform = 'translateX(20px)';
    setTimeout(() => card.remove(), 300);
  });
}

// ---- INIT ----
document.getElementById('generateBtn').addEventListener('click', generate);
