
import { useCallback, useEffect, useState } from "react";
import {
  Database,
  RefreshCw,
  Eye,
  Trash2,
  X,
  LoaderCircle,
  Clock
} from "lucide-react";
import "./AnalysisHistory.css";

const API_BASE = "http://127.0.0.1:5000";

type HistoryRecord = {
  id: number;
  created_at: string;
  catalog_date: string;
  workload_count: number;
  current_monthly_cost: number;
  optimized_monthly_cost: number;
  monthly_savings: number;
  annual_savings: number;
};

type AnalysisWorkload = {
  id: string;
  provider: string;
  current_model: string;
  task_type: string;
  current_monthly_cost: number;
  lowest_price_monthly_cost: number;
  potential_monthly_savings: number;
  cheapest_alternative: {
    name: string;
  } | null;
};

type AnalysisResult = {
  currency: string;
  catalog_date: string;
  workload_count: number;
  current_monthly_cost: number;
  lowest_price_scenario_monthly_cost: number;
  net_monthly_savings: number;
  net_annual_savings: number;
  workloads: AnalysisWorkload[];
  assumptions: string[];
};

type HistoryDetails = {
  success: boolean;
  history_id: number;
  created_at: string;
  analysis: AnalysisResult;
};

type Props = Record<string, never>;

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function AnalysisHistory(_props: Props) {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selected, setSelected] = useState<HistoryDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE}/api/history`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load analysis history.");
      }

      setHistory(data.history || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function viewDetails(id: number) {
    setDetailsLoading(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE}/api/history/${id}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load report details.");
      }

      setSelected(data as HistoryDetails);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load report details."
      );
    } finally {
      setDetailsLoading(null);
    }
  }

  async function deleteHistory(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis record?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_BASE}/api/history/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to delete this record.");
      }

      setHistory((current) => current.filter((item) => item.id !== id));

      if (selected?.history_id === id) {
        setSelected(null);
      }

      setNotice("Analysis history deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete the history record."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="history-section">
      <div className="history-heading">
        <div>
          <span className="history-eyebrow">
            FEATURE 7 · DATABASE & HISTORY
          </span>
          <h2>Analysis History</h2>
          <p>
            Access your previously saved AI cost analyses whenever you need them.
          </p>
        </div>

        <button
          type="button"
          className="history-refresh"
          onClick={() => void loadHistory()}
          disabled={loading}
        >
          {loading ? (
            <LoaderCircle className="history-spin" size={17} />
          ) : (
            <RefreshCw size={17} />
          )}
          Refresh History
        </button>
      </div>

      <div className="history-count">
        <Database size={18} />
        <span>
          {history.length} saved {history.length === 1 ? "analysis" : "analyses"}
        </span>
        <span className="history-limit">Latest 100 records</span>
      </div>

      {error && (
        <div className="history-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="history-notice" role="status">
          {notice}
        </div>
      )}

      {loading && (
        <div className="history-empty">
          <LoaderCircle className="history-spin" size={30} />
          <p>Loading your analysis history...</p>
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="history-empty">
          <Database size={40} />
          <h3>No saved analyses yet</h3>
          <p>
            Run a successful cost analysis. Your report will automatically
            appear here.
          </p>
        </div>
      )}

      {!loading && history.length > 0 && (
        <div className="history-list">
          {history.map((item) => (
            <article className="history-card" key={item.id}>
              <div className="history-card-top">
                <div className="history-card-title">
                  <span className="history-id">REPORT #{item.id}</span>
                  <h3>AI Cost Analysis</h3>
                  <small>
                    <Clock size={13} />
                    {formatDate(item.created_at)}
                  </small>
                </div>

                <span className="history-workload-count">
                  {item.workload_count} workloads
                </span>
              </div>

              <div className="history-cost-grid">
                <div>
                  <span>Current cost</span>
                  <strong>{formatMoney(item.current_monthly_cost)}</strong>
                </div>

                <div>
                  <span>Optimized estimate</span>
                  <strong>{formatMoney(item.optimized_monthly_cost)}</strong>
                </div>

                <div>
                  <span>Monthly savings</span>
                  <strong className="history-savings">
                    {formatMoney(item.monthly_savings)}
                  </strong>
                </div>
              </div>

              <div className="history-card-actions">
                <button
                  type="button"
                  className="history-view-button"
                  onClick={() => void viewDetails(item.id)}
                  disabled={detailsLoading !== null}
                >
                  {detailsLoading === item.id ? (
                    <LoaderCircle className="history-spin" size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                  View Details
                </button>

                <button
                  type="button"
                  className="history-delete-button"
                  onClick={() => void deleteHistory(item.id)}
                  disabled={deletingId !== null}
                >
                  {deletingId === item.id ? (
                    <LoaderCircle className="history-spin" size={16} />
                  ) : (
                    <Trash2 size={16} />
                  )}
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="history-detail-overlay">
          <div className="history-detail">
            <div className="history-detail-heading">
              <div>
                <span className="history-eyebrow">
                  SAVED REPORT #{selected.history_id}
                </span>
                <h3>Analysis Details</h3>
                <p>{formatDate(selected.created_at)}</p>
              </div>

              <button
                type="button"
                className="history-close"
                onClick={() => setSelected(null)}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="history-detail-summary">
              <div>
                <span>Current monthly cost</span>
                <strong>
                  {formatMoney(selected.analysis.current_monthly_cost)}
                </strong>
              </div>

              <div>
                <span>Optimized scenario</span>
                <strong>
                  {formatMoney(
                    selected.analysis.lowest_price_scenario_monthly_cost
                  )}
                </strong>
              </div>

              <div>
                <span>Monthly savings</span>
                <strong className="history-savings">
                  {formatMoney(selected.analysis.net_monthly_savings)}
                </strong>
              </div>

              <div>
                <span>Annual savings</span>
                <strong className="history-savings">
                  {formatMoney(selected.analysis.net_annual_savings)}
                </strong>
              </div>
            </div>

            <h4>Workload details</h4>

            <div className="history-detail-workloads">
              {selected.analysis.workloads.map((workload, index) => (
                <div
                  className="history-detail-workload"
                  key={workload.id || index}
                >
                  <strong>
                    {index + 1}. {workload.current_model}
                  </strong>

                  <span>
                    {workload.provider} · {workload.task_type}
                  </span>

                  <span>
                    Current: {formatMoney(workload.current_monthly_cost)}
                  </span>

                  <span>
                    Optimized:{" "}
                    {formatMoney(workload.lowest_price_monthly_cost)}
                  </span>

                  <span>
                    Savings:{" "}
                    {formatMoney(workload.potential_monthly_savings)}
                  </span>
                </div>
              ))}
            </div>

            <p className="history-detail-note">
              These are catalogue-based estimates, not actual billing records
              or guaranteed savings.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

export default AnalysisHistory;
