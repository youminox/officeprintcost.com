"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT } from "@/lib/client-constants";
import { detectUserAmazonRegion } from "@/lib/amazon";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  category_name?: string;
  url: string;
}

interface RecommendedProduct {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  urlUS: string;
  urlES?: string;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  options?: string[];
  articles?: RecommendedArticle[];
  products?: RecommendedProduct[];
}

const DEFAULT_WELCOME =
  "Hi! 👋 I am the OfficePrintCost.com AI Print Cost Advisor (fast mini model). Share your monthly B&W and color pages, printer models, or toner/ink costs—I will calculate cost per page, compare 3-year Laser vs. Ink Tank TCO, find your exact break-even page count, and recommend matching Amazon US supplies.";

const INITIAL_CHIPS = [
  "Laser vs EcoTank for 1,200 pages/mo",
  "When does paying $200 more upfront pay off?",
  "3-year TCO: Brother HL-L2460DW vs EcoTank ET-3850",
  "Best compatible TN830XL toner on Amazon US",
];

export default function OfficePrintCostChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("web");
  const [region, setRegion] = useState<"US" | "ES">("US");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    let vid = window.localStorage.getItem("opc_visitor_id");
    if (!vid) {
      vid = `v_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      window.localStorage.setItem("opc_visitor_id", vid);
    }
    setVisitorId(vid);
    const savedSid = window.localStorage.getItem("opc_chat_session_id");
    if (savedSid) setSessionId(savedSid);

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg.is_enabled === false) setEnabled(false);
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            text: cfg.welcome_message || DEFAULT_WELCOME,
            options: INITIAL_CHIPS,
          },
        ]);
      })
      .catch(() => {
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            text: DEFAULT_WELCOME,
            options: INITIAL_CHIPS,
          },
        ]);
      });

    const onOpen = (ev: Event) => {
      setOpen(true);
      const custom = ev as CustomEvent<{ prompt?: string }>;
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };
    window.addEventListener("opc:open-chat", onOpen);
    return () => window.removeEventListener("opc:open-chat", onOpen);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const track = (
    type: "amazon" | "article",
    targetId: string,
    title: string,
    url: string
  ) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: targetId,
        article_title: title,
        category: type,
        target_url: url,
        page_url: window.location.href,
      }),
      keepalive: true,
    }).catch(() => {});
  };

  const sendText = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setInput("");
    const userMsg: ChatMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: window.location.href,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data.session_id && data.session_id !== sessionId) {
        setSessionId(data.session_id);
        window.localStorage.setItem("opc_chat_session_id", data.session_id);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            "Share your monthly B&W and color pages plus printer models to compare 3-year TCO and break-even volume.",
          options: Array.isArray(data.suggested_options)
            ? data.suggested_options
            : [],
          articles: Array.isArray(data.recommended_articles)
            ? data.recommended_articles
            : [],
          products: Array.isArray(data.recommended_products)
            ? data.recommended_products
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "assistant",
          text: "Connection hiccup—please try again or open our interactive 3-Year Print TCO Calculator.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendText(input);
  };

  if (!enabled) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[65] sm:bottom-6 sm:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open OfficePrintCost AI Print Cost Advisor"
          className="group flex items-center gap-3 rounded-full border border-white/15 bg-[#071320] py-2.5 pl-3.5 pr-4 text-left text-white shadow-[0_20px_50px_-15px_rgba(7,19,32,0.85)] transition hover:-translate-y-0.5 hover:border-[#34d399]"
        >
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#0284c7] to-[#10b981] text-lg shadow">
            🖨️
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#071320] bg-[#a3e635]" />
          </span>
          <span className="hidden sm:block">
            <span className="block font-display text-xs font-extrabold text-[#a3e635]">
              AI Print Cost Advisor
            </span>
            <span className="block text-[11px] text-white/80">
              Ask TCO, break-even &amp; toner SKUs
            </span>
          </span>
        </button>
      ) : (
        <div className="flex h-[min(82vh,620px)] w-[min(94vw,400px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#071320] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#0284c7] to-[#10b981] text-base">
                🖨️
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">
                  OfficePrintCost AI Advisor
                </p>
                <p className="text-[11px] text-[#a3e635]">
                  US Small-Office TCO · Mini Model
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 bg-[#f7fafd] p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#0284c7] text-white rounded-br-sm"
                      : "bg-white border border-[var(--line)] text-opcink rounded-bl-sm shadow-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {m.products.map((prod) => {
                      const targetUrl =
                        region === "ES" && prod.urlES ? prod.urlES : prod.urlUS;
                      return (
                        <a
                          key={prod.id}
                          href={targetUrl}
                          target="_blank"
                          rel="sponsored nofollow noopener noreferrer"
                          onClick={() => track("amazon", prod.id, prod.title, targetUrl)}
                          className="block rounded-xl border border-amber-300 bg-amber-50/90 p-2.5 text-xs transition hover:border-amber-500"
                        >
                          <span className="block text-[10px] font-extrabold uppercase text-amber-800">
                            {prod.badge} · Amazon {region}
                          </span>
                          <span className="mt-0.5 block font-bold text-opcink">
                            {prod.title} →
                          </span>
                        </a>
                      );
                    })}
                  </div>
                )}

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-1.5">
                    {m.articles.map((art) => (
                      <Link
                        key={art.slug}
                        href={`/${art.category}/${art.slug}/`}
                        onClick={() =>
                          track("article", art.slug, art.title, art.url)
                        }
                        className="block rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs hover:border-opccyan"
                      >
                        <span className="block text-[10px] font-bold uppercase text-opccyandeep">
                          {art.category_name || art.category}
                        </span>
                        <span className="font-semibold text-opcink">
                          {art.title} →
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendText(opt)}
                        className="rounded-full border border-[#0284c7]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-opccyandeep hover:bg-[#f1f7fc]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs text-[var(--muted)]">
                <span className="h-2 w-2 animate-ping rounded-full bg-opcemerald" />
                Calculating print TCO &amp; break-even...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about laser vs ink tank, CPP, or toner SKUs..."
              className="flex-1 rounded-xl border border-[var(--line)] bg-slate-50 px-3 py-2 text-xs text-opcink outline-none focus:border-opccyan"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn btn-primary !rounded-xl !px-4 !py-2 text-xs disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
