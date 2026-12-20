import { API_BASE } from "./api";
import { useState } from "react";
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  LoaderCircle,
  Plus,
  Sparkles
} from "lucide-react";

import "./Feature5.css";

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

export type IntakeWorkload = {
  provider: Provider | "";
  model: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: string;
  batchablePercent: string;
};

type ParseResponse = {
  success: boolean;
  parser: string;
  catalog_date: string;
  workload: IntakeWorkload;
  missing_fields: string[];
  warnings: string[];
  error?: string;
};

type Props = {
  onAddWorkload: (workload: IntakeWorkload) => void;
};


const providers: Provider[] = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
  "Together AI"
];

const tasks: TaskType[] = [
  "Chat",
  "Classification / extraction",
  "Summarisation",
  "Code generation",
  "RAG / Q&A",
  "Agentic / multi-step"
];

const qualities: QualityRequirement[] = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works"
];

const emptyDraft = (): IntakeWorkload => ({
  provider: "",
  model: "",
  requestsPerMonth: "",
  inputTokens: "",
  outputTokens: "",
  taskType: "Chat",
  qualityRequirement: "Good enough is fine",
  repeatedPrefixPercent: "0",
  batchablePercent: "0"
});

export default function WorkloadIntake({ onAddWorkload }: Props) {
  const [description, setDescription] = useState("");
  const [draft, setDraft] = useState<IntakeWorkload | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function parseDescription() {
    setError("");
    setSuccess("");
    setDraft(null);
    setWarnings([]);
    setMissingFields([]);

    if (!description.trim()) {
      setError("Please describe your AI workload first.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/intake/parse`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ description })
      });

      const data = await response.json() as ParseResponse;

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Workload extraction failed.");
      }

      setDraft(data.workload);
      setWarnings(data.warnings || []);
      setMissingFields(data.missing_fields || []);

    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not connect to SmartSpend AI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateDraft<K extends keyof IntakeWorkload>(
    field: K,
    value: IntakeWorkload[K]
  ) {
    setDraft(current =>
      current ? { ...current, [field]: value } : current
    );
  }

  function addToWorkloads() {
    if (!draft) return;

    if (!draft.provider || !draft.model.trim()) {
      setError("Select a provider and enter a model name.");
      return;
    }

    const requests = Number(draft.requestsPerMonth);
    const inputTokens = Number(draft.inputTokens);
    const outputTokens = Number(draft.outputTokens);
    const repeated = Number(draft.repeatedPrefixPercent);
    const batchable = Number(draft.batchablePercent);

    if (
      !Number.isFinite(requests) ||
      requests < 1 ||
      !Number.isFinite(inputTokens) ||
      inputTokens < 0 ||
      !Number.isFinite(outputTokens) ||
      outputTokens < 0 ||
      (inputTokens === 0 && outputTokens === 0)
    ) {
      setError(
        "Enter valid monthly requests and token estimates. Input and output tokens cannot both be zero."
      );
      return;
    }

    if (
      !Number.isFinite(repeated) ||
      !Number.isFinite(batchable) ||
      repeated < 0 ||
      repeated > 100 ||
      batchable < 0 ||
      batchable > 100
    ) {
      setError("Percentages must be between 0 and 100.");
      return;
    }

    setError("");
    onAddWorkload(draft);
    setDraft(null);
    setDescription("");
    setWarnings([]);
    setMissingFields([]);
    setSuccess(
      "Workload added successfully. Review the workload form and save your details."
    );
  }

  return (
    <section className="feature5-section">

      <div className="feature5-heading">
        <span className="feature5-eyebrow">
          FEATURE 5 · SMART WORKLOAD INTAKE
        </span>

        <h3>Describe Your AI Usage in Plain English</h3>

        <p>
          Write about your existing AI usage. SmartSpend will
          extract recognizable models and workload numbers
          from the local pricing catalogue.
        </p>
      </div>

      <div className="feature5-intake-card">

        <div className="feature5-input-title">
          <span className="feature5-icon">
            <BrainCircuit size={21} />
          </span>

          <div>
            <strong>Workload description</strong>
            <small>Maximum 2,000 characters</small>
          </div>
        </div>

        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          maxLength={2000}
          rows={5}
          placeholder="Example: I use Claude Sonnet 5.5 for 100,000 monthly requests, with 1,200 input tokens and 400 output tokens per request. This is for customer support chat. Quality should be good enough."
        />

        <div className="feature5-text-footer">
          <small>{description.length}/2000 characters</small>

          <button
            type="button"
            onClick={parseDescription}
            disabled={loading || !description.trim()}
          >
            {loading ? (
              <>
                <LoaderCircle className="feature5-spin" size={16} />
                Extracting...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Extract Workload Details
              </>
            )}
          </button>
        </div>

      </div>

      {error && (
        <div className="feature5-message feature5-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="feature5-message feature5-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {draft && (
        <div className="feature5-review-card">

          <div className="feature5-review-heading">
            <div>
              <span className="feature5-eyebrow">
                EXTRACTED WORKLOAD
              </span>
              <h4>Review Before Adding</h4>
            </div>

            <span className="feature5-review-badge">
              <CheckCircle2 size={14} />
              Review required
            </span>
          </div>

          {warnings.map((warning, index) => (
            <div className="feature5-warning" key={index}>
              <AlertCircle size={16} />
              <span>{warning}</span>
            </div>
          ))}

          {missingFields.length > 0 && (
            <p className="feature5-missing">
              Please complete: {missingFields.join(", ")}
            </p>
          )}

          <div className="feature5-review-grid">

            <div className="feature5-review-field">
              <label>AI Provider</label>

              <select
                value={draft.provider}
                onChange={event =>
                  updateDraft(
                    "provider",
                    event.target.value as Provider | ""
                  )
                }
              >
                <option value="">Select provider</option>

                {providers.map(provider => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>

            <div className="feature5-review-field">
              <label>Current Model</label>

              <input
                value={draft.model}
                onChange={event =>
                  updateDraft("model", event.target.value)
                }
                placeholder="Enter exact catalogue model name"
              />
            </div>

            <div className="feature5-review-field">
              <label>Monthly Requests</label>

              <input
                type="number"
                min="1"
                value={draft.requestsPerMonth}
                onChange={event =>
                  updateDraft("requestsPerMonth", event.target.value)
                }
              />
            </div>

            <div className="feature5-review-field">
              <label>Input Tokens / Request</label>

              <input
                type="number"
                min="0"
                value={draft.inputTokens}
                onChange={event =>
                  updateDraft("inputTokens", event.target.value)
                }
              />
            </div>

            <div className="feature5-review-field">
              <label>Output Tokens / Request</label>

              <input
                type="number"
                min="0"
                value={draft.outputTokens}
                onChange={event =>
                  updateDraft("outputTokens", event.target.value)
                }
              />
            </div>

            <div className="feature5-review-field">
              <label>Task Type</label>

              <select
                value={draft.taskType}
                onChange={event =>
                  updateDraft("taskType", event.target.value as TaskType)
                }
              >
                {tasks.map(task => (
                  <option key={task} value={task}>
                    {task}
                  </option>
                ))}
              </select>
            </div>

            <div className="feature5-review-field">
              <label>Quality Requirement</label>

              <select
                value={draft.qualityRequirement}
                onChange={event =>
                  updateDraft(
                    "qualityRequirement",
                    event.target.value as QualityRequirement
                  )
                }
              >
                {qualities.map(quality => (
                  <option key={quality} value={quality}>
                    {quality}
                  </option>
                ))}
              </select>
            </div>

            <div className="feature5-review-field">
              <label>Repeated Input Prefix (%)</label>

              <input
                type="number"
                min="0"
                max="100"
                value={draft.repeatedPrefixPercent}
                onChange={event =>
                  updateDraft("repeatedPrefixPercent", event.target.value)
                }
              />
            </div>

            <div className="feature5-review-field">
              <label>Batchable Requests (%)</label>

              <input
                type="number"
                min="0"
                max="100"
                value={draft.batchablePercent}
                onChange={event =>
                  updateDraft("batchablePercent", event.target.value)
                }
              />
            </div>

          </div>

          <button
            type="button"
            className="feature5-add-button"
            onClick={addToWorkloads}
          >
            <Plus size={17} />
            Add to My Workloads
          </button>

          <p className="feature5-review-note">
            Check the model name and all extracted values before adding.
            The parser does not verify that your actual account uses this model.
          </p>

        </div>
      )}

      <div className="feature5-how">
        <strong>How it works</strong>
        <p>
          This MVP uses rule-based extraction and your local catalogue.
          It does not call an external generative AI model or require an API key.
          You can edit all extracted values before adding the workload.
        </p>
      </div>

    </section>
  );
}
