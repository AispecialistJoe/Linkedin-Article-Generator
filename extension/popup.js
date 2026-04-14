// LinkedIn Viral Article Generator AI - popup.js

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

// State
let currentOutput = {
  angles: '',
  seo: '',
  article: '',
  post: ''
};

// DOM Elements
const topicInput = document.getElementById('topic');
const audienceSelect = document.getElementById('audience');
const toneSelect = document.getElementById('tone');
const wordCountSelect = document.getElementById('word-count');
const goalSelect = document.getElementById('goal');
const generateBtn = document.getElementById('generate-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const outputPanel = document.getElementById('output-panel');
const inputPanel = document.getElementById('input-panel');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const settingsBtn = document.getElementById('settings-btn');
const apiConfig = document.getElementById('api-config');
const apiKeyInput = document.getElementById('api-key-input');
const saveApiKeyBtn = document.getElementById('save-api-key');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');
const darkModeToggle = document.getElementById('dark-mode-toggle');

// Initialize
chrome.storage.local.get(['gemini_api_key', 'dark_mode'], (result) => {
  if (result.gemini_api_key) {
    apiKeyInput.value = result.gemini_api_key;
  } else {
    apiConfig.classList.remove('hidden');
  }
  
  if (result.dark_mode) {
    document.body.classList.add('dark-mode');
    applyDarkMode(true);
  }
});

// Event Listeners
darkModeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  chrome.storage.local.set({ dark_mode: isDark });
  applyDarkMode(isDark);
});

function applyDarkMode(isDark) {
  if (isDark) {
    document.body.classList.add('bg-gray-900', 'text-white');
    document.body.classList.remove('bg-gray-50', 'text-gray-900');
    document.querySelectorAll('.bg-white').forEach(el => {
      el.classList.add('bg-gray-800', 'border-gray-700');
      el.classList.remove('bg-white', 'border-gray-100');
    });
  } else {
    document.body.classList.remove('bg-gray-900', 'text-white');
    document.body.classList.add('bg-gray-50', 'text-gray-900');
    document.querySelectorAll('.bg-gray-800').forEach(el => {
      el.classList.remove('bg-gray-800', 'border-gray-700');
      el.classList.add('bg-white', 'border-gray-100');
    });
  }
}

// Event Listeners
settingsBtn.addEventListener('click', () => {
  apiConfig.classList.toggle('hidden');
});

// Load history on startup
chrome.storage.local.get(['generation_history'], (result) => {
  if (result.generation_history) {
    // You could implement a history UI here
    console.log('History loaded:', result.generation_history);
  }
});

saveApiKeyBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if (key) {
    chrome.storage.local.set({ gemini_api_key: key }, () => {
      apiConfig.classList.add('hidden');
      alert('API Key saved successfully!');
    });
  }
});

generateBtn.addEventListener('click', async () => {
  const topic = topicInput.value.trim();
  if (!topic) {
    alert('Please enter a topic or title.');
    return;
  }

  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) {
    apiConfig.classList.remove('hidden');
    alert('Please enter your Gemini API Key first.');
    return;
  }

  setLoading(true);

  try {
    const inputs = {
      topic,
      audience: audienceSelect.value,
      tone: toneSelect.value,
      wordCount: wordCountSelect.value,
      goal: goalSelect.value
    };

    // Generate all content in one go for efficiency (or multiple calls if preferred)
    // We'll use a structured prompt to get JSON back
    const prompt = `
      You are a world-class LinkedIn ghostwriter and SEO expert.
      Generate viral content for the following:
      Topic: ${inputs.topic}
      Target Audience: ${inputs.audience}
      Tone: ${inputs.tone}
      Word Count: ${inputs.wordCount}
      Goal: ${inputs.goal}

      Return the response in the following JSON format:
      {
        "angles": "3-5 viral angle suggestions with explanations",
        "seo": "Primary, secondary, and long-tail keywords",
        "article": "A full-length LinkedIn article with hook, intro, sections, examples, and CTA",
        "post": "A short LinkedIn post version (150-300 words) with emojis and spacing"
      }

      Requirements:
      - Angles should be curiosity-driven (Contrarian, Story-based, Data-backed).
      - Article should be optimized for readability (short paragraphs, whitespace).
      - Post should be designed for high engagement.
    `;

    const response = await fetch(`${API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message);
    }

    const content = JSON.parse(data.candidates[0].content.parts[0].text);
    currentOutput = content;

    // Save to history
    chrome.storage.local.get(['generation_history'], (result) => {
      const history = result.generation_history || [];
      history.unshift({
        topic: inputs.topic,
        timestamp: new Date().toISOString(),
        content: content
      });
      // Keep only last 10
      chrome.storage.local.set({ generation_history: history.slice(0, 10) });
    });

    displayOutput();
    outputPanel.classList.remove('hidden');
    
  } catch (error) {
    console.error(error);
    alert('Error generating content: ' + error.message);
  } finally {
    setLoading(false);
  }
});

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.getAttribute('data-tab');
    switchTab(tab);
  });
});

copyBtn.addEventListener('click', () => {
  const activeTab = document.querySelector('.tab-btn.tab-active').getAttribute('data-tab');
  const text = currentOutput[activeTab];
  navigator.clipboard.writeText(text).then(() => {
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<span>Copied!</span>';
    setTimeout(() => copyBtn.innerHTML = originalText, 2000);
  });
});

downloadBtn.addEventListener('click', () => {
  const activeTab = document.querySelector('.tab-btn.tab-active').getAttribute('data-tab');
  const text = currentOutput[activeTab];
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `linkedin-${activeTab}-${Date.now()}.txt`;
  a.click();
});

// Helpers
function setLoading(isLoading) {
  if (isLoading) {
    generateBtn.disabled = true;
    loadingSpinner.classList.remove('hidden');
    generateBtn.querySelector('span').textContent = 'Generating...';
  } else {
    generateBtn.disabled = false;
    loadingSpinner.classList.add('hidden');
    generateBtn.querySelector('span').textContent = 'Generate Viral Content';
  }
}

function switchTab(tabId) {
  tabBtns.forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('tab-active');
    } else {
      btn.classList.remove('tab-active');
    }
  });

  tabPanes.forEach(pane => {
    if (pane.id === `${tabId}-content`) {
      pane.classList.remove('hidden');
    } else {
      pane.classList.add('hidden');
    }
  });
}

function displayOutput() {
  document.getElementById('angles-content').innerHTML = formatText(currentOutput.angles);
  document.getElementById('seo-content').innerHTML = formatText(currentOutput.seo);
  document.getElementById('article-content').innerHTML = formatText(currentOutput.article);
  document.getElementById('post-content').innerHTML = formatText(currentOutput.post);
}

function formatText(text) {
  if (!text) return '';
  // Simple markdown-like formatting for the popup
  return text
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/### (.*?)(<br>|$)/g, '<h3 class="text-sm font-bold mt-4 mb-2">$1</h3>')
    .replace(/## (.*?)(<br>|$)/g, '<h2 class="text-base font-bold mt-6 mb-3">$1</h2>');
}
