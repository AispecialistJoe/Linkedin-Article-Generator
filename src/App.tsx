/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Linkedin, 
  Settings, 
  Send, 
  Copy, 
  Download, 
  Moon, 
  Sun, 
  Loader2, 
  ChevronRight,
  Target,
  Zap,
  Search,
  FileText,
  Share2,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini AI
const getAI = (apiKey?: string) => new GoogleGenAI({ apiKey: apiKey || process.env.GEMINI_API_KEY || '' });

type OutputData = {
  angles: string;
  seo: string;
  article: string;
  post: string;
  hashtags: string;
};

export default function App() {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Founders & Entrepreneurs');
  const [tone, setTone] = useState('Professional & Authoritative');
  const [wordCount, setWordCount] = useState('500');
  const [goal, setGoal] = useState('Thought Leadership');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<OutputData | null>(null);
  const [activeTab, setActiveTab] = useState<'angles' | 'seo' | 'article' | 'post' | 'hashtags'>('article');
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiModal, setShowApiModal] = useState(false);

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('viral_ai_api_key');
    if (savedKey) setApiKey(savedKey);
    else if (!process.env.GEMINI_API_KEY) setShowApiModal(true);
  }, []);

  const saveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('viral_ai_api_key', key);
    setShowApiModal(false);
  };

  const handleGenerate = async () => {
    if (!topic) return;
    
    const currentKey = apiKey || process.env.GEMINI_API_KEY;
    if (!currentKey) {
      setShowApiModal(true);
      return;
    }

    setLoading(true);
    const aiInstance = getAI(apiKey);
    
    try {
      const prompt = `
        You are a world-class LinkedIn ghostwriter and SEO expert.
        Generate viral content for the following:
        Topic: ${topic}
        Target Audience: ${audience}
        Tone: ${tone}
        Word Count: ${wordCount}
        Goal: ${goal}

        Return the response in the following JSON format:
        {
          "angles": "3-5 viral angle suggestions with explanations",
          "seo": "Primary, secondary, and long-tail keywords",
          "article": "A full-length LinkedIn article",
          "post": "A short LinkedIn post version",
          "hashtags": "A list of relevant hashtags (trending, niche, and broad)"
        }

        Requirements for Article:
        - Structure: Introduction (hooky), Main Content (detailed), and Summary/Conclusion at the end.
        - Formatting: Use point-by-point bulleted formats for lists or key takeaways.
        - Data Visualization: Include a simple text-based table (using markdown | | |) if comparing data, listing pros/cons, or summarizing key metrics/steps.
        - Readability: Use short paragraphs and clear headings.

        Requirements for Post:
        - Designed for high engagement with emojis and whitespace.

        Requirements for Hashtags:
        - Provide 10-15 hashtags categorized by type.
      `;

      const response = await aiInstance.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              angles: { type: Type.STRING },
              seo: { type: Type.STRING },
              article: { type: Type.STRING },
              post: { type: Type.STRING },
              hashtags: { type: Type.STRING }
            },
            required: ["angles", "seo", "article", "post", "hashtags"]
          }
        }
      });

      const content = JSON.parse(response.text || '{}');
      setOutput(content);
      setActiveTab('article');
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Generation failed. Please check your API key and try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!output) return;
    const text = output[activeTab];
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadContent = () => {
    if (!output) return;
    const text = output[activeTab];
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linkedin-${activeTab}-${Date.now()}.txt`;
    a.click();
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-editorial-bg text-editorial-ink'}`}>
      {/* Header */}
      <header className={`px-8 py-6 border-b flex items-center justify-between transition-colors ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-editorial-sidebar border-editorial-border'}`}>
        <div className="flex items-center space-x-4">
          <div className="font-serif italic font-bold text-2xl tracking-tighter">ViralAI</div>
          <div className="flex items-center space-x-3">
            <span className={`text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-bold ${
              apiKey || process.env.GEMINI_API_KEY ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {apiKey || process.env.GEMINI_API_KEY ? 'API Ready' : 'API Required'}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowApiModal(true)}
            className={`p-2 rounded-full transition-colors ${darkMode ? 'text-gray-400 hover:text-white' : 'text-editorial-muted hover:text-editorial-ink'}`}
            title="API Settings"
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full transition-colors ${darkMode ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-editorial-bg text-editorial-muted hover:bg-editorial-border shadow-sm'}`}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-[320px_1fr] overflow-hidden">
        {/* Sidebar / Input Pane */}
        <aside className={`p-8 flex flex-col gap-6 border-r transition-colors overflow-y-auto custom-scrollbar ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-editorial-sidebar border-editorial-border'}`}>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Article Topic</label>
            <input 
              type="text" 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Remote work trends"
              className={`w-full px-3 py-2.5 rounded border text-sm transition-all outline-none ${
                darkMode 
                  ? 'bg-gray-900 border-gray-700 focus:border-editorial-accent' 
                  : 'bg-editorial-bg border-editorial-border focus:border-editorial-accent'
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Target Audience</label>
            <select 
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className={`w-full px-3 py-2.5 rounded border text-sm outline-none ${
                darkMode ? 'bg-gray-900 border-gray-700' : 'bg-editorial-bg border-editorial-border'
              }`}
            >
              <option>Founders & Entrepreneurs</option>
              <option>Product Managers</option>
              <option>Agile Leaders</option>
              <option>Students & Grads</option>
              <option>Marketing Professionals</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Writing Tone</label>
            <select 
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className={`w-full px-3 py-2.5 rounded border text-sm outline-none ${
                darkMode ? 'bg-gray-900 border-gray-700' : 'bg-editorial-bg border-editorial-border'
              }`}
            >
              <option>Professional & Authoritative</option>
              <option>Storytelling & Personal</option>
              <option>Bold & Controversial</option>
              <option>Educational & Helpful</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Content Goal</label>
            <select 
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className={`w-full px-3 py-2.5 rounded border text-sm outline-none ${
                darkMode ? 'bg-gray-900 border-gray-700' : 'bg-editorial-bg border-editorial-border'
              }`}
            >
              <option>Thought Leadership</option>
              <option>Lead Generation</option>
              <option>Personal Branding</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Word Count</label>
            <select 
              value={wordCount}
              onChange={(e) => setWordCount(e.target.value)}
              className={`w-full px-3 py-2.5 rounded border text-sm outline-none ${
                darkMode ? 'bg-gray-900 border-gray-700' : 'bg-editorial-bg border-editorial-border'
              }`}
            >
              <option value="500">~500 words</option>
              <option value="1000">~1000 words</option>
              <option value="1500">~1500 words</option>
            </select>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !topic}
            className={`mt-auto w-full py-4 rounded font-bold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all ${
              loading || !topic 
                ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                : 'bg-editorial-ink hover:bg-black text-white active:scale-[0.98]'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                <span>Generating...</span>
              </>
            ) : (
              <span>Generate Viral Content</span>
            )}
          </button>

          <div className="text-[10px] text-editorial-muted text-center uppercase tracking-widest opacity-60">
            Powered by Gemini AI
          </div>
        </aside>

        {/* Content Area / Output Pane */}
        <section className="p-8 flex flex-col gap-8 overflow-y-auto custom-scrollbar">
          <nav className="flex gap-8 border-b border-editorial-border">
            {[
              { id: 'article', label: 'Full Article' },
              { id: 'angles', label: 'Viral Angles' },
              { id: 'seo', label: 'SEO & Keywords' },
              { id: 'post', label: 'Social Post' },
              { id: 'hashtags', label: 'Hashtags' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3 text-xs font-bold uppercase tracking-wider transition-all relative ${
                  activeTab === tab.id 
                    ? 'text-editorial-ink' 
                    : 'text-editorial-muted hover:text-editorial-ink'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-editorial-ink"
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {output ? (
                <motion.div 
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`content-card p-10 rounded-lg border shadow-sm flex flex-col h-full min-h-[500px] transition-colors ${
                    darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-editorial-border'
                  }`}
                >
                  {activeTab === 'article' && (
                    <div className="article-header mb-8">
                      <span className="bg-[#FFF4E5] text-[#B76E00] px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider mb-4 inline-block">98% Predicted Virality</span>
                      <h1 className="font-serif text-4xl font-bold leading-tight tracking-tighter mb-4">
                        {topic || "Your Viral Article Title"}
                      </h1>
                      <div className="flex items-center gap-3 text-xs text-editorial-muted italic">
                        <span>{wordCount} Words</span>
                        <span>&bull;</span>
                        <span>Tone: {tone.split(' ')[0]}</span>
                        <span>&bull;</span>
                        <span>Target: {audience.split(' ')[0]}</span>
                      </div>
                    </div>
                  )}

                  <div className={`flex-1 font-serif text-lg leading-relaxed ${darkMode ? 'text-gray-300' : 'text-[#333]'}`}>
                    <div className="whitespace-pre-wrap">
                      {output[activeTab]}
                    </div>
                  </div>

                  <footer className="mt-12 pt-6 border-t border-editorial-border flex justify-between items-center">
                    <div className="flex gap-3">
                      <button 
                        onClick={handleGenerate}
                        className={`px-4 py-2 rounded border text-[11px] font-bold uppercase tracking-wider transition-all ${
                          darkMode ? 'bg-gray-900 border-gray-700 hover:bg-gray-700' : 'bg-transparent border-editorial-border hover:bg-editorial-bg'
                        }`}
                      >
                        Regenerate
                      </button>
                      <button 
                        onClick={() => alert("Prompt editing coming soon!")}
                        className={`px-4 py-2 rounded border text-[11px] font-bold uppercase tracking-wider transition-all ${
                          darkMode ? 'bg-gray-900 border-gray-700 hover:bg-gray-700' : 'bg-transparent border-editorial-border hover:bg-editorial-bg'
                        }`}
                      >
                        Edit Prompt
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={downloadContent}
                        className={`p-2 rounded border transition-all ${
                          darkMode ? 'bg-gray-900 border-gray-700 hover:bg-gray-700' : 'bg-transparent border-editorial-border hover:bg-editorial-bg'
                        }`}
                      >
                        <Download size={16} />
                      </button>
                      <button 
                        onClick={copyToClipboard}
                        className={`px-6 py-2.5 rounded font-bold text-[11px] uppercase tracking-widest transition-all ${
                          copied 
                            ? 'bg-green-600 text-white' 
                            : 'bg-editorial-ink hover:bg-black text-white'
                        }`}
                      >
                        {copied ? 'Copied!' : 'Copy to Clipboard'}
                      </button>
                    </div>
                  </footer>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-40">
                  <div className="w-16 h-16 bg-editorial-border rounded-full flex items-center justify-center mb-6">
                    <FileText size={32} className="text-editorial-muted" />
                  </div>
                  <h3 className="font-serif text-2xl mb-2">Ready to go viral?</h3>
                  <p className="text-sm max-w-xs">Enter a topic in the sidebar and click generate to create your next high-performing LinkedIn article.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* API Key Modal */}
      <AnimatePresence>
        {showApiModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`w-full max-w-md p-8 rounded-2xl shadow-2xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-2xl font-bold">API Settings</h2>
                <button onClick={() => setShowApiModal(false)} className="text-gray-400 hover:text-gray-600">
                  <Check size={20} />
                </button>
              </div>
              
              <div className="space-y-4">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Enter your Google Gemini API Key. This key is stored locally in your browser and never sent to any other server.
                </p>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-editorial-muted uppercase tracking-wider">Gemini API Key</label>
                  <input 
                    type="password" 
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Paste your API key here..."
                    className={`w-full px-4 py-3 rounded-xl outline-none border transition-all ${
                      darkMode ? 'bg-gray-900 border-gray-700 focus:border-editorial-accent' : 'bg-gray-50 border-gray-200 focus:border-editorial-accent'
                    }`}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setShowApiModal(false)}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                      darkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => saveApiKey(apiKey)}
                    className="flex-1 py-3 rounded-xl font-bold text-sm bg-editorial-ink text-white hover:bg-black transition-all"
                  >
                    Save Key
                  </button>
                </div>
                <p className="text-[10px] text-center text-editorial-muted pt-2">
                  Don't have a key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-editorial-accent hover:underline">Get one for free here</a>.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
