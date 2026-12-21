
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  BarChart3,
  Bot,
  BrainCircuit,
  Check,
  CircleDollarSign,
  Cpu,
  Gauge,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import {
  calculatePortfolio,
  getTopModelAlternatives,
  type WorkloadInput,
  type TaskType,
  type QualityTier,
} from "@/lib/cost-engine";
import { MODEL_CATALOG } from "@/lib/model-pricing";

type Workload = WorkloadInput;

type AIDraft = {
  name: string;
  provider: string;
  modelName: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  minimumQuality: QualityTier;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  easyRequestShare: number;
};

const initialWorkload: Workload = {
  id: "1",
  name: "Customer support chatbot",
  currentModelId: "gpt-5.4",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  minimumQuality: 1,
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
  easyRequestShare: 0,
  cacheHitRate: 0,
};

const taskOptions: { label: string; value: TaskType }[] = [
  { label: "Chat", value: "chat" },
  { label: "Classification", value: "classification" },
  { label: "Summarisation", value: "summarisation" },
  { label: "Code generation", value: "code" },
  { label: "RAG / Q&A", value: "rag" },
  { label: "Agentic / multi-step", value: "agentic" },
];

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function percentage(value: number) {
  return Math.round(value * 100);
}

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    initialWorkload,
  ]);
  const [active, setActive] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [optimized, setOptimized] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [aiDescription, setAiDescription] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiAssumptions, setAiAssumptions] = useState<string[]>([]);
  const [aiDraft, setAiDraft] = useState<AIDraft | null>(null);

  // Load saved workloads from localStorage.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tokenwise-workloads");

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed) && parsed.length > 0) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWorkloads(parsed as Workload[]);
        }
      }
    } catch {
      console.warn("Could not load saved workloads.");
    }

    setLoaded(true);
  }, []);

  // Save workloads whenever they change.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        "tokenwise-workloads",
        JSON.stringify(workloads)
      );
    } catch {
      console.warn("Could not save workloads.");
    }
  }, [workloads, loaded]);

  // Calculate portfolio costs.
  const results = useMemo(
    () => calculatePortfolio(workloads, MODEL_CATALOG),
    [workloads]
  );

  const {
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings,
    totalSavingsPercent,
    lines,
  } = results;

  // Prepare chart data.
  const optimizationChartData = [
    {
      name: "Downgrade",
      savings: Number(
        lines
          .reduce(
            (sum, line) => sum + line.leverSavings.downgrade,
            0
          )
          .toFixed(2)
      ),
    },
    {
      name: "Caching",
      savings: Number(
        lines
          .reduce(
            (sum, line) => sum + line.leverSavings.caching,
            0
          )
          .toFixed(2)
      ),
    },
    {
      name: "Batch",
      savings: Number(
        lines
          .reduce(
            (sum, line) => sum + line.leverSavings.batch,
            0
          )
          .toFixed(2)
      ),
    },
    {
      name: "Routing",
      savings: Number(
        lines
          .reduce(
            (sum, line) => sum + line.leverSavings.routing,
            0
          )
          .toFixed(2)
      ),
    },
  ];

  function updateWorkload(
    id: string,
    key: keyof Workload,
    value: string | number
  ) {
    setWorkloads((old) =>
      old.map((workload) => {
        if (workload.id !== id) return workload;

        const updated = { ...workload, [key]: value };

        if (key === "currentModelId") {
          const selected = MODEL_CATALOG.find(
            (model) => model.id === value
          );

          if (selected) {
            updated.minimumQuality = Math.min(
              updated.minimumQuality,
              selected.tier
            ) as QualityTier;
          }
        }

        return updated;
      })
    );

    setOptimized(false);
  }

  // Send the workload description to the Gemini API.
  async function analyzeWorkload() {
    setAiError("");
    setAiDraft(null);
    setAiAssumptions([]);

    if (aiDescription.trim().length < 10) {
      setAiError(
        "Please describe your workload in at least 10 characters."
      );
      return;
    }

    setAiLoading(true);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: aiDescription,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to analyze workload."
        );
      }

      setAiDraft(result.data);

      setAiAssumptions(
        Array.isArray(result.assumptions)
          ? result.assumptions
          : []
      );
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // Add the reviewed AI draft to the workload list.
  function addAiDraftToWorkloads() {
    if (!aiDraft) return;

    const providerModels = MODEL_CATALOG.filter(
      (model) =>
        model.provider.toLowerCase() ===
        aiDraft.provider.toLowerCase()
    );

    const selectedModel =
      providerModels.find(
        (model) =>
          model.name.toLowerCase() ===
          aiDraft.modelName.toLowerCase()
      ) ??
      providerModels.find(
        (model) =>
          model.name
            .toLowerCase()
            .includes(aiDraft.modelName.toLowerCase()) ||
          aiDraft.modelName
            .toLowerCase()
            .includes(model.name.toLowerCase())
      );

    if (!selectedModel) {
      setAiError(
        `Could not match ${aiDraft.modelName} from ${aiDraft.provider} to a catalog model. Please select a model manually.`
      );
      return;
    }

    const newWorkload: Workload = {
      id: crypto.randomUUID(),
      name: aiDraft.name,
      currentModelId: selectedModel.id,
      requestsPerMonth: aiDraft.requestsPerMonth,
      inputTokens: aiDraft.inputTokens,
      outputTokens: aiDraft.outputTokens,
      task: aiDraft.task,
      minimumQuality: aiDraft.minimumQuality,
      repeatedPrefixShare: aiDraft.repeatedPrefixShare,
      batchEligibleShare: aiDraft.batchEligibleShare,
      easyRequestShare: aiDraft.easyRequestShare,
      cacheHitRate: 0,
    };

    setWorkloads((old) => [...old, newWorkload]);
    setOptimized(false);
    setAiDraft(null);
    setAiDescription("");
    setAiAssumptions([]);
    setAiError("");
  }

  function addWorkload() {
    const firstModel = MODEL_CATALOG[0];

    setWorkloads((old) => [
      ...old,
      {
        ...initialWorkload,
        id: crypto.randomUUID(),
        name: "New AI workload",
        currentModelId: firstModel.id,
        task: "classification",
        requestsPerMonth: 10000,
        inputTokens: 1000,
        outputTokens: 300,
      },
    ]);

    setOptimized(false);
  }

  function removeWorkload(id: string) {
    setWorkloads((old) =>
      old.filter((item) => item.id !== id)
    );

    setOptimized(false);
  }

  const navItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Workloads", icon: Cpu },
    { name: "Cost analysis", icon: BarChart3 },
    { name: "Settings", icon: Settings },
  ];

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenu
              ? "fixed inset-y-0 left-0 z-50 flex"
              : "hidden"
          } w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0c1020] p-6 md:flex`}
        >
          <div className="mb-12 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <BrainCircuit size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                TokenWise
              </h1>
              <p className="text-xs text-slate-500">
                LLM Cost Optimizer
              </p>
            </div>
          </div>

          <p className="mb-4 text-[10px] font-bold uppercase tracking-[2px] text-slate-600">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setActive(name);
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  active === name
                    ? "bg-violet-600/15 font-semibold text-violet-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {name}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-4">
            <Sparkles
              className="mb-3 text-violet-400"
              size={21}
            />

            <p className="text-sm font-semibold">
              Optimize smarter
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              Find opportunities to reduce your AI infrastructure
              costs.
            </p>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-sm font-bold">
              Y
            </div>

            <div>
              <p className="text-sm font-medium">My Workspace</p>
              <p className="text-xs text-slate-500">Free plan</p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1">
          <header className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-5 md:px-9">
            <div className="flex items-center gap-3">
              <button
                className="md:hidden"
                onClick={() => setMobileMenu(!mobileMenu)}
              >
                <Menu />
              </button>

              <div>
                <p className="text-sm text-slate-400">
                  Workspace / {active}
                </p>
                <h2 className="font-semibold">{active}</h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 sm:block">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
                System operational
              </span>

              <button className="rounded-xl border border-white/10 p-2 text-slate-400 hover:text-white">
                <Settings size={18} />
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-[1450px] p-5 md:p-9">
            {/* Page heading */}
            <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-400">
                  <Sparkles size={14} />
                  AI COST INTELLIGENCE
                </div>

                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                  Optimize your AI spend.
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                  Understand your LLM usage and discover smarter ways
                  to save.
                </p>
              </div>

              <button
                onClick={() =>
                  document
                    .getElementById("workloads")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-violet-900/30 transition hover:bg-violet-500"
              >
                <Zap size={17} />
                Analyze workloads
              </button>
            </div>

            {/* Summary cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat
                title="Current monthly spend"
                value={formatMoney(currentMonthlySpend)}
                icon={CircleDollarSign}
                color="violet"
                detail="Based on entered workloads"
              />

              <Stat
                title="Optimized monthly spend"
                value={formatMoney(optimizedMonthlySpend)}
                icon={Gauge}
                color="blue"
                detail="After modeled optimization levers"
              />

              <Stat
                title="Potential monthly savings"
                value={formatMoney(monthlySavings)}
                icon={ArrowDownRight}
                color="green"
                detail="Estimated by cost engine"
              />

              <Stat
                title="Annual savings"
                value={formatMoney(annualSavings)}
                icon={Activity}
                color="orange"
                detail="Projected at current volume"
              />
            </div>

            {/* Overview and AI assistant */}
            <div className="mb-8 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
              {/* Optimization overview */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#101626] p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">
                      Optimization overview
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Savings breakdown from the cost engine
                    </p>
                  </div>

                  <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
                    Monthly
                  </span>
                </div>

                <div className="flex items-end justify-between gap-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Potential savings
                    </p>

                    <p className="mt-2 text-4xl font-bold">
                      {formatMoney(monthlySavings)}
                      <span className="ml-2 text-sm font-normal text-slate-500">
                        /mo
                      </span>
                    </p>

                    <p className="mt-3 flex items-center gap-1 text-xs text-emerald-400">
                      <ArrowDownRight size={15} />
                      {totalSavingsPercent}% estimated savings
                    </p>
                  </div>

                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-violet-500/30 border-t-violet-500">
                    <div className="text-center">
                      <p className="text-xl font-bold">
                        {totalSavingsPercent}%
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Savings
                      </p>
                    </div>
                  </div>
                </div>

                {/* Savings chart */}
                <div className="mt-8 border-t border-white/[0.08] pt-6">
                  <h4 className="mb-2 text-sm font-semibold text-white">
                    Savings by optimization method
                  </h4>

                  <p className="mb-5 text-xs text-slate-500">
                    Estimated monthly savings contributed by each
                    optimization lever.
                  </p>

                  <div className="h-64 w-full">
                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >
                      <BarChart
                        data={optimizationChartData}
                        margin={{
                          top: 10,
                          right: 10,
                          left: 0,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#273449"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="name"
                          stroke="#94a3b8"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          stroke="#94a3b8"
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 11,
                          }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value) => `$${value}`}
                        />

                        <Tooltip
                          formatter={(value) => [
                            formatMoney(Number(value)),
                            "Monthly savings",
                          ]}
                          contentStyle={{
                            backgroundColor: "#101626",
                            border: "1px solid #334155",
                            borderRadius: "10px",
                            color: "#fff",
                          }}
                        />

                        <Bar
                          dataKey="savings"
                          fill="#8b5cf6"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Optimization progress */}
                <div className="mt-7 space-y-3">
                  <Progress
                    label="Model downgrade"
                    value={
                      currentMonthlySpend
                        ? (lines.reduce(
                            (sum, line) =>
                              sum + line.leverSavings.downgrade,
                            0
                          ) /
                            currentMonthlySpend) *
                          100
                        : 0
                    }
                  />

                  <Progress
                    label="Prompt caching"
                    value={
                      currentMonthlySpend
                        ? (lines.reduce(
                            (sum, line) =>
                              sum + line.leverSavings.caching,
                            0
                          ) /
                            currentMonthlySpend) *
                          100
                        : 0
                    }
                  />

                  <Progress
                    label="Batch pricing"
                    value={
                      currentMonthlySpend
                        ? (lines.reduce(
                            (sum, line) =>
                              sum + line.leverSavings.batch,
                            0
                          ) /
                            currentMonthlySpend) *
                          100
                        : 0
                    }
                  />

                  <Progress
                    label="Smart routing"
                    value={
                      currentMonthlySpend
                        ? (lines.reduce(
                            (sum, line) =>
                              sum + line.leverSavings.routing,
                            0
                          ) /
                            currentMonthlySpend) *
                          100
                        : 0
                    }
                  />
                </div>

                <p className="mt-4 text-[10px] text-slate-500">
                  Estimates depend on your declared workload shares
                  and catalog pricing. Committed-capacity savings
                  are not assumed.
                </p>
              </div>

              {/* AI workload assistant */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#101626] p-6">
                <div className="mb-5 flex items-center gap-2">
                  <Bot
                    className="text-violet-400"
                    size={19}
                  />
                  <h3 className="font-semibold">
                    AI workload assistant
                  </h3>
                </div>

                <p className="mb-4 text-sm leading-6 text-slate-400">
                  Describe your LLM usage in plain English. Gemini
                  will extract the workload details for you to
                  review.
                </p>

                <textarea
                  value={aiDescription}
                  onChange={(e) =>
                    setAiDescription(e.target.value)
                  }
                  placeholder="Example: We use OpenAI GPT-5.4 for a customer support chatbot with 40,000 requests per month, 2,000 input tokens and 500 output tokens per request."
                  rows={5}
                  maxLength={5000}
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#0c1220] p-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {aiDescription.length}/5000 characters
                </p>

                <button
                  onClick={analyzeWorkload}
                  disabled={aiLoading}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles size={16} />
                  {aiLoading
                    ? "Analyzing with Gemini..."
                    : "Analyze with AI"}
                </button>

                {aiError && (
                  <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                    {aiError}
                  </p>
                )}

                {aiAssumptions.length > 0 && (
                  <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3">
                    <p className="mb-2 text-xs font-semibold text-amber-300">
                      AI assumptions — please review
                    </p>

                    <ul className="list-disc space-y-1 pl-4 text-xs text-slate-400">
                      {aiAssumptions.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Editable AI draft */}
                {aiDraft && (
                  <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
                    <div>
                      <h4 className="font-semibold text-white">
                        Extracted workload
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Review and edit these values before adding
                        the workload.
                      </p>
                    </div>

                    <Field label="Workload name">
                      <input
                        value={aiDraft.name}
                        onChange={(e) =>
                          setAiDraft((old) =>
                            old
                              ? {
                                  ...old,
                                  name: e.target.value,
                                }
                              : old
                          )
                        }
                      />
                    </Field>

                    <Field label="Provider">
                      <select
                        value={aiDraft.provider}
                        onChange={(e) => {
                          const provider = e.target.value;

                          const firstModel =
                            MODEL_CATALOG.find(
                              (model) =>
                                model.provider === provider
                            );

                          setAiDraft((old) =>
                            old
                              ? {
                                  ...old,
                                  provider,
                                  modelName:
                                    firstModel?.name ?? "",
                                }
                              : old
                          );
                        }}
                      >
                        {[
                          ...new Set(
                            MODEL_CATALOG.map(
                              (model) => model.provider
                            )
                          ),
                        ].map((provider) => (
                          <option
                            key={provider}
                            value={provider}
                          >
                            {provider}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Model">
                      <select
                        value={aiDraft.modelName}
                        onChange={(e) =>
                          setAiDraft((old) =>
                            old
                              ? {
                                  ...old,
                                  modelName: e.target.value,
                                }
                              : old
                          )
                        }
                      >
                        {MODEL_CATALOG.filter(
                          (model) =>
                            model.provider ===
                            aiDraft.provider
                        ).map((model) => (
                          <option
                            key={model.id}
                            value={model.name}
                          >
                            {model.name}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Task type">
                      <select
                        value={aiDraft.task}
                        onChange={(e) =>
                          setAiDraft((old) =>
                            old
                              ? {
                                  ...old,
                                  task: e.target.value as TaskType,
                                }
                              : old
                          )
                        }
                      >
                        {taskOptions.map((task) => (
                          <option
                            key={task.value}
                            value={task.value}
                          >
                            {task.label}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Minimum quality tier">
                      <select
                        value={aiDraft.minimumQuality}
                        onChange={(e) =>
                          setAiDraft((old) =>
                            old
                              ? {
                                  ...old,
                                  minimumQuality: Number(
                                    e.target.value
                                  ) as QualityTier,
                                }
                              : old
                          )
                        }
                      >
                        <option value={1}>
                          Tier 1 - Basic
                        </option>
                        <option value={2}>
                          Tier 2 - Standard
                        </option>
                        <option value={3}>
                          Tier 3 - Advanced
                        </option>
                      </select>
                    </Field>

                    {(
                      [
                        [
                          "Requests per month",
                          "requestsPerMonth",
                        ],
                        [
                          "Input tokens per request",
                          "inputTokens",
                        ],
                        [
                          "Output tokens per request",
                          "outputTokens",
                        ],
                      ] as const
                    ).map(([label, key]) => (
                      <Field key={key} label={label}>
                        <input
                          type="number"
                          min="0"
                          value={aiDraft[key]}
                          onChange={(e) =>
                            setAiDraft((old) =>
                              old
                                ? {
                                    ...old,
                                    [key]: Math.max(
                                      0,
                                      Number(e.target.value)
                                    ),
                                  }
                                : old
                            )
                          }
                        />
                      </Field>
                    ))}

                    {(
                      [
                        [
                          "Repeated prefix share (%)",
                          "repeatedPrefixShare",
                        ],
                        [
                          "Batch eligible share (%)",
                          "batchEligibleShare",
                        ],
                        [
                          "Easy request share (%)",
                          "easyRequestShare",
                        ],
                      ] as const
                    ).map(([label, key]) => (
                      <Field key={key} label={label}>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={percentage(aiDraft[key])}
                          onChange={(e) =>
                            setAiDraft((old) =>
                              old
                                ? {
                                    ...old,
                                    [key]:
                                      Math.min(
                                        100,
                                        Math.max(
                                          0,
                                          Number(e.target.value)
                                        )
                                      ) / 100,
                                  }
                                : old
                            )
                          }
                        />
                      </Field>
                    ))}

                    <button
                      onClick={addAiDraftToWorkloads}
                      className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
                    >
                      <Plus
                        className="mr-2 inline"
                        size={16}
                      />
                      Add to workloads
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Workloads */}
            <div
              id="workloads"
              className="scroll-mt-5 rounded-2xl border border-white/[0.08] bg-[#101626] p-5 md:p-7"
            >
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <Cpu
                      size={19}
                      className="text-violet-400"
                    />
                    <h3 className="text-lg font-semibold">
                      Your LLM workloads
                    </h3>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Add workloads and define optimization
                    assumptions.
                  </p>
                </div>

                <button
                  onClick={addWorkload}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/5"
                >
                  <Plus size={16} />
                  Add workload
                </button>
              </div>

              <div className="space-y-5">
                {workloads.map((w, index) => {
                  const currentModel = MODEL_CATALOG.find(
                    (model) => model.id === w.currentModelId
                  );

                  const line = lines[index];

                  const alternatives = getTopModelAlternatives(
                    w,
                    MODEL_CATALOG,
                    3
                  );

                  return (
                    <div
                      key={w.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0c1220] p-4 md:p-5"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-xs font-bold text-violet-300">
                            {index + 1}
                          </span>

                          <input
                            aria-label="Workload name"
                            value={w.name}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "name",
                                e.target.value
                              )
                            }
                            className="min-w-0 bg-transparent text-sm font-semibold outline-none focus:text-violet-300"
                          />
                        </div>

                        <button
                          aria-label="Remove workload"
                          disabled={workloads.length === 1}
                          onClick={() => removeWorkload(w.id)}
                          className="text-slate-500 hover:text-red-400 disabled:opacity-30"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      {/* Workload inputs */}
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Provider">
                          <select
                            value={currentModel?.provider ?? ""}
                            onChange={(e) => {
                              const first = MODEL_CATALOG.find(
                                (model) =>
                                  model.provider === e.target.value
                              );

                              if (first) {
                                updateWorkload(
                                  w.id,
                                  "currentModelId",
                                  first.id
                                );
                              }
                            }}
                          >
                            {[
                              ...new Set(
                                MODEL_CATALOG.map(
                                  (model) => model.provider
                                )
                              ),
                            ].map((provider) => (
                              <option
                                key={provider}
                                value={provider}
                              >
                                {provider}
                              </option>
                            ))}
                          </select>
                        </Field>

                        <Field label="Current model">
                          <select
                            value={w.currentModelId}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "currentModelId",
                                e.target.value
                              )
                            }
                          >
                            {MODEL_CATALOG.filter(
                              (model) =>
                                model.provider ===
                                currentModel?.provider
                            ).map((model) => (
                              <option
                                key={model.id}
                                value={model.id}
                              >
                                {model.name}
                              </option>
                            ))}
                          </select>
                        </Field>

                        <Field label="Task type">
                          <select
                            value={w.task}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "task",
                                e.target.value
                              )
                            }
                          >
                            {taskOptions.map((task) => (
                              <option
                                key={task.value}
                                value={task.value}
                              >
                                {task.label}
                              </option>
                            ))}
                          </select>
                        </Field>

                        <Field label="Requests per month">
                          <input
                            type="number"
                            min="0"
                            value={w.requestsPerMonth}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "requestsPerMonth",
                                Math.max(
                                  0,
                                  Number(e.target.value)
                                )
                              )
                            }
                          />
                        </Field>

                        <Field label="Input tokens / request">
                          <input
                            type="number"
                            min="0"
                            value={w.inputTokens}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "inputTokens",
                                Math.max(
                                  0,
                                  Number(e.target.value)
                                )
                              )
                            }
                          />
                        </Field>

                        <Field label="Output tokens / request">
                          <input
                            type="number"
                            min="0"
                            value={w.outputTokens}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "outputTokens",
                                Math.max(
                                  0,
                                  Number(e.target.value)
                                )
                              )
                            }
                          />
                        </Field>

                        <Field label="Minimum quality tier">
                          <select
                            value={w.minimumQuality}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "minimumQuality",
                                Number(e.target.value)
                              )
                            }
                          >
                            <option value={1}>
                              Tier 1 - Basic
                            </option>
                            <option value={2}>
                              Tier 2 - Standard
                            </option>
                            <option value={3}>
                              Tier 3 - Advanced
                            </option>
                          </select>
                        </Field>

                        <Field label="Repeated prefix share (%)">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={percentage(w.repeatedPrefixShare)}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "repeatedPrefixShare",
                                Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    Number(e.target.value)
                                  )
                                ) / 100
                              )
                            }
                          />
                        </Field>

                        <Field label="Expected cache hit rate (%)">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={percentage(w.cacheHitRate ?? 0)}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "cacheHitRate",
                                Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    Number(e.target.value)
                                  )
                                ) / 100
                              )
                            }
                          />
                        </Field>

                        <Field label="Batch eligible share (%)">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={percentage(w.batchEligibleShare)}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "batchEligibleShare",
                                Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    Number(e.target.value)
                                  )
                                ) / 100
                              )
                            }
                          />
                        </Field>

                        <Field label="Easy request share (%)">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={percentage(w.easyRequestShare)}
                            onChange={(e) =>
                              updateWorkload(
                                w.id,
                                "easyRequestShare",
                                Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    Number(e.target.value)
                                  )
                                ) / 100
                              )
                            }
                          />
                        </Field>
                      </div>

                      {/* Model alternatives */}
                      <div className="mt-5 border-t border-white/[0.07] pt-5">
                        <div className="mb-4 flex items-center gap-2">
                          <Sparkles
                            size={17}
                            className="text-violet-400"
                          />

                          <div>
                            <h4 className="text-sm font-semibold text-white">
                              Top 3 model alternatives
                            </h4>

                            <p className="text-xs text-slate-500">
                              Ranked by estimated monthly cost, within
                              your selected provider and minimum
                              quality tier.
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-3">
                          {alternatives.map(
                            (model, modelIndex) => (
                              <div
                                key={model.id}
                                className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4"
                              >
                                <div className="mb-3 flex items-center justify-between gap-2">
                                  <span className="text-xs text-slate-400">
                                    Option {modelIndex + 1}
                                  </span>

                                  {model.isCurrent && (
                                    <span className="rounded-full bg-violet-500/15 px-2 py-1 text-[10px] text-violet-300">
                                      Current model
                                    </span>
                                  )}
                                </div>

                                <h5 className="text-sm font-semibold text-white">
                                  {model.name}
                                </h5>

                                <p className="mt-1 text-xs text-slate-500">
                                  Quality tier {model.tier}
                                </p>

                                <p className="mt-4 text-lg font-bold text-white">
                                  {formatMoney(model.monthlyCost)}
                                </p>

                                <p className="text-xs text-slate-500">
                                  Estimated monthly cost
                                </p>

                                <p
                                  className={`mt-3 text-xs font-medium ${
                                    model.monthlySavings > 0
                                      ? "text-emerald-400"
                                      : model.monthlySavings < 0
                                        ? "text-red-400"
                                        : "text-slate-400"
                                  }`}
                                >
                                  {model.monthlySavings > 0
                                    ? `${formatMoney(model.monthlySavings)} potential savings`
                                    : model.monthlySavings < 0
                                      ? `${formatMoney(Math.abs(model.monthlySavings))} more than current`
                                      : "No cost difference"}
                                </p>
                              </div>
                            )
                          )}

                          {alternatives.length === 0 && (
                            <p className="text-xs text-slate-500">
                              No eligible alternatives found for
                              this workload.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Workload cost summary */}
                      {line && (
                        <div className="mt-5 grid gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              Current monthly cost
                            </p>
                            <p className="mt-1 font-semibold">
                              {formatMoney(line.currentCost)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Recommended model
                            </p>
                            <p className="mt-1 font-semibold text-violet-300">
                              {line.recommendedModel}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Estimated optimized cost
                            </p>
                            <p className="mt-1 font-semibold text-emerald-400">
                              {formatMoney(line.finalCost)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Optimize button */}
              <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-5 sm:flex-row">
                <div>
                  <p className="text-sm font-semibold">
                    Ready to optimize?
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Review the model recommendations and savings
                    breakdown.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setOptimized(true);

                    document
                      .getElementById("results")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold hover:bg-violet-500 sm:w-auto"
                >
                  <Sparkles size={17} />
                  Optimize costs
                </button>
              </div>
            </div>

            {/* Optimization results */}
            {optimized && (
              <div
                id="results"
                className="mt-6 rounded-2xl border border-emerald-500/20 bg-[#101b20] p-6"
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <Check size={20} />
                  <h3 className="font-semibold">
                    Optimization results
                  </h3>
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  Current monthly spend:{" "}
                  {formatMoney(currentMonthlySpend)}. Estimated
                  optimized spend:{" "}
                  {formatMoney(optimizedMonthlySpend)}.
                </p>

                <p className="mt-3 text-2xl font-bold text-emerald-400">
                  {formatMoney(monthlySavings)} potential savings /
                  month
                </p>

                <div className="mt-5 space-y-3">
                  {lines.map((line) => (
                    <div
                      key={line.workloadId}
                      className="rounded-xl border border-white/10 p-4"
                    >
                      <p className="font-medium">
                        {line.currentModel} → {line.recommendedModel}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatMoney(line.currentCost)} →{" "}
                        {formatMoney(line.finalCost)}
                        {" · "}Saved {formatMoney(line.savings)}
                      </p>

                      <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-500">
                        {line.explanation.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  Estimates use the configured model catalog and
                  workload assumptions. Validate model quality and
                  official provider pricing before making production
                  changes.
                </p>
              </div>
            )}

            {/* Footer */}
            <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-600 sm:flex-row">
              <p>© 2026 TokenWise. LLM Cost Intelligence.</p>
              <p>
                Model catalog estimates · Validate prices before
                decisions
              </p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}

// Reusable statistic card.
function Stat({
  title,
  value,
  icon: Icon,
  color,
  detail,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
  detail: string;
}) {
  const colors: Record<string, string> = {
    violet: "text-violet-400 bg-violet-500/10",
    blue: "text-blue-400 bg-blue-500/10",
    green: "text-emerald-400 bg-emerald-500/10",
    orange: "text-orange-400 bg-orange-500/10",
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101626] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">{title}</p>

        <span className={`rounded-lg p-2 ${colors[color]}`}>
          <Icon size={18} />
        </span>
      </div>

      <p className="mt-5 text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-[11px] text-slate-500">
        {detail}
      </p>
    </div>
  );
}

// Reusable form field.
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactElement<{ className?: string }>;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs text-slate-400">
        {label}
      </span>

      {React.cloneElement(children, {
        className:
          "w-full rounded-lg border border-white/10 bg-[#151d2d] px-3 py-3 text-sm text-white outline-none focus:border-violet-500",
      })}
    </label>
  );
}

// Reusable progress bar.
function Progress({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-500">
          {Math.round(value)}%
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-violet-500 transition-all"
          style={{
            width: `${Math.min(100, Math.max(0, value))}%`,
          }}
        />
      </div>
    </div>
  );
}
