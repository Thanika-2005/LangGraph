"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Cpu,
  Smile,
  HelpCircle,
  Frown,
  Send,
  Sparkles,
  RefreshCw,
  User,
  Server,
  Activity,
  Check,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sentiment?: "positive" | "negative" | "neutral";
  timestamp: Date;
}

type ActiveStep =
  | "idle"
  | "analyzing"
  | "routing_positive"
  | "routing_neutral"
  | "routing_negative"
  | "completed";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am the Sentiment Router AI. Type any message, and I'll analyze its sentiment and route it dynamically through a dedicated LangGraph workflow. Positive, negative, or neutral inputs will trigger completely different AI response handlers!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Visualization state
  const [activeStep, setActiveStep] = useState<ActiveStep>("idle");
  const [currentSentiment, setCurrentSentiment] = useState<
    "positive" | "negative" | "neutral" | null
  >(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat window
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Preset queries for quick testing
  const presets = [
    {
      label: "Positive Query",
      text: "I am absolutely thrilled with this new release! The interface is beautiful, response times are lightning-fast, and it solved my problem immediately. Excellent work!",
      icon: <Smile className="w-4 h-4 text-emerald-400" />,
      className: "border-emerald-500/20 hover:border-emerald-500/50 bg-emerald-950/10 text-emerald-300",
    },
    {
      label: "Neutral Query",
      text: "Can you tell me how to access the settings panel and where I can download the PDF documentation for the latest release?",
      icon: <HelpCircle className="w-4 h-4 text-slate-400" />,
      className: "border-slate-500/20 hover:border-slate-500/50 bg-slate-950/10 text-slate-300",
    },
    {
      label: "Negative Query",
      text: "This is completely unusable. The application keeps crashing every time I upload a file, and I've already lost two hours of work. I need this resolved urgently.",
      icon: <Frown className="w-4 h-4 text-rose-400" />,
      className: "border-rose-500/20 hover:border-rose-500/50 bg-rose-950/10 text-rose-300",
    },
  ];

  const handleSubmit = async (e: React.FormEvent | string) => {
    const textQuery = typeof e === "string" ? e : input;
    if (!textQuery.trim() || isLoading) return;

    // Reset states
    setInput("");
    setError(null);
    setIsLoading(true);
    setCurrentSentiment(null);

    // Add user message
    const userMessageId = `user-${Date.now()}`;
    const userMessage: Message = {
      id: userMessageId,
      role: "user",
      content: textQuery,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Step 1: Start Sentiment Analysis (Classifier node)
    setActiveStep("analyzing");

    try {
      // Small artificial buffer to let the user see the node graph transition
      await new Promise((resolve) => setTimeout(resolve, 800));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: textQuery }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response.");
      }

      const { sentiment, response: reply } = data;
      setCurrentSentiment(sentiment);

      // Step 2: Show Routing Animation along the conditional edges
      if (sentiment === "positive") {
        setActiveStep("routing_positive");
      } else if (sentiment === "negative") {
        setActiveStep("routing_negative");
      } else {
        setActiveStep("routing_neutral");
      }

      // Buffer to show the sentiment node highlighted
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Add AI Response message
      const assistantMessage: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: reply,
        sentiment: sentiment,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setActiveStep("completed");
    } catch (err: any) {
      console.error(err);
      setError(
        err.message ||
          "An error occurred. Make sure ANTHROPIC_API_KEY is configured in your .env.local file."
      );
      setActiveStep("idle");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-1 w-full min-h-screen bg-[#09090b] bg-grid text-zinc-100 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4 mb-8 border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl shadow-lg shadow-indigo-500/5">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
              Sentiment Router
            </h1>
            <p className="text-sm text-zinc-400">
              LangGraph.js Conditional Branching Pipeline Demonstration
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            LangSmith Tracing
          </span>
          <a
            href="https://smith.langchain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition"
          >
            Open LangSmith <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* Main Grid */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Pipeline Visualizer (5 columns) */}
        <section className="lg:col-span-6 xl:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-indigo-400">
              <Activity className="w-4 h-4" /> Live Node Graph
            </h2>
            <span className="text-xs text-zinc-500 font-mono">
              Status: {activeStep === "idle" ? "Idle" : activeStep}
            </span>
          </div>

          {/* Graph Visualizer Container */}
          <div className="relative w-full h-[320px] border border-zinc-800 rounded-xl bg-zinc-950/75 overflow-hidden glass-panel p-4 flex flex-col justify-between">
            {/* SVG connections overlay */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 500 300"
              preserveAspectRatio="none"
            >
              {/* Definitions for arrow markers */}
              <defs>
                <marker
                  id="arrow-gray"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#3f3f46" />
                </marker>
                <marker
                  id="arrow-indigo"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#6366f1" />
                </marker>
                <marker
                  id="arrow-emerald"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#10b981" />
                </marker>
                <marker
                  id="arrow-rose"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#ef4444" />
                </marker>
                <marker
                  id="arrow-slate"
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 2 L 8 5 L 0 8 z" fill="#94a3b8" />
                </marker>
              </defs>

              {/* Connections paths */}
              {/* Path 1: Input to Classifier */}
              <path
                d="M 65 150 L 155 150"
                stroke={activeStep !== "idle" ? "#6366f1" : "#27272a"}
                strokeWidth="2.5"
                fill="none"
                markerEnd={activeStep !== "idle" ? "url(#arrow-indigo)" : "url(#arrow-gray)"}
                className={activeStep === "analyzing" ? "svg-flow-path" : ""}
              />

              {/* Path 2: Classifier to Positive Handler */}
              <path
                d="M 215 150 Q 280 150 325 70"
                stroke={
                  activeStep === "routing_positive" ||
                  (activeStep === "completed" && currentSentiment === "positive")
                    ? "#10b981"
                    : "#27272a"
                }
                strokeWidth="2.5"
                fill="none"
                markerEnd={
                  activeStep === "routing_positive" ||
                  (activeStep === "completed" && currentSentiment === "positive")
                    ? "url(#arrow-emerald)"
                    : "url(#arrow-gray)"
                }
                className={activeStep === "routing_positive" ? "svg-flow-path" : ""}
              />

              {/* Path 3: Classifier to Neutral Handler */}
              <path
                d="M 215 150 L 325 150"
                stroke={
                  activeStep === "routing_neutral" ||
                  (activeStep === "completed" && currentSentiment === "neutral")
                    ? "#94a3b8"
                    : "#27272a"
                }
                strokeWidth="2.5"
                fill="none"
                markerEnd={
                  activeStep === "routing_neutral" ||
                  (activeStep === "completed" && currentSentiment === "neutral")
                    ? "url(#arrow-slate)"
                    : "url(#arrow-gray)"
                }
                className={activeStep === "routing_neutral" ? "svg-flow-path" : ""}
              />

              {/* Path 4: Classifier to Negative Handler */}
              <path
                d="M 215 150 Q 280 150 325 230"
                stroke={
                  activeStep === "routing_negative" ||
                  (activeStep === "completed" && currentSentiment === "negative")
                    ? "#ef4444"
                    : "#27272a"
                }
                strokeWidth="2.5"
                fill="none"
                markerEnd={
                  activeStep === "routing_negative" ||
                  (activeStep === "completed" && currentSentiment === "negative")
                    ? "url(#arrow-rose)"
                    : "url(#arrow-gray)"
                }
                className={activeStep === "routing_negative" ? "svg-flow-path" : ""}
              />

              {/* Path 5: Positive Handler to Output */}
              <path
                d="M 385 70 Q 420 150 445 150"
                stroke={
                  activeStep === "completed" && currentSentiment === "positive"
                    ? "#10b981"
                    : "#27272a"
                }
                strokeWidth="2"
                fill="none"
                markerEnd={
                  activeStep === "completed" && currentSentiment === "positive"
                    ? "url(#arrow-emerald)"
                    : "url(#arrow-gray)"
                }
              />

              {/* Path 6: Neutral Handler to Output */}
              <path
                d="M 385 150 L 445 150"
                stroke={
                  activeStep === "completed" && currentSentiment === "neutral"
                    ? "#94a3b8"
                    : "#27272a"
                }
                strokeWidth="2"
                fill="none"
                markerEnd={
                  activeStep === "completed" && currentSentiment === "neutral"
                    ? "url(#arrow-slate)"
                    : "url(#arrow-gray)"
                }
              />

              {/* Path 7: Negative Handler to Output */}
              <path
                d="M 385 230 Q 420 150 445 150"
                stroke={
                  activeStep === "completed" && currentSentiment === "negative"
                    ? "#ef4444"
                    : "#27272a"
                }
                strokeWidth="2"
                fill="none"
                markerEnd={
                  activeStep === "completed" && currentSentiment === "negative"
                    ? "url(#arrow-rose)"
                    : "url(#arrow-gray)"
                }
              />
            </svg>

            {/* Nodes Elements Layer */}
            {/* Input Node */}
            <div
              className={`absolute left-[13%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-3 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep !== "idle"
                    ? "bg-indigo-950/40 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                    : "bg-zinc-900 border-zinc-800"
                }`}
              >
                <User className={`w-5 h-5 ${activeStep !== "idle" ? "text-indigo-400" : "text-zinc-500"}`} />
              </div>
              <span className="text-[10px] font-semibold mt-1 text-zinc-400">Input</span>
            </div>

            {/* Classifier Node */}
            <div
              className={`absolute left-[37%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-3 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep === "analyzing"
                    ? "bg-indigo-950/60 border-indigo-400 node-pulse-active shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                    : activeStep !== "idle"
                    ? "bg-indigo-950/20 border-indigo-500/50"
                    : "bg-zinc-900 border-zinc-800"
                }`}
              >
                <Cpu
                  className={`w-5 h-5 ${
                    activeStep === "analyzing"
                      ? "text-indigo-300 animate-spin"
                      : activeStep !== "idle"
                      ? "text-indigo-400"
                      : "text-zinc-500"
                  }`}
                  style={{ animationDuration: "3s" }}
                />
              </div>
              <span className="text-[10px] font-semibold mt-1 text-zinc-400 text-center leading-none">
                analyze_
                <br />
                sentiment
              </span>
            </div>

            {/* Handler Nodes (Positive, Neutral, Negative) */}
            {/* Positive Handler Node */}
            <div
              className={`absolute left-[71%] top-[23%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep === "routing_positive"
                    ? "bg-emerald-950/60 border-emerald-400 node-pulse-positive shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                    : activeStep === "completed" && currentSentiment === "positive"
                    ? "bg-emerald-950/30 border-emerald-500"
                    : "bg-zinc-900/60 border-zinc-800 opacity-40"
                }`}
              >
                <Smile
                  className={`w-4 h-4 ${
                    activeStep === "routing_positive" ||
                    (activeStep === "completed" && currentSentiment === "positive")
                      ? "text-emerald-400"
                      : "text-zinc-500"
                  }`}
                />
              </div>
              <span className="text-[9px] font-semibold mt-1 text-zinc-400">Positive Node</span>
            </div>

            {/* Neutral Handler Node */}
            <div
              className={`absolute left-[71%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep === "routing_neutral"
                    ? "bg-slate-900 border-slate-400 node-pulse-active shadow-[0_0_15px_rgba(148,163,184,0.3)]"
                    : activeStep === "completed" && currentSentiment === "neutral"
                    ? "bg-slate-900/50 border-slate-500"
                    : "bg-zinc-900/60 border-zinc-800 opacity-40"
                }`}
              >
                <HelpCircle
                  className={`w-4 h-4 ${
                    activeStep === "routing_neutral" ||
                    (activeStep === "completed" && currentSentiment === "neutral")
                      ? "text-slate-300"
                      : "text-zinc-500"
                  }`}
                />
              </div>
              <span className="text-[9px] font-semibold mt-1 text-zinc-400">Neutral Node</span>
            </div>

            {/* Negative Handler Node */}
            <div
              className={`absolute left-[71%] top-[77%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep === "routing_negative"
                    ? "bg-rose-950/60 border-rose-400 node-pulse-negative shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                    : activeStep === "completed" && currentSentiment === "negative"
                    ? "bg-rose-950/30 border-rose-500"
                    : "bg-zinc-900/60 border-zinc-800 opacity-40"
                }`}
              >
                <Frown
                  className={`w-4 h-4 ${
                    activeStep === "routing_negative" ||
                    (activeStep === "completed" && currentSentiment === "negative")
                      ? "text-rose-400"
                      : "text-zinc-500"
                  }`}
                />
              </div>
              <span className="text-[9px] font-semibold mt-1 text-zinc-400">Negative Node</span>
            </div>

            {/* Output Response Node */}
            <div
              className={`absolute left-[92%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center`}
            >
              <div
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                  activeStep === "completed"
                    ? "bg-purple-950/40 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                    : "bg-zinc-900 border-zinc-800 opacity-40"
                }`}
              >
                <Check
                  className={`w-4.5 h-4.5 ${
                    activeStep === "completed" ? "text-purple-400" : "text-zinc-500"
                  }`}
                />
              </div>
              <span className="text-[10px] font-semibold mt-1 text-zinc-400">Output</span>
            </div>
          </div>

          {/* Educational Sidebar */}
          <div className="border border-zinc-800 bg-zinc-900/40 p-4 rounded-xl text-xs text-zinc-400 flex flex-col gap-3">
            <h3 className="font-semibold text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              How Conditional Routing Works
            </h3>
            <p>
              In LangGraph.js, routing is evaluated dynamically at runtime. The execution flows like this:
            </p>
            <ol className="list-decimal pl-4 space-y-1.5 font-mono text-[10px] text-zinc-300">
              <li>
                The query is sent to the <span className="text-indigo-400">analyze_sentiment</span> node, which calls Claude to classify sentiment.
              </li>
              <li>
                The result updates the graph state channel: <span className="text-purple-400">state.sentiment</span>.
              </li>
              <li>
                The conditional edge router function reads the updated state and decides the next node:
                <ul className="list-disc pl-3 mt-1 space-y-0.5 text-zinc-400">
                  <li>Positive Sentiment → <span className="text-emerald-400">positive_handler</span></li>
                  <li>Neutral Sentiment → <span className="text-slate-400">neutral_handler</span></li>
                  <li>Negative Sentiment → <span className="text-rose-400">negative_handler</span></li>
                </ul>
              </li>
              <li>
                The corresponding tone handler generates the final response, completing the pipeline.
              </li>
            </ol>
          </div>
        </section>

        {/* Right Column: Chat Interface (7 columns) */}
        <section className="lg:col-span-6 xl:col-span-7 flex flex-col h-[540px] md:h-[620px] border border-zinc-800 rounded-xl bg-zinc-950/50 glass-panel overflow-hidden">
          {/* Active Status Header */}
          <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-zinc-400" />
              <span className="text-sm font-semibold text-zinc-200">Session Chat Log</span>
            </div>
            <button
              onClick={() => {
                setMessages([
                  {
                    id: "welcome",
                    role: "assistant",
                    content:
                      "Hello! I am the Sentiment Router AI. Type any message, and I'll analyze its sentiment and route it dynamically through a dedicated LangGraph workflow. Positive, negative, or neutral inputs will trigger completely different AI response handlers!",
                    timestamp: new Date(),
                  },
                ]);
                setActiveStep("idle");
                setCurrentSentiment(null);
                setError(null);
              }}
              id="btn-clear-chat"
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition hover:bg-zinc-800 px-2.5 py-1 rounded-md"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Clear History
            </button>
          </div>

          {/* Chat message list */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((message) => {
              const isAi = message.role === "assistant";
              const sentiment = message.sentiment;

              let themeClass = "border-zinc-800 bg-zinc-900/20 text-zinc-300";
              let badge = null;

              if (isAi && sentiment) {
                if (sentiment === "positive") {
                  themeClass = "glass-panel-glow-positive text-zinc-200";
                  badge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      <Smile className="w-3 h-3" /> Positive Routed
                    </span>
                  );
                } else if (sentiment === "negative") {
                  themeClass = "glass-panel-glow-negative text-zinc-200";
                  badge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 border border-rose-500/20 text-rose-400">
                      <Frown className="w-3 h-3" /> Negative Routed
                    </span>
                  );
                } else {
                  themeClass = "glass-panel-glow-neutral text-zinc-200";
                  badge = (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-500/10 border border-slate-500/20 text-slate-400">
                      <HelpCircle className="w-3 h-3" /> Neutral Routed
                    </span>
                  );
                }
              }

              return (
                <div
                  key={message.id}
                  className={`flex flex-col gap-1.5 max-w-[85%] ${
                    isAi ? "mr-auto items-start" : "ml-auto items-end"
                  }`}
                >
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 px-1">
                    {isAi ? (
                      <>
                        <Server className="w-3 h-3 text-indigo-400" />
                        <span>Claude via LangGraph</span>
                        {badge}
                      </>
                    ) : (
                      <>
                        <span>User Query</span>
                        <User className="w-3 h-3 text-indigo-400" />
                      </>
                    )}
                  </div>
                  <div
                    className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-sm transition-all duration-300 ${
                      !isAi
                        ? "bg-indigo-600 border-indigo-500 text-white rounded-tr-none"
                        : `${themeClass} rounded-tl-none`
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              );
            })}

            {/* Loading state indicator */}
            {isLoading && (
              <div className="flex flex-col gap-1.5 mr-auto items-start max-w-[85%]">
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 px-1">
                  <Server className="w-3 h-3 text-indigo-400 animate-spin" />
                  <span>Processing Graph Nodes...</span>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 px-4 py-3 rounded-tl-none flex items-center gap-3">
                  <span className="flex gap-1.5">
                    <span
                      className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    ></span>
                    <span
                      className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    ></span>
                    <span
                      className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    ></span>
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    {activeStep === "analyzing"
                      ? "Executing node: analyze_sentiment"
                      : "Evaluating conditional router edge..."}
                  </span>
                </div>
              </div>
            )}

            {/* Error Notification */}
            {error && (
              <div className="flex items-start gap-3 border border-rose-500/20 bg-rose-950/10 text-rose-300 p-4 rounded-xl text-xs leading-normal">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="flex-1 space-y-1">
                  <p className="font-semibold text-rose-200">Execution Blocked</p>
                  <p>{error}</p>
                  <p className="text-[10px] text-zinc-400 font-sans mt-2">
                    To fix this, check that your Anthropic Claude API Key is configured in your project's local environment files.
                  </p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-test Presets Panel */}
          <div className="px-5 py-3 bg-zinc-900/20 border-t border-zinc-850 flex flex-col gap-2">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Quick Sentiment Triggers (Presets)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {presets.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handleSubmit(preset.text)}
                  disabled={isLoading}
                  id={`btn-preset-${index}`}
                  className={`flex items-center gap-2 border px-3 py-2 rounded-lg text-[11px] text-left transition duration-200 active:scale-[0.98] ${preset.className} disabled:opacity-50 disabled:pointer-events-none`}
                >
                  <span className="shrink-0">{preset.icon}</span>
                  <span className="font-semibold truncate">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Text Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(input);
            }}
            className="p-4 bg-zinc-900/40 border-t border-zinc-800 flex gap-2 items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your feedback, question, or frustration..."
              disabled={isLoading}
              id="input-query"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition duration-150 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              id="btn-submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition duration-150 flex items-center justify-center disabled:opacity-50 disabled:bg-zinc-800 disabled:text-zinc-600"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
