import { useState, useRef, useEffect } from 'react';
import { Send, ShieldAlert, RotateCcw } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { NetworkBackdrop } from '../components/NetworkBackdrop';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const STARTER_PROMPTS = [
  'What is SIP and how does rupee-cost averaging work?',
  'SIP vs Lump Sum — when is each generally studied?',
  'What is an expense ratio in mutual funds?',
  'Explain XIRR vs CAGR with a simple example.',
  'How does inflation affect my long-term savings?',
  'Explain the difference between SWP and STP.',
];

export function DekhoAiPage() {
  usePageMeta(
    'DEKHO AI — Your Financial Learning Companion',
    'Ask general financial education questions about SIP, SWP, STP, XIRR, expense ratios, mutual fund categories, and inflation.'
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleReset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setMessages([]);
  };

  const askQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const nextHistory = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/dekho-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, history: nextHistory }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok || !contentType.includes('text/event-stream') || !res.body) {
        const json = await res.json().catch(() => ({}));
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: json.error || 'DEKHO AI could not respond right now.',
            isError: true,
          },
        ]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamText = '';
      let bubbleCreated = false;
      let streamError: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';

        for (const block of blocks) {
          const lines = block.split('\n');
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice(5).trim());
            }
          }
          if (dataLines.length === 0) continue;
          const payload = JSON.parse(dataLines.join('\n')) as {
            delta?: string;
            error?: string;
          };

          if (eventName === 'error' || payload.error) {
            streamError = payload.error || 'Unable to complete response.';
          } else if (payload.delta) {
            streamText += payload.delta;
            if (!bubbleCreated) {
              bubbleCreated = true;
              setMessages((prev) => [
                ...prev,
                { id: assistantId, role: 'assistant', text: streamText },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: streamText } : m))
              );
            }
          }
        }
      }

      if (streamError) {
        if (bubbleCreated) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, text: streamError!, isError: true }
                : m
            )
          );
        } else {
          setMessages((prev) => [
            ...prev,
            { id: assistantId, role: 'assistant', text: streamError!, isError: true },
          ]);
        }
      } else if (!streamText.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            text: 'Received an empty response from DEKHO AI. Please try again.',
            isError: true,
          },
        ]);
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== assistantId || m.text.length > 0),
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error reaching the DEKHO AI server endpoint. Please try again.',
          isError: true,
        },
      ]);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-12">
      <div className="relative overflow-hidden rounded-2xl mfd-surface-navy-3d text-white mb-6">
        <div className="h-1 w-full bg-[#08B4D2]" aria-hidden="true" />
        <NetworkBackdrop density="low" interactive={false} />
        <div className="relative z-10 p-6 md:p-8">
          <div className="text-xs font-medium text-[#7DDDF4] tracking-wide mb-2">
            Investor Literacy Assistant · Educational Scope Only
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            DEKHO AI — Your Financial Learning Companion
          </h1>
          <p className="mt-2 text-sm md:text-base text-slate-300 max-w-2xl">
            Explore mutual fund concepts, terminology, taxation principles, and planning math in plain English.
          </p>
        </div>
      </div>

      {/* Regulatory Boundary Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-[#DCEBF0] mb-6 text-xs text-[#536579] leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#092D55]">Education Only — Not Investment Advice:</strong> DEKHO AI explains concepts aligned with AMFI &amp; SEBI investor literacy standards. It never invents NAVs, live market figures, or personalized buy/sell recommendations.
        </div>
      </div>

      {/* Conversation Surface */}
      <div className="bg-white border border-[#DCEBF0] rounded-2xl overflow-hidden flex flex-col min-h-[460px]">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#DCEBF0] bg-[#E4F3F8]/60">
          <span className="text-xs font-semibold text-[#092D55]">Learning Session</span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#536579] hover:text-[#092D55] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset chat</span>
            </button>
          )}
        </div>

        <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[520px]">
          {messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-[#536579]">
                Choose a common beginner question below or type your own:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void askQuestion(prompt)}
                    className="text-left p-3.5 rounded-xl border border-[#DCEBF0] bg-[#E4F3F8]/60 hover:bg-white hover:border-[#08B4D2] text-sm text-[#092D55] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#073B82] text-white'
                      : m.isError
                      ? 'bg-[#FFFBEB] border border-[#D99B26] text-[#092D55]'
                      : 'bg-[#E4F3F8] border border-[#DCEBF0] text-[#092D55]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))
          )}

          {loading && messages[messages.length - 1]?.role === 'user' && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl bg-[#E4F3F8] border border-[#DCEBF0] text-sm text-[#536579]">
                Preparing explanation...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askQuestion(input);
          }}
          className="p-4 border-t border-[#DCEBF0] flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask an educational question (e.g., What is Sharpe ratio?)"
            aria-label="Ask DEKHO AI a financial education question"
            className="flex-1 px-4 py-2.5 rounded-lg border border-[#DCEBF0] text-sm text-[#092D55] outline-none focus:border-[#092D55]"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            aria-label="Send question"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0077A3] text-white text-sm font-semibold hover:bg-[#006086] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
