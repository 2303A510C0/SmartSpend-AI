import { API_BASE } from "./api";
import AnalysisHistory from "./AnalysisHistory";
import AnalyticsDashboard from "./AnalyticsDashboard";
import WorkloadIntake, { type IntakeWorkload } from "./WorkloadIntake";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  ShieldCheck,
  Zap,
  Sparkles,
  Menu,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import CostAnalysis from "./CostAnalysis";
import "./App.css";

type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Groq"
  | "Together AI";

type TaskType =
  | "Chat"
  | "Classification / extraction"
  | "Summarisation"
  | "Code generation"
  | "RAG / Q&A"
  | "Agentic / multi-step";

type QualityRequirement =
  | "Must stay frontier"
  | "Good enough is fine"
  | "Cheapest that works";

type WorkloadLine = {
  id: string;
  provider: Provider;
  model: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: string;
  batchablePercent: string;
};

const STORAGE_KEY = "smartspend-workloads-v1";

const providers: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together AI",
];

const taskTypes: TaskType[] = [
  "Chat",
  "Classification / extraction",
  "Summarisation",
  "Code generation",
  "RAG / Q&A",
  "Agentic / multi-step",
];

const qualityOptions: QualityRequirement[] = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works",
];

function createWorkload(): WorkloadLine {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    provider: "OpenAI",
    model: "",
    requestsPerMonth: "100000",
    inputTokens: "",
    outputTokens: "",
    taskType: "Chat",
    qualityRequirement: "Good enough is fine",
    repeatedPrefixPercent: "0",
    batchablePercent: "0",
  };
}

function loadSavedWorkloads(): WorkloadLine[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [createWorkload()];
    }

    const parsed: unknown = JSON.parse(saved);

    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as WorkloadLine[];
    }
  } catch {
    // Start with a fresh workload if saved browser data is invalid.
  }

  return [createWorkload()];
}

function isValidNumber(value: string, minimum = 0): boolean {
  if (value.trim() === "") return false;

  const number = Number(value);

  return Number.isFinite(number) && number >= minimum;
}

function isValidPercent(value: string): boolean {
  if (!isValidNumber(value, 0)) return false;

  const number = Number(value);

  return number >= 0 && number <= 100;
}

function App() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(
    loadSavedWorkloads
  );

  const [status, setStatus] = useState("Not checked");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");

  // Save workloads automatically in browser storage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      setFormError(
        "Unable to save data in browser storage. Please check your browser settings."
      );
    }
  }, [workloads]);

  // Check Flask backend connection.
  async function checkBackend() {
    setStatus("Checking...");

    try {
      const response = await fetch(
        `${API_BASE}/api/health`
      );

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const data: { message: string } = await response.json();

      setStatus(data.message || "Backend connected successfully.");
    } catch {
      setStatus(
        "Backend unavailable. Start Flask in the second terminal."
      );
    }
  }

  // Update a particular workload field.
  function updateWorkload<K extends keyof WorkloadLine>(
    index: number,
    field: K,
    value: WorkloadLine[K]
  ) {
    setWorkloads((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );

    setFormMessage("");
    setFormError("");
  }

  // Add a blank workload.
  function addWorkload() {
    setWorkloads((current) => [...current, createWorkload()]);
    setFormMessage("");
    setFormError("");
  }

  // Add workload received from the intake component.
  function addIntakeWorkload(workload: IntakeWorkload) {
    if (!workload.provider) {
      setFormError("Please select an AI provider.");
      return;
    }

    const newWorkload: WorkloadLine = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      provider: workload.provider,
      model: workload.model.trim(),
      requestsPerMonth: workload.requestsPerMonth,
      inputTokens: workload.inputTokens,
      outputTokens: workload.outputTokens,
      taskType: workload.taskType,
      qualityRequirement: workload.qualityRequirement,
      repeatedPrefixPercent: workload.repeatedPrefixPercent,
      batchablePercent: workload.batchablePercent,
    };

    setWorkloads((current) => [...current, newWorkload]);

    setFormError("");
    setFormMessage(
      "Workload added successfully. Review the details below."
    );
  }

  // Remove a workload. Keep at least one workload on the page.
  function removeWorkload(index: number) {
    setWorkloads((current) =>
      current.length === 1
        ? current
        : current.filter((_, i) => i !== index)
    );

    setFormMessage("");
    setFormError("");
  }

  // Validate and save workload details.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const invalidIndex = workloads.findIndex((item) => {
      const input = Number(item.inputTokens);
      const output = Number(item.outputTokens);

      return (
        !item.model.trim() ||
        !isValidNumber(item.requestsPerMonth, 1) ||
        !isValidNumber(item.inputTokens, 0) ||
        !isValidNumber(item.outputTokens, 0) ||
        (input === 0 && output === 0) ||
        !isValidPercent(item.repeatedPrefixPercent) ||
        !isValidPercent(item.batchablePercent)
      );
    });

    if (invalidIndex !== -1) {
      setFormError(
        `Please check Workload ${invalidIndex + 1}. Enter a model name, valid monthly requests, token estimates, and percentages between 0 and 100. At least one token estimate must be greater than zero.`
      );

      setFormMessage("");
      return;
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workloads)
      );

      setFormError("");
      setFormMessage(
        `${workloads.length} workload ${
          workloads.length === 1 ? "line is" : "lines are"
        } saved successfully. You can now review the cost analysis and analytics below.`
      );
    } catch {
      setFormError(
        "Could not save workloads in browser storage. Please try again."
      );
      setFormMessage("");
    }
  }

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="navbar">
        <a href="#" className="logo" aria-label="SmartSpend AI home">
          <span className="logo-icon">
            <BrainCircuit size={25} />
          </span>
          SmartSpend<span>AI</span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#optimizer">Optimizer</a>
          <a href="#history">History</a>
        </div>

        <a href="#optimizer" className="nav-button">
          Get Started <ArrowRight size={16} />
        </a>

        <a
          className="mobile-menu"
          href="#optimizer"
          aria-label="Go to optimizer"
        >
          <Menu />
        </a>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <div className="announcement">
              <Sparkles size={15} />
              Smarter AI spending starts here
            </div>

            <h1>
              Stop Overpaying for AI.
              <span> Start Saving Smarter.</span>
            </h1>

            <p className="hero-description">
              Analyze your LLM usage, discover lower-cost AI alternatives,
              and identify opportunities to reduce API spending while
              respecting your quality needs.
            </p>

            <div className="hero-actions">
              <a href="#optimizer" className="primary-button">
                Optimize My AI Costs <ArrowRight size={18} />
              </a>

              <a href="#how-it-works" className="secondary-button">
                Explore Features
              </a>
            </div>

            <div className="trust-line">
              <ShieldCheck size={17} />
              Free to use · No login required
            </div>
          </div>

          <div className="hero-visual">
            <div className="dashboard-card">
              <div className="dashboard-header">
                <div>
                  <span className="small-label">PRODUCT PREVIEW</span>
                  <h3>Spending Analysis</h3>
                </div>
                <span className="preview-badge">Illustrative</span>
              </div>

              <div className="cost-grid">
                <div className="cost-box">
                  <span>Current spending</span>
                  <strong>$500</strong>
                </div>

                <div className="cost-box highlighted">
                  <span>Optimized spending</span>
                  <strong>$300</strong>
                </div>
              </div>

              <div className="saving-card">
                <span>Example monthly savings</span>
                <strong>$200</strong>
                <small>40% illustrative reduction</small>
              </div>

              <div className="chart-area">
                <div className="chart-heading">
                  <span>Cost comparison</span>
                  <span>Example</span>
                </div>

                <div className="bar-row">
                  <span>Current</span>
                  <div className="bar">
                    <div className="bar-fill current" />
                  </div>
                  <b>$500</b>
                </div>

                <div className="bar-row">
                  <span>Optimized</span>
                  <div className="bar">
                    <div className="bar-fill optimized" />
                  </div>
                  <b>$300</b>
                </div>
              </div>

              <p className="demo-note">
                Sample figures only — no real calculation has been run.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features section" id="features">
          <div className="section-heading">
            <span>WHY SMARTSPEND AI?</span>
            <h2>Make Every AI Dollar Count.</h2>
            <p>
              Understand your AI spending and find practical optimization
              opportunities.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon">
                <ChartNoAxesCombined />
              </div>
              <h3>Cost Analysis</h3>
              <p>
                Understand current AI API spending with clear cost
                breakdowns.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">
                <BrainCircuit />
              </div>
              <h3>Model Recommendations</h3>
              <p>
                Compare alternative models against workload and quality
                requirements.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">
                <Zap />
              </div>
              <h3>Optimization Levers</h3>
              <p>
                Explore caching, batch processing and intelligent routing
                opportunities.
              </p>
            </article>
          </div>
        </section>

        {/* Workload Optimizer */}
        <section className="optimizer-section section" id="optimizer">
          <div className="section-heading">
            <span>FEATURE 1 · WORKLOAD INPUT</span>
            <h2>Describe Your AI Workload</h2>
            <p>
              Add each AI task you run. Your entries are saved automatically
              in this browser, including after a page refresh.
            </p>
          </div>

          {/* Feature 1: Workload Intake */}
          <WorkloadIntake onAddWorkload={addIntakeWorkload} />

          {/* Workload Form */}
          <form
            className="optimizer-form workload-form"
            onSubmit={handleSubmit}
          >
            <div className="workload-form-heading">
              <div>
                <h3>Your workloads</h3>
                <p>Add a separate line for each model or task.</p>
              </div>

              <span className="line-count">
                {workloads.length}{" "}
                {workloads.length === 1 ? "line" : "lines"}
              </span>
            </div>

            {workloads.map((item, index) => (
              <section className="workload-card" key={item.id}>
                <div className="workload-card-heading">
                  <div>
                    <span className="workload-number">
                      WORKLOAD {String(index + 1).padStart(2, "0")}
                    </span>
                    <h4>Usage details</h4>
                  </div>

                  <button
                    type="button"
                    className="remove-workload"
                    onClick={() => removeWorkload(index)}
                    disabled={workloads.length === 1}
                    aria-label={`Remove workload ${index + 1}`}
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>

                <div className="workload-grid">
                  <div className="field-group">
                    <label htmlFor={`provider-${index}`}>
                      AI Provider *
                    </label>

                    <select
                      id={`provider-${index}`}
                      value={item.provider}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "provider",
                          e.target.value as Provider
                        )
                      }
                    >
                      {providers.map((provider) => (
                        <option key={provider} value={provider}>
                          {provider}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor={`model-${index}`}>
                      Current Model *
                    </label>

                    <input
                      id={`model-${index}`}
                      value={item.model}
                      onChange={(e) =>
                        updateWorkload(index, "model", e.target.value)
                      }
                      placeholder="Enter the model you currently use"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor={`requests-${index}`}>
                      Monthly Requests *
                    </label>

                    <input
                      id={`requests-${index}`}
                      type="number"
                      min="1"
                      step="1"
                      value={item.requestsPerMonth}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "requestsPerMonth",
                          e.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor={`input-${index}`}>
                      Average Input Tokens / Request *
                    </label>

                    <input
                      id={`input-${index}`}
                      type="number"
                      min="0"
                      step="1"
                      value={item.inputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "inputTokens",
                          e.target.value
                        )
                      }
                      placeholder="e.g. 1200"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor={`output-${index}`}>
                      Average Output Tokens / Request *
                    </label>

                    <input
                      id={`output-${index}`}
                      type="number"
                      min="0"
                      step="1"
                      value={item.outputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "outputTokens",
                          e.target.value
                        )
                      }
                      placeholder="e.g. 400"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor={`task-${index}`}>Task Type *</label>

                    <select
                      id={`task-${index}`}
                      value={item.taskType}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "taskType",
                          e.target.value as TaskType
                        )
                      }
                    >
                      {taskTypes.map((task) => (
                        <option key={task} value={task}>
                          {task}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor={`quality-${index}`}>
                      Quality Requirement *
                    </label>

                    <select
                      id={`quality-${index}`}
                      value={item.qualityRequirement}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "qualityRequirement",
                          e.target.value as QualityRequirement
                        )
                      }
                    >
                      {qualityOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor={`prefix-${index}`}>
                      Repeated Input Prefix (%)
                    </label>

                    <input
                      id={`prefix-${index}`}
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={item.repeatedPrefixPercent}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "repeatedPrefixPercent",
                          e.target.value
                        )
                      }
                    />

                    <small>
                      How much of your input is a repeated system prompt or
                      shared context?
                    </small>
                  </div>

                  <div className="field-group">
                    <label htmlFor={`batch-${index}`}>
                      Requests That Can Wait 24 Hours (%)
                    </label>

                    <input
                      id={`batch-${index}`}
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={item.batchablePercent}
                      onChange={(e) =>
                        updateWorkload(
                          index,
                          "batchablePercent",
                          e.target.value
                        )
                      }
                    />

                    <small>
                      Share of requests that do not need an immediate
                      response.
                    </small>
                  </div>
                </div>
              </section>
            ))}

            <button
              type="button"
              className="add-workload-button"
              onClick={addWorkload}
            >
              <Plus size={17} />
              Add another workload
            </button>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            {formMessage && (
              <p className="form-message" role="status">
                <CheckCircle2 size={17} />
                {formMessage}
              </p>
            )}

            <button
              type="submit"
              className="primary-button submit-button"
            >
              <Save size={17} />
              Save workload details
              <ArrowRight size={18} />
            </button>

            <p className="privacy-note">
              <ShieldCheck size={15} />
              Your entries are stored only in this browser for now. Cost
              analysis uses the configured pricing catalogue.
            </p>
          </form>

          {/* Feature 2–5: Cost Analysis and Optimization */}
          <CostAnalysis workloads={workloads} />

          {/* Feature 6: Advanced Analytics */}
          <AnalyticsDashboard workloads={workloads} />

          {/* Feature 7: Analysis History */}
          <div id="history">
            <AnalysisHistory />
          </div>
        </section>

        {/* How It Works */}
        <section
          className="how-section section"
          id="how-it-works"
        >
          <div className="section-heading">
            <span>HOW IT WORKS</span>
            <h2>Three Steps to Smarter Spending</h2>
          </div>

          <div className="steps">
            <article>
              <b>01</b>
              <h3>Enter Your Usage</h3>
              <p>Describe your current AI models and workload.</p>
            </article>

            <article>
              <b>02</b>
              <h3>Analyze Your Costs</h3>
              <p>Evaluate model pricing and optimization options.</p>
            </article>

            <article>
              <b>03</b>
              <h3>Discover Opportunities</h3>
              <p>Review recommendations and a transparent report.</p>
            </article>
          </div>
        </section>

        {/* Backend Connection */}
        <section className="backend-check">
          <h3>Development API Status</h3>

          <p role="status">{status}</p>

          <button type="button" onClick={checkBackend}>
            Check Backend Connection
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer>
        <a href="#" className="logo">
          <BrainCircuit size={23} />
          SmartSpend<span>AI</span>
        </a>

        <p>Making AI spending smarter, one request at a time.</p>

        <small>© 2026 SmartSpend AI · Project prototype</small>
      </footer>
    </div>
  );
}

export default App;
