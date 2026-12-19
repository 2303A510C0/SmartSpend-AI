
import { useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  Calculator,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  Zap
} from "lucide-react";

import "./Feature4.css";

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
  monthly_cost: number;
  source: string;
};

type WorkloadOptimization = {
  id: string;
  workload_number: number;
  provider: string;
  current_model: string;
  task_type: string;
  current_monthly_cost: number;
  repeated_prefix_percent: number;
  batchable_percent: number;
  cache_eligible_input_cost: number;
  cache_savings: number;
  batch_eligible_cost: number;
  batch_savings: number;
  routing_eligible_percent: number;
  routing_savings: number;
  routing_candidate: Candidate | null;
  optimized_monthly_cost: number;
  total_potential_monthly_savings: number;
};

type OptimizationResult = {
  success: boolean;
  currency: "USD";
  catalog_date: string;
  workload_count: number;
  current_monthly_cost: number;
  optimized_monthly_cost: number;
  total_monthly_savings: number;
  potential_annual_savings: number;
  cache_savings: number;
  batch_savings: number;
  routing_savings: number;
  assumptions: {
    cache_discount_percent: number;
    batch_discount_percent: number;
    routing_eligible_percent: number;
  };
  workloads: WorkloadOptimization[];
  important_notice: string;
};

type Props = {
  workloads: Workload[];
};

const API_BASE = "http://127.0.0.1:5000";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);

export default function OptimizationEngine({ workloads }: Props) {
  const [cacheDiscount, setCacheDiscount] = useState("0");
  const [batchDiscount, setBatchDiscount] = useState("0");
  const [routingPercent, setRoutingPercent] = useState("0");

  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function calculateOptimization() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/optimize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          workloads,
          assumptions: {
            cache_discount_percent: Number(cacheDiscount),
            batch_discount_percent: Number(batchDiscount),
            routing_eligible_percent: Number(routingPercent)
          }
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Optimization calculation failed."
        );
      }

      setResult(data as OptimizationResult);

    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not connect to the optimization API."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="feature4-section" id="optimization-engine">

      <div className="feature4-heading">
        <span className="feature4-eyebrow">
          FEATURE 4 · AI OPTIMIZATION ENGINE
        </span>

        <h2>Find More Ways to Save</h2>

        <p>
          Estimate possible savings through prompt caching,
          batch processing and lower-cost model routing.
        </p>
      </div>

      <div className="feature4-disclaimer">
        <ShieldAlert size={21} />

        <div>
          <strong>Set your own discount assumptions</strong>
          <p>
            Enter discounts only when you have a provider quote,
            documented pricing rate or an internal planning assumption.
            Zero means no discount is assumed.
          </p>
        </div>
      </div>

      <div className="feature4-settings-card">

        <div className="feature4-settings-title">
          <Calculator size={20} />
          <div>
            <h3>Optimization assumptions</h3>
            <p>Values must be between 0 and 100 percent.</p>
          </div>
        </div>

        <div className="feature4-input-grid">

          <div className="feature4-field">
            <label htmlFor="cache-discount">
              Cache discount on repeated input (%)
            </label>

            <input
              id="cache-discount"
              type="number"
              min="0"
              max="100"
              step="1"
              value={cacheDiscount}
              onChange={event => setCacheDiscount(event.target.value)}
            />

            <small>
              Applied only to the repeated input-token portion.
            </small>
          </div>

          <div className="feature4-field">
            <label htmlFor="batch-discount">
              Batch discount on eligible requests (%)
            </label>

            <input
              id="batch-discount"
              type="number"
              min="0"
              max="100"
              step="1"
              value={batchDiscount}
              onChange={event => setBatchDiscount(event.target.value)}
            />

            <small>
              Applied to the workload share that can wait 24 hours.
            </small>
          </div>

          <div className="feature4-field">
            <label htmlFor="routing-percent">
              Requests eligible for cheaper-model routing (%)
            </label>

            <input
              id="routing-percent"
              type="number"
              min="0"
              max="100"
              step="1"
              value={routingPercent}
              onChange={event => setRoutingPercent(event.target.value)}
            />

            <small>
              Applied to the remaining spend after caching and batching.
            </small>
          </div>

        </div>

        <button
          type="button"
          className="feature4-calculate-button"
          onClick={calculateOptimization}
          disabled={loading || workloads.length === 0}
        >
          {loading ? (
            <>
              <LoaderCircle className="feature4-spin" size={17} />
              Calculating...
            </>
          ) : (
            <>
              <Zap size={17} />
              Calculate Optimization
            </>
          )}
        </button>

      </div>

      {error && (
        <div className="feature4-error" role="alert">
          <AlertCircle size={19} />
          <div>
            <strong>Optimization could not run</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="feature4-results">

          <div className="feature4-result-heading">
            <div>
              <span className="feature4-eyebrow">
                YOUR OPTIMIZATION REPORT
              </span>
              <h3>Estimated monthly savings</h3>
            </div>

            <span className="feature4-date">
              Catalogue: {result.catalog_date}
            </span>
          </div>

          <div className="feature4-summary-grid">

            <article className="feature4-summary-card">
              <span>Current monthly cost</span>
              <strong>{money(result.current_monthly_cost)}</strong>
            </article>

            <article className="feature4-summary-card">
              <span>Optimized monthly estimate</span>
              <strong>{money(result.optimized_monthly_cost)}</strong>
            </article>

            <article className="feature4-summary-card feature4-saving-card">
              <span>Potential monthly savings</span>
              <strong>{money(result.total_monthly_savings)}</strong>
            </article>

            <article className="feature4-summary-card feature4-saving-card">
              <span>Potential annual savings</span>
              <strong>{money(result.potential_annual_savings)}</strong>
            </article>

          </div>

          <div className="feature4-lever-grid">

            <article className="feature4-lever-card">
              <span>Prompt caching estimate</span>
              <strong>{money(result.cache_savings)}</strong>
              <small>
                {result.assumptions.cache_discount_percent}% assumed
                discount on repeated input tokens
              </small>
            </article>

            <article className="feature4-lever-card">
              <span>Batch processing estimate</span>
              <strong>{money(result.batch_savings)}</strong>
              <small>
                {result.assumptions.batch_discount_percent}% assumed
                discount on eligible requests
              </small>
            </article>

            <article className="feature4-lever-card">
              <span>Smart routing estimate</span>
              <strong>{money(result.routing_savings)}</strong>
              <small>
                {result.assumptions.routing_eligible_percent}%
                of remaining spend considered for routing
              </small>
            </article>

          </div>

          <div className="feature4-breakdown-heading">
            <h3>Workload-wise optimization</h3>
            <span>{result.workload_count} workloads</span>
          </div>

          {result.workloads.map(item => (
            <article
              className="feature4-workload-card"
              key={item.id}
            >

              <div className="feature4-workload-header">
                <div>
                  <span>
                    WORKLOAD {String(item.workload_number).padStart(2, "0")}
                  </span>

                  <h4>{item.current_model}</h4>

                  <small>
                    {item.provider} · {item.task_type || "Task not specified"}
                  </small>
                </div>

                <div className="feature4-workload-cost">
                  <strong>{money(item.optimized_monthly_cost)}</strong>
                  <span>optimized / month</span>
                </div>
              </div>

              <div className="feature4-breakdown-list">

                <div>
                  <span>Current monthly cost</span>
                  <strong>{money(item.current_monthly_cost)}</strong>
                </div>

                <div>
                  <span>Prompt caching savings</span>
                  <strong>{money(item.cache_savings)}</strong>
                </div>

                <div>
                  <span>Batch processing savings</span>
                  <strong>{money(item.batch_savings)}</strong>
                </div>

                <div>
                  <span>Smart routing savings</span>
                  <strong>{money(item.routing_savings)}</strong>
                </div>

                <div className="feature4-total-row">
                  <span>Total potential savings</span>
                  <strong>
                    {money(item.total_potential_monthly_savings)}
                  </strong>
                </div>

              </div>

              {item.routing_candidate ? (
                <div className="feature4-routing-note">
                  <ArrowDownRight size={18} />

                  <p>
                    Routing price scenario:
                    <strong> {item.routing_candidate.name}</strong>
                    {" · "}{item.routing_candidate.provider}
                  </p>
                </div>
              ) : (
                <p className="feature4-no-routing">
                  No lower-price listed candidate was found for this workload.
                </p>
              )}

            </article>
          ))}

          <div className="feature4-final-notice">
            <AlertCircle size={19} />

            <div>
              <strong>Read these assumptions before using the result</strong>

              <p>{result.important_notice}</p>

              <p>
                Before applying any optimization, verify provider-specific
      pricing, model compatibility, response quality and latency
      with representative workloads.
              </p>
            </div>
          </div>

        </div>
      )}

    </section>
  );
}
