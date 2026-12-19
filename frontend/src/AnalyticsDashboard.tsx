
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  DollarSign,
  RefreshCw,
  TrendingDown,
  AlertCircle,
} from "lucide-react";
import "./AnalyticsDashboard.css";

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

type Analysis = {
  success: boolean;
  currency: "USD";
  workload_count: number;
  current_monthly_cost: number;
  lowest_price_scenario_monthly_cost: number;
  net_monthly_savings: number;
  net_annual_savings: number;
  workloads: {
    id: string;
    provider: string;
    current_model: string;
    task_type: string;
    current_monthly_cost: number;
    lowest_price_monthly_cost: number;
    potential_monthly_savings: number;
  }[];
};

type Props = {
  workloads: Workload[];
};

const API_BASE = "http://127.0.0.1:5000";

const currency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export default function AnalyticsDashboard({ workloads }: Props) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    if (!workloads.length) {
      setAnalysis(null);
      setError("");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Analytics calculation failed.");
      }

      setAnalysis(data as Analysis);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, [workloads]);

  const providerBreakdown = useMemo(() => {
    if (!analysis) return [];

    const totals: Record<string, number> = {};

    analysis.workloads.forEach((item) => {
      const provider = item.provider || "Other";
      totals[provider] =
        (totals[provider] || 0) + item.current_monthly_cost;
    });

    return Object.entries(totals)
      .map(([provider, cost]) => ({ provider, cost }))
      .sort((a, b) => b.cost - a.cost);
  }, [analysis]);

  const maxProviderCost = Math.max(
    ...providerBreakdown.map((item) => item.cost),
    0.000001
  );

  const currentCost = analysis?.current_monthly_cost ?? 0;
  const optimizedCost =
    analysis?.lowest_price_scenario_monthly_cost ?? 0;
  const savings = analysis?.net_monthly_savings ?? 0;

  return (
    <section className="analytics-section" id="analytics-dashboard">
      <div className="analytics-heading">
        <span className="analytics-eyebrow">
          FEATURE 6 · ADVANCED ANALYTICS
        </span>
        <h2>AI Spending Analytics</h2>
        <p>
          Understand your AI expenditure, provider distribution
          and potential cost optimization opportunities.
        </p>
      </div>

      <div className="analytics-toolbar">
        <div>
          <Activity size={19} />
          <span>
            {workloads.length} workload lines available
          </span>
        </div>

        <button
          onClick={loadAnalytics}
          disabled={loading || workloads.length === 0}
        >
          <RefreshCw size={16} />
          {loading ? "Updating..." : "Refresh Analytics"}
        </button>
      </div>

      {error && (
        <div className="analytics-error" role="alert">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {!workloads.length && (
        <div className="analytics-empty">
          <BarChart3 size={35} />
          <h3>No workload data available</h3>
          <p>Add and save a workload first to see your analytics.</p>
        </div>
      )}

      {loading && !analysis && (
        <div className="analytics-empty">
          Calculating your spending analytics...
        </div>
      )}

      {analysis && (
        <>
          <div className="analytics-kpis">
            <article className="analytics-card">
              <div className="analytics-card-icon">
                <DollarSign />
              </div>
              <span>Current monthly spending</span>
              <strong>{currency(currentCost)}</strong>
              <small>Across {analysis.workload_count} workloads</small>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-icon">
                <TrendingDown />
              </div>
              <span>Optimized scenario</span>
              <strong>{currency(optimizedCost)}</strong>
              <small>Lowest listed catalogue prices</small>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-icon">
                <BarChart3 />
              </div>
              <span>Potential monthly savings</span>
              <strong className={savings >= 0 ? "analytics-positive" : "analytics-negative"}>
                {currency(Math.abs(savings))}
              </strong>
              <small>
                {savings >= 0 ? "Estimated reduction" : "Estimated extra cost"}
              </small>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-icon">
                <Activity />
              </div>
              <span>Potential annual savings</span>
              <strong className={savings >= 0 ? "analytics-positive" : "analytics-negative"}>
                {currency(Math.abs(analysis.net_annual_savings))}
              </strong>
              <small>Monthly difference × 12</small>
            </article>
          </div>

          <div className="analytics-panels">
            <article className="analytics-panel">
              <h3>Current vs optimized spending</h3>
              <p>Estimated monthly cost comparison</p>

              <div className="analytics-comparison">
                <div className="analytics-compare-label">
                  <span>Current spending</span>
                  <strong>{currency(currentCost)}</strong>
                </div>
                <div className="analytics-track">
                  <div
                    className="analytics-fill analytics-current"
                    style={{
                      width: currentCost > 0 ? "100%" : "0%",
                    }}
                  />
                </div>

                <div className="analytics-compare-label">
                  <span>Optimized scenario</span>
                  <strong>{currency(optimizedCost)}</strong>
                </div>
                <div className="analytics-track">
                  <div
                    className="analytics-fill analytics-optimized"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          (optimizedCost / Math.max(currentCost, optimizedCost, 0.000001)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </article>

            <article className="analytics-panel">
              <h3>Provider spending breakdown</h3>
              <p>Distribution of current monthly expenditure</p>

              {providerBreakdown.length === 0 ? (
                <p>No provider data available.</p>
              ) : (
                <div className="analytics-providers">
                  {providerBreakdown.map((item) => (
                    <div key={item.provider}>
                      <div className="analytics-compare-label">
                        <span>{item.provider}</span>
                        <strong>{currency(item.cost)}</strong>
                      </div>
                      <div className="analytics-track">
                        <div
                          className="analytics-fill analytics-provider-fill"
                          style={{
                            width: `${(item.cost / maxProviderCost) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </div>

          <article className="analytics-panel analytics-workloads">
            <h3>Workload performance in cost terms</h3>
            <p>Current and lowest-price scenario for each workload</p>

            <div className="analytics-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Workload</th>
                    <th>Provider</th>
                    <th>Current cost</th>
                    <th>Optimized cost</th>
                    <th>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.workloads.map((item, index) => (
                    <tr key={item.id || index}>
                      <td>
                        <strong>{item.current_model}</strong>
                        <small>{item.task_type || "General task"}</small>
                      </td>
                      <td>{item.provider}</td>
                      <td>{currency(item.current_monthly_cost)}</td>
                      <td>{currency(item.lowest_price_monthly_cost)}</td>
                      <td className={
                        item.current_monthly_cost >= item.lowest_price_monthly_cost
                          ? "analytics-positive"
                          : "analytics-negative"
                      }>
                        {currency(
                          item.current_monthly_cost -
                          item.lowest_price_monthly_cost
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <div className="analytics-disclaimer">
            <AlertCircle size={19} />
            <p>
              <strong>Important:</strong> These are catalogue-based
              cost estimates, not actual billing records or guaranteed
              savings. The optimized scenario ranks price, not quality.
              Validate model compatibility, accuracy and latency before
              switching.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
