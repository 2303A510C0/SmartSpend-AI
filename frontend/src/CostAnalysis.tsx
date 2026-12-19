
import OptimizationEngine from "./OptimizationEngine";
import { useState } from "react";
import ModelRecommendations from "./ModelRecommendations";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  RefreshCw
} from "lucide-react";
import "./Feature2.css";

type WorkloadForAnalysis = {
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

type Alternative = {
  provider: string;
  model_id: string;
  name: string;
  input_price_per_million: number;
  output_price_per_million: number;
  monthly_cost: number;
  monthly_input_cost: number;
  monthly_output_cost: number;
  difference_vs_current: number;
  source: string;
  pricing_note: string;
};

type AnalyzedWorkload = {
  id: string;
  provider: string;
  current_model: string;
  task_type: string;
  quality_requirement: string;
  monthly_requests: number;
  average_input_tokens: number;
  average_output_tokens: number;
  monthly_input_tokens: number;
  monthly_output_tokens: number;
  current_input_price_per_million: number;
  current_output_price_per_million: number;
  current_monthly_input_cost: number;
  current_monthly_output_cost: number;
  current_monthly_cost: number;
  cheapest_alternative: Alternative | null;
  alternatives: Alternative[];
  lowest_price_monthly_cost: number;
  potential_monthly_savings: number;
};

type AnalysisResult = {
  success: boolean;
  currency: "USD";
  catalog_date: string;
  workload_count: number;
  current_monthly_cost: number;
  lowest_price_scenario_monthly_cost: number;
  net_monthly_savings: number;
  net_annual_savings: number;
  workloads: AnalyzedWorkload[];
  pricing_sources: { provider: string; url: string }[];
  assumptions: string[];
};

type Props = {
  workloads: WorkloadForAnalysis[];
};

const API_BASE = "http://127.0.0.1:5000";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 4
  }).format(value);

const wholeMoney = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);

const compactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0
  }).format(value);

export default function CostAnalysis({ workloads }: Props) {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function analyzeCosts() {
    setIsLoading(true);
    setError("");
    setHint("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ workloads })
      });

      const data = await response.json();

      if (!response.ok) {
        setHint(
          Array.isArray(data.supported_models) &&
          data.supported_models.length
            ? `Supported ${workloads.find(
                w => data.error?.includes(w.model)
              )?.provider ?? "provider"} models: ${data.supported_models.join(", ")}`
            : (data.hint ?? "")
        );

        throw new Error(
          data.error ??
          "Cost analysis failed. Check your workload details and try again."
        );
      }

      setResult(data as AnalysisResult);

    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not connect to the SmartSpend AI backend."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="feature2-section" id="cost-analysis">

      <div className="feature2-heading">
        <span className="feature2-eyebrow">
          FEATURE 2 · COST CALCULATION ENGINE
        </span>

        <h2>Analyze Your AI Spending</h2>

        <p>
          Calculate current token costs and compare them with a lower-price
          model scenario using the saved workload details above.
        </p>
      </div>

      <div className="feature2-action-card">

        <div className="feature2-action-copy">
          <div className="feature2-icon">
            <BarChart3 size={22} />
          </div>

          <div>
            <h3>Ready to calculate?</h3>

            <p>
              {workloads.length} workload{" "}
              {workloads.length === 1 ? "line is" : "lines are"} included.
              Model names must match the verified pricing catalogue.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="feature2-analyze-button"
          onClick={analyzeCosts}
          disabled={isLoading || workloads.length === 0}
        >
          {isLoading ? (
            <>
              <LoaderCircle className="feature2-spin" size={17} />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw size={17} />
              Analyze My Costs
            </>
          )}
        </button>

      </div>

      {error && (
        <div className="feature2-error" role="alert">
          <AlertCircle size={19} />

          <div>
            <strong>Analysis could not run</strong>
            <p>{error}</p>
            {hint && <small>{hint}</small>}
          </div>
        </div>
      )}

      {result && (
        <>
          <div className="feature2-results">

            <div className="feature2-result-title">
              <div>
                <span className="feature2-eyebrow">
                  YOUR COST REPORT
                </span>
                <h3>Monthly cost comparison</h3>
              </div>

              <span className="feature2-date">
                Pricing catalogue: {result.catalog_date}
              </span>
            </div>

            <div className="feature2-kpis">

              <article className="feature2-kpi">
                <span>Current monthly cost</span>
                <strong>
                  {wholeMoney(result.current_monthly_cost)}
                </strong>
                <small>
                  Across {result.workload_count} workload lines
                </small>
              </article>

              <article className="feature2-kpi">
                <span>Lowest-price scenario</span>
                <strong>
                  {wholeMoney(result.lowest_price_scenario_monthly_cost)}
                </strong>
                <small>
                  Cheapest listed model per workload
                </small>
              </article>

              <article
                className={`feature2-kpi ${
                  result.net_monthly_savings >= 0
                    ? "feature2-kpi-good"
                    : "feature2-kpi-caution"
                }`}
              >
                <span>
                  {result.net_monthly_savings >= 0
                    ? "Potential monthly savings"
                    : "Extra monthly cost"}
                </span>

                <strong>
                  {wholeMoney(Math.abs(result.net_monthly_savings))}
                </strong>

                <small>
                  {result.net_monthly_savings >= 0
                    ? "Based on lowest listed prices"
                    : "Cheapest listed alternatives cost more"}
                </small>
              </article>

              <article
                className={`feature2-kpi ${
                  result.net_annual_savings >= 0
                    ? "feature2-kpi-good"
                    : "feature2-kpi-caution"
                }`}
              >
                <span>
                  {result.net_annual_savings >= 0
                    ? "Potential annual savings"
                    : "Annual cost increase"}
                </span>

                <strong>
                  {wholeMoney(Math.abs(result.net_annual_savings))}
                </strong>

                <small>Monthly difference × 12</small>
              </article>

            </div>

            <div className="feature2-notice">
              <AlertCircle size={19} />

              <p>
                <strong>Price-only comparison:</strong> the lowest-price
                scenario is not a quality recommendation. The models may
                differ in accuracy, speed, context limits and features.
                Test alternatives against your task before switching.
              </p>
            </div>

            {result.workloads.map((item, index) => {
              const maxCost = Math.max(
                item.current_monthly_cost,
                item.lowest_price_monthly_cost,
                0.000001
              );

              const currentWidth = Math.max(
                2,
                (item.current_monthly_cost / maxCost) * 100
              );

              const alternativeWidth = Math.max(
                2,
                (item.lowest_price_monthly_cost / maxCost) * 100
              );

              return (
                <article
                  className="feature2-workload-result"
                  key={item.id || index}
                >

                  <div className="feature2-workload-title">
                    <div>
                      <span>
                        WORKLOAD {String(index + 1).padStart(2, "0")}
                      </span>

                      <h4>{item.current_model}</h4>

                      <small>
                        {item.provider} · {item.task_type || "Task not specified"}
                      </small>
                    </div>

                    <strong>
                      {wholeMoney(item.current_monthly_cost)}
                      <small> / month current</small>
                    </strong>
                  </div>

                  <div className="feature2-usage-summary">
                    {compactNumber(item.monthly_requests)} requests/month ·{" "}
                    {compactNumber(item.monthly_input_tokens)} input tokens ·{" "}
                    {compactNumber(item.monthly_output_tokens)} output tokens
                  </div>

                  <div className="feature2-bars">

                    <div className="feature2-bar-row">
                      <span>Current</span>

                      <div className="feature2-bar-track">
                        <div
                          className="feature2-bar-fill feature2-current-fill"
                          style={{ width: `${currentWidth}%` }}
                        />
                      </div>

                      <b>{wholeMoney(item.current_monthly_cost)}</b>
                    </div>

                    <div className="feature2-bar-row">
                      <span>Lowest price</span>

                      <div className="feature2-bar-track">
                        <div
                          className="feature2-bar-fill feature2-alt-fill"
                          style={{ width: `${alternativeWidth}%` }}
                        />
                      </div>

                      <b>
                        {wholeMoney(item.lowest_price_monthly_cost)}
                      </b>
                    </div>

                  </div>

                  {item.cheapest_alternative && (
                    <div className="feature2-best-alternative">

                      <div>
                        <span className="feature2-mini-label">
                          LOWEST LISTED PRICE ALTERNATIVE
                        </span>

                        <h5>{item.cheapest_alternative.name}</h5>

                        <small>
                          {item.cheapest_alternative.provider} · Input{" "}
                          {money(item.cheapest_alternative.input_price_per_million)}
                          {" / Output "}
                          {money(item.cheapest_alternative.output_price_per_million)}
                          {" per 1M tokens"}
                        </small>
                      </div>

                      <div className="feature2-delta">
                        {item.cheapest_alternative.difference_vs_current >= 0
                          ? <ArrowDownRight size={18} />
                          : <ArrowUpRight size={18} />
                        }

                        <strong>
                          {wholeMoney(
                            Math.abs(
                              item.cheapest_alternative.difference_vs_current
                            )
                          )}
                        </strong>

                        <small>
                          {item.cheapest_alternative.difference_vs_current >= 0
                            ? "less / month"
                            : "more / month"}
                        </small>
                      </div>

                    </div>
                  )}

                  <details className="feature2-details">
                    <summary>
                      Compare other model prices ({item.alternatives.length} shown)
                    </summary>

                    <div className="feature2-table-wrap">
                      <table className="feature2-table">

                        <thead>
                          <tr>
                            <th>Model</th>
                            <th>Provider</th>
                            <th>Input / 1M</th>
                            <th>Output / 1M</th>
                            <th>Monthly estimate</th>
                          </tr>
                        </thead>

                        <tbody>
                          {item.alternatives.map(candidate => (
                            <tr
                              key={`${candidate.provider}-${candidate.model_id}`}
                            >
                              <td>{candidate.name}</td>
                              <td>{candidate.provider}</td>
                              <td>
                                {money(candidate.input_price_per_million)}
                              </td>
                              <td>
                                {money(candidate.output_price_per_million)}
                              </td>
                              <td>{wholeMoney(candidate.monthly_cost)}</td>
                            </tr>
                          ))}
                        </tbody>

                      </table>
                    </div>
                  </details>

                </article>
              );
            })}

            <div className="feature2-sources-card">

              <h4>
                <CheckCircle2 size={18} />
                Pricing sources
              </h4>

              <p>
                Rates are stored in the backend catalogue. Review the
                official provider pages for the latest rates and billing conditions.
              </p>

              <div className="feature2-source-links">
                {result.pricing_sources.map(source => (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    key={source.url}
                  >
                    {source.provider} official pricing
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>

              <h4 className="feature2-assumptions-title">
                Calculation assumptions
              </h4>

              <ul>
                {result.assumptions.map((assumption, index) => (
                  <li key={index}>{assumption}</li>
                ))}
              </ul>

            </div>

          </div>

          {/* FEATURE 3 - SMART MODEL RECOMMENDATIONS */}
          <ModelRecommendations workloads={workloads} />
          <OptimizationEngine workloads={workloads} />

        </>
      )}

    </section>
  );
}
