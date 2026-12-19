"use client";

import { useState, useRef, useEffect } from "react";
import Markdown from "@/components/Markdown";
import Icone from "@/components/Icone";

export default function LessonChat({ moduleTitle, lessonTitle, piste, lecon }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const greeting = `Bonjour ! Tu étudies **${lessonTitle}** dans le module *${moduleTitle}*.\nPose-moi n'importe quelle question sur cette leçon, je suis là pour t'aider !`;

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 100);
    if (messages.length > 0) return;

    // La conversation de cette leçon a peut-être déjà eu lieu — hier, ou sur un
    // autre appareil. On la reprend là où elle s'est arrêtée, et on ne montre
    // le message d'accueil que s'il n'y a vraiment rien.
    let annule = false;
    fetch(`/api/chat/historique?piste=${encodeURIComponent(piste)}&lecon=${encodeURIComponent(lecon)}`)
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .catch(() => ({ messages: [] }))
      .then((d) => {
        if (annule) return;
        setMessages(d.messages?.length ? d.messages : [{ role: "assistant", content: greeting }]);
      });

    return () => {
      annule = true;
    };
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Deux identifiants suffisent : le serveur retrouve le titre, le texte
        // de la leçon et l'avancement de l'apprenant tout seul.
        body: JSON.stringify({ messages: next, piste, lecon }),
      });
      const data = await res.json();
      setMessages(m => [...m, {
        role: "assistant",
        content: res.ok && data.reply ? data.reply : "Erreur. Vérifie ta connexion ou ta clé API dans Paramètres.",
      }]);
    } catch {
      setMessages(m => [...m, { role: "assistant", content: "Erreur réseau. Réessaie dans un instant." }]);
    }
    setLoading(false);
  };

  return (
    <>
      {/* Panneau de chat */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col bg-ink-900 border border-ink-700 rounded-2xl shadow-lg animate-lesson-chat-in"
          style={{ height: "420px" }}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-ink-700 shrink-0">
            <div>
              <p className="text-sm font-semibold text-white">Tuteur AI</p>
              <p className="text-xs text-slate-500 truncate max-w-[220px]">{lessonTitle}</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-white transition-colors text-lg leading-none"><Icone nom="croix" /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-accent text-white rounded-br-sm"
                    : "bg-ink-800 text-slate-200 rounded-bl-sm"
                }`}>
                  {m.role === "assistant" ? <Markdown text={m.content} /> : m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="bg-ink-800 rounded-2xl rounded-bl-sm px-3 py-2">
                  <span className="text-sm text-slate-400">Le tuteur réfléchit…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={e => { e.preventDefault(); send(); }}
            className="flex gap-2 px-3 py-3 border-t border-ink-700 shrink-0">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Je ne comprends pas…"
              disabled={loading}
              className="flex-1 bg-ink-950 border border-ink-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-accent placeholder:text-slate-600 disabled:opacity-50"
            />
            <button type="submit" disabled={loading || !input.trim()}
              className="btn-primary text-sm px-3 disabled:opacity-40">
              <Icone nom="envoyer" />
            </button>
          </form>
        </div>
      )}

      {/* Bouton flottant */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Poser une question au tuteur"
        title="Poser une question au tuteur"
        className={`fixed bottom-6 right-6 z-50 h-12 px-4 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium transition-colors ${
          open
            ? "bg-ink-700 border border-ink-600 text-slate-300"
            : "bg-accent text-white"
        }`}
      >
        <Icone nom={open ? "croix" : "question"} className="text-lg" />
        <span className="hidden sm:block">{open ? "Fermer" : "Demander au tuteur"}</span>
      </button>

      <style>{`
        @keyframes lesson-chat-in {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-lesson-chat-in { animation: lesson-chat-in 0.2s ease-out; }
      `}</style>
    </>
  );
}
