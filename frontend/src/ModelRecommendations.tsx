
import { API_BASE } from "./api";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  LoaderCircle,
  RefreshCw,
  ShieldAlert
} from "lucide-react";

import "./Feature3.css";

type Workload = {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  taskType: string;
  qualityRequirement: string;
  repeatedPrefixPercent: string;
  batchablePercent: string;
};

type Candidate = {
  provider: string;
  model_id: string;
  name: string;
  input_price_per_million: number;
  output_price_per_million: number;
  monthly_cost: number;
  monthly_savings_vs_current: number;
  source: string;
  pricing_note: string;
  same_provider: boolean;
};

type Recommendation = {
  id: string;
  workload_number: number;
  task_type: string;
  quality_requirement: string;
  current_provider: string;
  current_model: string;
  current_monthly_cost: number;
  first_candidate_to_test: Candidate | null;
  candidates: Candidate[];
  quality_strategy: {
    title: string;
    message: string;
    selection_rule: string;
  };
  evaluation_checklist: string[];
};

type Props = {
  workloads: Workload[];
};

type ApiResult = {
  success: boolean;
  catalog_date: string;
  recommendation_method: string;
  important_notice: string;
  workloads: Recommendation[];
  error?: string;
};



const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);

export default function ModelRecommendations({ workloads }: Props) {
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRecommendations() {
      setLoading(true);
      setError("");
      setResult(null);

      try {
        const response = await fetch(`${API_BASE}/api/recommendations`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ workloads }),
          signal: controller.signal
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Could not generate recommendations."
          );
        }

        setResult(data);

      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Backend connection failed."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRecommendations();

    return () => controller.abort();
  }, [workloads, retry]);

  return (
    <section className="feature3-section" id="model-recommendations">

      <div className="feature3-heading">
        <span className="feature3-eyebrow">
          FEATURE 3 · SMART MODEL RECOMMENDATIONS
        </span>

        <h2>Find Models Worth Testing</h2>

        <p>
          Discover lower-cost models for each workload.
          Validate quality before switching.
        </p>
      </div>

      {loading && (
        <div className="feature3-state-card">
          <LoaderCircle className="feature3-spin" size={20} />
          Preparing model recommendations...
        </div>
      )}

      {error && (
        <div className="feature3-error" role="alert">
          <AlertCircle size={20} />

          <div>
            <strong>Recommendations could not be generated</strong>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setRetry(value => value + 1)}
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="feature3-results">

          <div className="feature3-method-row">
            <span>
              Pricing catalogue: {result.catalog_date}
            </span>

            <span>
              {result.workloads.length} workloads evaluated
            </span>
          </div>

          <div className="feature3-important-notice">
            <ShieldAlert size={21} />

            <div>
              <strong>
                Price ranking is not a quality ranking
              </strong>

              <p>{result.important_notice}</p>
            </div>
          </div>

          {result.workloads.map(item => {
            const first = item.first_candidate_to_test;

            return (
              <article
                className="feature3-workload-card"
                key={item.id}
              >

                <div className="feature3-workload-header">

                  <div>
                    <span className="feature3-workload-label">
                      WORKLOAD {String(item.workload_number).padStart(2, "0")}
                    </span>

                    <h3>{item.task_type}</h3>

                    <p>
                      Current model:
                      <strong> {item.current_model}</strong>
                      {" "}· {item.current_provider}
                    </p>
                  </div>

                  <div className="feature3-current-cost">
                    <span>Current monthly cost</span>
                    <strong>{money(item.current_monthly_cost)}</strong>
                  </div>

                </div>

                <div className="feature3-strategy">

                  <div className="feature3-strategy-icon">
                    <FlaskConical size={19} />
                  </div>

                  <div>
                    <strong>{item.quality_strategy.title}</strong>

                    <p>{item.quality_strategy.message}</p>

                    <small>
                      {item.quality_strategy.selection_rule}
                    </small>
                  </div>

                </div>

                {first && (
                  <div className="feature3-first-test">

                    <div className="feature3-first-test-topline">
                      <span>LOWEST-COST CANDIDATE TO TEST FIRST</span>
                      <span className="feature3-price-tag">
                        Price-ranked
                      </span>
                    </div>

                    <div className="feature3-first-test-main">

                      <div>
                        <h4>{first.name}</h4>
                        <p>
                          {first.provider} ·
                          {first.same_provider
                            ? " Same provider"
                            : " Different provider"}
                        </p>
                      </div>

                      <div className="feature3-candidate-cost">
                        <strong>{money(first.monthly_cost)}</strong>
                        <span>estimated / month</span>
                      </div>

                    </div>

                    <div
                      className={
                        `feature3-savings ${
                          first.monthly_savings_vs_current >= 0
                            ? "is-saving"
                            : "is-higher"
                        }`
                      }
                    >
                      {first.monthly_savings_vs_current >= 0
                        ? <ArrowDownRight size={18} />
                        : <ArrowUpRight size={18} />
                      }

                      <strong>
                        {money(Math.abs(first.monthly_savings_vs_current))}
                      </strong>

                      <span>
                        {first.monthly_savings_vs_current >= 0
                          ? "lower estimated cost per month"
                          : "higher estimated cost per month"}
                      </span>
                    </div>

                    <small className="feature3-pricing-note">
                      {first.pricing_note}
                    </small>

                  </div>
                )}

                <details className="feature3-candidate-details">
                  <summary>
                    Compare candidates ({item.candidates.length})
                  </summary>

                  <div className="feature3-table-wrap">
                    <table className="feature3-table">

                      <thead>
                        <tr>
                          <th>Model</th>
                          <th>Provider</th>
                          <th>Input / 1M</th>
                          <th>Output / 1M</th>
                          <th>Monthly cost</th>
                        </tr>
                      </thead>

                      <tbody>
                        {item.candidates.map(candidate => (
                          <tr
                            key={`${candidate.provider}-${candidate.model_id}`}
                          >
                            <td>
                              <strong>{candidate.name}</strong>

                              <small>
                                {candidate.same_provider
                                  ? "Same provider"
                                  : "Different provider"}
                              </small>
                            </td>

                            <td>{candidate.provider}</td>

                            <td>
                              {money(candidate.input_price_per_million)}
                            </td>

                            <td>
                              {money(candidate.output_price_per_million)}
                            </td>

                            <td>{money(candidate.monthly_cost)}</td>
                          </tr>
                        ))}
                      </tbody>

                    </table>
                  </div>
                </details>

                <div className="feature3-evaluation">
                  <h4>
                    <CheckCircle2 size={17} />
                    Testing checklist: {item.task_type}
                  </h4>

                  <ul>
                    {item.evaluation_checklist.map((check, index) => (
                      <li key={index}>{check}</li>
                    ))}
                  </ul>
                </div>

                {first && (
                  <a
                    className="feature3-source-link"
                    href={first.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View official pricing source
                    <ExternalLink size={13} />
                  </a>
                )}

              </article>
            );
          })}

          <div className="feature3-footer-note">
            <strong>How this recommendation engine works</strong>

            <p>
              {result.recommendation_method} This engine uses
              catalogue prices and workload information. It does not
              run live AI benchmarks or guarantee equivalent quality.
            </p>
          </div>

        </div>
      )}

    </section>
  );
}
