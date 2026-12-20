from __future__ import annotations

import json
import sqlite3

from datetime import datetime
from pathlib import Path
from math import isfinite
from typing import Any

from flask import Flask, jsonify, request
from flask_cors import CORS

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)

# ==========================================
# FEATURE 7 - DATABASE & ANALYSIS HISTORY
# ==========================================

DB_PATH = Path(__file__).resolve().parent / "smartspend_history.db"


def init_database():
    """Create the analysis history table if it does not exist."""

    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS analysis_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                catalog_date TEXT NOT NULL,
                workload_count INTEGER NOT NULL,
                current_monthly_cost REAL NOT NULL,
                optimized_monthly_cost REAL NOT NULL,
                monthly_savings REAL NOT NULL,
                annual_savings REAL NOT NULL,
                result_json TEXT NOT NULL
            )
        """)


def save_analysis(result: dict[str, Any]) -> int:
    """Save a successful cost analysis and return its database ID."""

    created_at = datetime.now().astimezone().isoformat(timespec="seconds")

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.execute("""
            INSERT INTO analysis_history (
                created_at,
                catalog_date,
                workload_count,
                current_monthly_cost,
                optimized_monthly_cost,
                monthly_savings,
                annual_savings,
                result_json
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            created_at,
            result["catalog_date"],
            result["workload_count"],
            result["current_monthly_cost"],
            result["lowest_price_scenario_monthly_cost"],
            result["net_monthly_savings"],
            result["net_annual_savings"],
            json.dumps(result)
        ))

        return int(cursor.lastrowid)


# Create database and table automatically when backend starts.
init_database()

CATALOG_CHECKED_DATE = "2026-12-19"

# Allow frontend requests during deployment.
CORS(app, resources={r"/api/*": {"origins": "*"}})



# Prices are USD per 1 million text tokens. These are curated reference rates,
# not a live billing feed. Review the provider links before making purchasing decisions.
PRICING_CATALOG: list[dict[str, Any]] = [
    # OpenAI standard short-context rates. Long-context / fast / batch tiers are excluded.
    {"provider": "OpenAI", "model_id": "gpt-6.3-astra", "name": "GPT-6.3 Astra", "input": 8.00, "output": 40.00,
     "aliases": ["gpt 6.3 astra"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Standard short-context pricing; long-context and speed tiers can cost more."},
    {"provider": "OpenAI", "model_id": "gpt-6.2-sol", "name": "GPT-6.2 Sol", "input": 2.00, "output": 10.00,
     "aliases": ["gpt 6.2 sol"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Standard short-context pricing; long-context and speed tiers can cost more."},
    {"provider": "OpenAI", "model_id": "gpt-6.1-terra", "name": "GPT-6.1 Terra", "input": 1.00, "output": 5.00,
     "aliases": ["gpt 6.1 terra"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Standard short-context pricing; long-context and speed tiers can cost more."},
    {"provider": "OpenAI", "model_id": "gpt-6-luna", "name": "GPT-6 Luna", "input": 0.10, "output": 0.50,
     "aliases": ["gpt 6 luna"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Standard short-context pricing; long-context and speed tiers can cost more."},
    {"provider": "OpenAI", "model_id": "gpt-4.1", "name": "GPT-4.1 (deprecated)", "input": 1.50, "output": 6.00,
     "aliases": ["gpt 4.1"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Legacy/deprecated model; confirm its availability and current billing before use."},
    {"provider": "OpenAI", "model_id": "gpt-4.1-mini", "name": "GPT-4.1 mini (deprecated)", "input": 0.40, "output": 1.60,
     "aliases": ["gpt 4.1 mini"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Legacy/deprecated model; confirm its availability and current billing before use."},
    {"provider": "OpenAI", "model_id": "gpt-4.1-nano", "name": "GPT-4.1 nano (deprecated)", "input": 0.10, "output": 0.40,
     "aliases": ["gpt 4.1 nano"], "source": "https://developers.openai.com/api/docs/pricing", "note": "Legacy/deprecated model; confirm its availability and current billing before use."},

    # Anthropic standard global API rates; batch and cache discounts are excluded.
    {"provider": "Anthropic", "model_id": "claude-opus-5-5", "name": "Claude Opus 5.5", "input": 4.00, "output": 20.00,
     "aliases": ["claude opus 5.5", "claude-opus-5.5"], "source": "https://platform.claude.com/docs/en/about-claude/pricing", "note": "Standard global API rates; cache and batch pricing are excluded."},
    {"provider": "Anthropic", "model_id": "claude-sonnet-5-5", "name": "Claude Sonnet 5.5", "input": 2.00, "output": 10.00,
     "aliases": ["claude sonnet 5.5", "claude-sonnet-5.5"], "source": "https://platform.claude.com/docs/en/about-claude/pricing", "note": "Standard global API rates; cache and batch pricing are excluded."},
    {"provider": "Anthropic", "model_id": "claude-haiku-5-5", "name": "Claude Haiku 5.5", "input": 0.10, "output": 0.50,
     "aliases": ["claude haiku 5.5", "claude-haiku-5.5"], "source": "https://platform.claude.com/docs/en/about-claude/pricing", "note": "Uses the standard input price for prompts up to 100K tokens; longer prompts cost more."},

    # Google Gemini Developer API paid-tier standard rates; tool/grounding charges excluded.
    {"provider": "Google Gemini", "model_id": "gemini-4-carbon", "name": "Gemini 4 Carbon", "input": 4.00, "output": 20.00,
     "aliases": ["gemini 4 carbon"], "source": "https://ai.google.dev/gemini-api/docs/pricing", "note": "Paid-tier standard text-token rates; grounding and other tool charges are excluded."},
    {"provider": "Google Gemini", "model_id": "gemini-4-neon", "name": "Gemini 4 Neon", "input": 3.00, "output": 15.00,
     "aliases": ["gemini 4 neon"], "source": "https://ai.google.dev/gemini-api/docs/pricing", "note": "Paid-tier standard text-token rates; grounding and other tool charges are excluded."},
    {"provider": "Google Gemini", "model_id": "gemini-4-hydrogen", "name": "Gemini 4 Hydrogen", "input": 1.50, "output": 7.50,
     "aliases": ["gemini 4 hydrogen"], "source": "https://ai.google.dev/gemini-api/docs/pricing", "note": "Paid-tier standard text-token rates; grounding and other tool charges are excluded."},

    # Mistral standard global rates. Other regions / priority tiers may differ.
    {"provider": "Mistral", "model_id": "mistral-large-4", "name": "Mistral Large 4", "input": 0.70, "output": 2.10,
     "aliases": ["mistral large 4"], "source": "https://docs.mistral.ai/inference/pricing", "note": "Standard USD rates; regional and priority tiers may differ."},
    {"provider": "Mistral", "model_id": "mistral-small-4", "name": "Mistral Small 4", "input": 0.15, "output": 0.60,
     "aliases": ["mistral small 4"], "source": "https://docs.mistral.ai/inference/pricing", "note": "Standard USD rates; regional and priority tiers may differ."},
    {"provider": "Mistral", "model_id": "ministral-3-3b", "name": "Ministral 3 3B", "input": 0.10, "output": 0.10,
     "aliases": ["ministral 3 3b", "ministral-3-3b"], "source": "https://docs.mistral.ai/inference/pricing", "note": "Standard USD rates; regional and priority tiers may differ."},

    # DeepSeek official API peak rates used to avoid understating the estimate.
    {"provider": "DeepSeek", "model_id": "deepseek-flash", "name": "DeepSeek V4.1 Flash", "input": 0.30, "output": 1.20,
     "aliases": ["deepseek v4.1 flash", "deepseek-v4.1-flash-1214"], "source": "https://api-docs.deepseek.com/quick_start/pricing/", "note": "Peak-time API rates used; official off-peak rates can be 50% lower."},
    {"provider": "DeepSeek", "model_id": "deepseek-v4-pro", "name": "DeepSeek V4 Pro", "input": 1.32, "output": 3.96,
     "aliases": ["deepseek v4 pro"], "source": "https://api-docs.deepseek.com/quick_start/pricing/", "note": "Peak-time API rates used; official off-peak rates can be 50% lower."},

    # Groq hosted inference price, not the model owner's direct API price.
    {"provider": "Groq", "model_id": "openai/gpt-oss-120b", "name": "GPT OSS 120B (Groq hosted)", "input": 0.33, "output": 0.71,
     "aliases": ["gpt oss 120b", "gpt-oss-120b", "openai gpt oss 120b"], "source": "https://console.groq.com/docs/models", "note": "Groq-hosted inference pricing; this is not OpenAI direct API pricing."},

    # Together AI serverless rates.
    {"provider": "Together AI", "model_id": "deepseek-v4.1-flash-1214", "name": "DeepSeek V4.1 Flash 1214 (Together)", "input": 0.24, "output": 0.96,
     "aliases": ["deepseek v4.1 flash 1214", "deepseek flash together"], "source": "https://www.together.ai/pricing", "note": "Together AI serverless standard rate; provider and deployment differ from DeepSeek direct API."},
    {"provider": "Together AI", "model_id": "qwen3.8-flash", "name": "Qwen 3.8 Flash (Together)", "input": 0.15, "output": 0.47,
     "aliases": ["qwen 3.8 flash", "qwen3.8 flash"], "source": "https://www.together.ai/pricing", "note": "Together AI serverless standard rate."},
    {"provider": "Together AI", "model_id": "glm-5.3", "name": "GLM 5.3 (Together)", "input": 1.26, "output": 3.96,
     "aliases": ["glm 5.3", "glm-5.3"], "source": "https://www.together.ai/pricing", "note": "Together AI serverless standard rate."},
]


def normalize_model_name(value: str) -> str:
    return "".join(char.lower() for char in value if char.isalnum())


def find_model(provider: str, model_name: str) -> dict[str, Any] | None:
    target = normalize_model_name(model_name)
    for item in PRICING_CATALOG:
        if item["provider"] != provider:
            continue
        names = [item["model_id"], item["name"], *item.get("aliases", [])]
        if target in {normalize_model_name(name) for name in names}:
            return item
    return None


def calculate_cost(requests_per_month: float, input_tokens: float, output_tokens: float,
                   input_price: float, output_price: float) -> dict[str, float]:
    monthly_input_tokens = requests_per_month * input_tokens
    monthly_output_tokens = requests_per_month * output_tokens
    input_cost = (monthly_input_tokens / 1_000_000) * input_price
    output_cost = (monthly_output_tokens / 1_000_000) * output_price
    return {
        "monthly_input_tokens": monthly_input_tokens,
        "monthly_output_tokens": monthly_output_tokens,
        "input_cost": input_cost,
        "output_cost": output_cost,
        "total_cost": input_cost + output_cost,
    }


def parse_non_negative_number(value: Any, field_name: str, allow_zero: bool = True) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be a valid number.")
    if not isfinite(number):
        raise ValueError(f"{field_name} must be a finite number.")
    if number < 0 or (not allow_zero and number == 0):
        qualifier = "greater than zero" if not allow_zero else "zero or greater"
        raise ValueError(f"{field_name} must be {qualifier}.")
    return number


@app.get("/")
def home():
    return jsonify({
        "name": "SmartSpend AI API",
        "status": "running",
        "message": "Welcome to SmartSpend AI backend."
    })


@app.get("/api/health")
def health():
    return jsonify({"success": True, "message": "SmartSpend AI API is working!"})


@app.get("/api/pricing")
def pricing():
    return jsonify({
        "success": True,
        "currency": "USD",
        "unit": "per 1 million tokens",
        "catalog_date": CATALOG_CHECKED_DATE,
        "models": [
            {key: value for key, value in item.items() if key != "aliases"}
            for item in PRICING_CATALOG
        ],
    })


@app.post("/api/analyze")
def analyze():
    payload = request.get_json(silent=True) or {}
    workloads = payload.get("workloads")
    if not isinstance(workloads, list) or not workloads:
        return jsonify({"success": False, "error": "Add at least one workload before analyzing costs."}), 400
    if len(workloads) > 30:
        return jsonify({"success": False, "error": "A maximum of 30 workload lines can be analyzed at once."}), 400

    analyzed_workloads: list[dict[str, Any]] = []
    total_current = 0.0
    total_lowest_scenario = 0.0
    used_sources: dict[str, dict[str, str]] = {}

    for index, workload in enumerate(workloads, start=1):
        if not isinstance(workload, dict):
            return jsonify({"success": False, "error": f"Workload {index} must be an object."}), 400

        provider = str(workload.get("provider", "")).strip()
        model_name = str(workload.get("model", "")).strip()
        if not provider or not model_name:
            return jsonify({"success": False, "error": f"Workload {index}: provider and model are required."}), 400

        current_model = find_model(provider, model_name)
        if current_model is None:
            valid_names = [item["name"] for item in PRICING_CATALOG if item["provider"] == provider]
            return jsonify({
                "success": False,
                "error": f"Workload {index}: '{model_name}' is not in the verified pricing catalogue for {provider}.",
                "hint": "Choose a model from the supported list or update the catalogue with its official price.",
                "supported_models": valid_names,
            }), 422

        try:
            monthly_requests = parse_non_negative_number(workload.get("requestsPerMonth"), f"Workload {index} monthly requests", allow_zero=False)
            avg_input_tokens = parse_non_negative_number(workload.get("inputTokens"), f"Workload {index} average input tokens")
            avg_output_tokens = parse_non_negative_number(workload.get("outputTokens"), f"Workload {index} average output tokens")
            if avg_input_tokens == 0 and avg_output_tokens == 0:
                raise ValueError(f"Workload {index}: input and output tokens cannot both be zero.")
            repeated_prefix = parse_non_negative_number(workload.get("repeatedPrefixPercent", 0), f"Workload {index} repeated input prefix")
            batchable = parse_non_negative_number(workload.get("batchablePercent", 0), f"Workload {index} batchable requests")
            if repeated_prefix > 100 or batchable > 100:
                raise ValueError(f"Workload {index}: percentages must be between 0 and 100.")
        except ValueError as error:
            return jsonify({"success": False, "error": str(error)}), 400

        current_cost = calculate_cost(
            monthly_requests, avg_input_tokens, avg_output_tokens,
            current_model["input"], current_model["output"]
        )
        total_current += current_cost["total_cost"]
        used_sources[current_model["source"]] = {
            "provider": current_model["provider"], "url": current_model["source"]
        }

        candidates: list[dict[str, Any]] = []
        for candidate in PRICING_CATALOG:
            if candidate["provider"] == current_model["provider"] and candidate["model_id"] == current_model["model_id"]:
                continue
            candidate_cost = calculate_cost(
                monthly_requests, avg_input_tokens, avg_output_tokens,
                candidate["input"], candidate["output"]
            )
            candidates.append({
                "provider": candidate["provider"],
                "model_id": candidate["model_id"],
                "name": candidate["name"],
                "input_price_per_million": candidate["input"],
                "output_price_per_million": candidate["output"],
                "monthly_cost": candidate_cost["total_cost"],
                "monthly_input_cost": candidate_cost["input_cost"],
                "monthly_output_cost": candidate_cost["output_cost"],
                "difference_vs_current": current_cost["total_cost"] - candidate_cost["total_cost"],
                "source": candidate["source"],
                "pricing_note": candidate["note"],
            })
            used_sources[candidate["source"]] = {
                "provider": candidate["provider"], "url": candidate["source"]
            }

        candidates.sort(key=lambda item: item["monthly_cost"])
        cheapest = candidates[0] if candidates else None
        # The lowest-price scenario can keep the current model; switching is never assumed.
        lowest_cost = min(current_cost["total_cost"], cheapest["monthly_cost"]) if cheapest else current_cost["total_cost"]
        total_lowest_scenario += lowest_cost

        analyzed_workloads.append({
            "id": workload.get("id", f"workload-{index}"),
            "provider": provider,
            "current_model": current_model["name"],
            "task_type": workload.get("taskType", ""),
            "quality_requirement": workload.get("qualityRequirement", ""),
            "monthly_requests": monthly_requests,
            "average_input_tokens": avg_input_tokens,
            "average_output_tokens": avg_output_tokens,
            "monthly_input_tokens": current_cost["monthly_input_tokens"],
            "monthly_output_tokens": current_cost["monthly_output_tokens"],
            "current_input_price_per_million": current_model["input"],
            "current_output_price_per_million": current_model["output"],
            "current_monthly_input_cost": current_cost["input_cost"],
            "current_monthly_output_cost": current_cost["output_cost"],
            "current_monthly_cost": current_cost["total_cost"],
            "cheapest_alternative": cheapest,
            "alternatives": candidates[:6],
            "lowest_price_monthly_cost": lowest_cost,
            "potential_monthly_savings": current_cost["total_cost"] - lowest_cost,
            "repeated_prefix_percent_not_applied": repeated_prefix,
            "batchable_percent_not_applied": batchable,
        })

    net_monthly_difference = total_current - total_lowest_scenario

    analysis_result = {
        "success": True,
        "currency": "USD",
        "catalog_date": CATALOG_CHECKED_DATE,
        "workload_count": len(analyzed_workloads),
        "current_monthly_cost": total_current,
        "lowest_price_scenario_monthly_cost": total_lowest_scenario,
        "net_monthly_savings": net_monthly_difference,
        "net_annual_savings": net_monthly_difference * 12,
        "workloads": analyzed_workloads,
        "pricing_sources": list(used_sources.values()),
        "assumptions": [
            "Estimates use standard USD text-token rates per 1 million tokens from the listed provider pricing pages.",
            "The lowest-price scenario picks the cheapest listed model for each workload based on token cost only; it is not a quality or capability recommendation.",
            "Model quality, latency, context limits, availability, taxes, currency conversion, and provider-specific fees are not included.",
            "Repeated input prefix and batchable request percentages are recorded but not applied in this feature.",
            "Caching, batch discounts, long-context rates, image/audio tokens, and tool/grounding charges are excluded unless explicitly stated in a model note."
        ]
    }

    # Save successful analysis in SQLite database.
    history_id = save_analysis(analysis_result)

    analysis_result["history_id"] = history_id

    return jsonify(analysis_result)

# ==========================================
# FEATURE 3 - SMART MODEL RECOMMENDATIONS
# ==========================================

TASK_CHECKLISTS = {
    "Chat": [
        "Check answer correctness using real user prompts.",
        "Review factual errors and unsupported claims.",
        "Compare response speed and consistency.",
        "Check safety behaviour and instruction following."
    ],
    "Classification / extraction": [
        "Measure accuracy, precision, recall and F1 score.",
        "Check JSON and required-field validity.",
        "Test missing, ambiguous and malformed inputs.",
        "Measure false positives and false negatives."
    ],
    "Summarisation": [
        "Check whether important facts are preserved.",
        "Check factual consistency with the source.",
        "Test summary length and formatting.",
        "Test long and complex documents."
    ],
    "Code generation": [
        "Run the same unit tests on every candidate.",
        "Check compilation and runtime behaviour.",
        "Review generated code for security issues.",
        "Test edge cases and maintainability."
    ],
    "RAG / Q&A": [
        "Check whether answers are supported by retrieved context.",
        "Verify source and citation accuracy.",
        "Test unsupported questions and abstention.",
        "Measure grounded answer accuracy."
    ],
    "Agentic / multi-step": [
        "Measure end-to-end task completion rate.",
        "Check tool selection and tool arguments.",
        "Test recovery from tool errors.",
        "Compare total latency and cost per completed task."
    ]
}


def get_quality_strategy(quality):
    if quality == "Must stay frontier":
        return {
            "title": "Frontier quality required",
            "message": (
                "The catalogue does not contain verified quality benchmarks. "
                "Do not switch from your current model unless an alternative "
                "passes your existing quality tests."
            ),
            "selection_rule": (
                "Keep the current model unless the alternative passes "
                "the same acceptance tests."
            )
        }

    if quality == "Cheapest that works":
        return {
            "title": "Cost-first recommendation",
            "message": (
                "Candidates are sorted by estimated token cost. "
                "Test the cheapest candidate first and move to the next "
                "candidate if it fails your quality requirements."
            ),
            "selection_rule": (
                "Choose the lowest-cost candidate that passes your tests."
            )
        }

    return {
        "title": "Balanced cost and quality evaluation",
        "message": (
            "Compare the lower-priced candidates against your current model "
            "using representative workload examples."
        ),
        "selection_rule": (
            "Switch only when quality, reliability and speed meet "
            "your minimum requirements."
        )
    }


@app.post("/api/recommendations")
def recommendations():
    payload = request.get_json(silent=True) or {}
    workloads = payload.get("workloads")

    if not isinstance(workloads, list) or not workloads:
        return jsonify({
            "success": False,
            "error": "Add at least one workload."
        }), 400

    if len(workloads) > 30:
        return jsonify({
            "success": False,
            "error": "Maximum 30 workloads are allowed."
        }), 400

    recommendation_rows = []

    for index, workload in enumerate(workloads, start=1):

        if not isinstance(workload, dict):
            return jsonify({
                "success": False,
                "error": f"Workload {index} must be an object."
            }), 400

        provider = str(workload.get("provider", "")).strip()
        model_name = str(workload.get("model", "")).strip()

        current_model = find_model(provider, model_name)

        if current_model is None:
            supported = [
                item["name"]
                for item in PRICING_CATALOG
                if item["provider"] == provider
            ]

            return jsonify({
                "success": False,
                "error": (
                    f"Workload {index}: model '{model_name}' "
                    f"is not listed for {provider}."
                ),
                "supported_models": supported
            }), 422

        try:
            requests_count = parse_non_negative_number(
                workload.get("requestsPerMonth"),
                f"Workload {index} monthly requests",
                allow_zero=False
            )

            input_tokens = parse_non_negative_number(
                workload.get("inputTokens"),
                f"Workload {index} input tokens"
            )

            output_tokens = parse_non_negative_number(
                workload.get("outputTokens"),
                f"Workload {index} output tokens"
            )

            if input_tokens == 0 and output_tokens == 0:
                raise ValueError(
                    f"Workload {index}: input and output tokens cannot both be zero."
                )

        except ValueError as error:
            return jsonify({
                "success": False,
                "error": str(error)
            }), 400

        task_type = str(
            workload.get("taskType", "Chat")
        ).strip() or "Chat"

        quality = str(
            workload.get("qualityRequirement", "Good enough is fine")
        ).strip()

        current_cost = calculate_cost(
            requests_count,
            input_tokens,
            output_tokens,
            current_model["input"],
            current_model["output"]
        )

        current_monthly_cost = current_cost["total_cost"]

        candidates = []

        for model in PRICING_CATALOG:

            # Do not recommend the current model itself.
            if (
                model["provider"] == current_model["provider"]
                and model["model_id"] == current_model["model_id"]
            ):
                continue

            estimated = calculate_cost(
                requests_count,
                input_tokens,
                output_tokens,
                model["input"],
                model["output"]
            )

            candidate_cost = estimated["total_cost"]
            savings = current_monthly_cost - candidate_cost

            savings_percent = (
                (savings / current_monthly_cost) * 100
                if current_monthly_cost > 0 else 0
            )

            candidates.append({
                "provider": model["provider"],
                "model_id": model["model_id"],
                "name": model["name"],
                "input_price_per_million": model["input"],
                "output_price_per_million": model["output"],
                "monthly_cost": candidate_cost,
                "monthly_input_cost": estimated["input_cost"],
                "monthly_output_cost": estimated["output_cost"],
                "monthly_savings_vs_current": savings,
                "savings_percent_vs_current": savings_percent,
                "source": model["source"],
                "pricing_note": model["note"],
                "same_provider": (
                    model["provider"] == current_model["provider"]
                )
            })

        candidates.sort(key=lambda item: item["monthly_cost"])

        first_candidate = candidates[0] if candidates else None

        recommendation_rows.append({
            "id": workload.get("id", f"workload-{index}"),
            "workload_number": index,
            "task_type": task_type,
            "quality_requirement": quality,
            "current_provider": current_model["provider"],
            "current_model": current_model["name"],
            "current_monthly_cost": current_monthly_cost,
            "monthly_requests": requests_count,
            "first_candidate_to_test": first_candidate,
            "candidates": candidates[:6],
            "quality_strategy": get_quality_strategy(quality),
            "evaluation_checklist": TASK_CHECKLISTS.get(
                task_type,
                [
                    "Create representative test examples.",
                    "Compare correctness, speed and reliability.",
                    "Check output format and failure handling."
                ]
            )
        })

    return jsonify({
        "success": True,
        "currency": "USD",
        "catalog_date": CATALOG_CHECKED_DATE,
        "recommendation_method": (
            "Rules-based price ranking and task-specific testing guidance."
        ),
        "quality_scores_available": False,
        "important_notice": (
            "Candidates are ranked by estimated token cost only. "
            "Verified quality scores and performance benchmarks are not available. "
            "The first candidate is the first model to test, not a guaranteed replacement."
        ),
        "workloads": recommendation_rows
    })


# ==========================================
# FEATURE 4 - AI OPTIMIZATION ENGINE
# ==========================================

@app.post("/api/optimize")
def optimize():
    payload = request.get_json(silent=True) or {}
    workloads = payload.get("workloads", [])
    assumptions = payload.get("assumptions", {})

    if not isinstance(workloads, list) or not workloads:
        return jsonify({
            "success": False,
            "error": "Add at least one workload before optimization."
        }), 400

    if len(workloads) > 30:
        return jsonify({
            "success": False,
            "error": "A maximum of 30 workloads is allowed."
        }), 400

    if not isinstance(assumptions, dict):
        return jsonify({
            "success": False,
            "error": "Optimization assumptions must be an object."
        }), 400

    try:
        cache_discount_percent = parse_non_negative_number(
            assumptions.get("cache_discount_percent", 0),
            "Cache discount percentage"
        )

        batch_discount_percent = parse_non_negative_number(
            assumptions.get("batch_discount_percent", 0),
            "Batch discount percentage"
        )

        routing_eligible_percent = parse_non_negative_number(
            assumptions.get("routing_eligible_percent", 0),
            "Routing eligible percentage"
        )

        if any(value > 100 for value in [
            cache_discount_percent,
            batch_discount_percent,
            routing_eligible_percent
        ]):
            raise ValueError("Optimization percentages must be between 0 and 100.")

    except ValueError as error:
        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    results = []

    total_current = 0.0
    total_cache_savings = 0.0
    total_batch_savings = 0.0
    total_routing_savings = 0.0
    total_optimized = 0.0

    for index, workload in enumerate(workloads, start=1):
        if not isinstance(workload, dict):
            return jsonify({
                "success": False,
                "error": f"Workload {index} must be an object."
            }), 400

        provider = str(workload.get("provider", "")).strip()
        model_name = str(workload.get("model", "")).strip()

        current_model = find_model(provider, model_name)

        if current_model is None:
            supported = [
                item["name"]
                for item in PRICING_CATALOG
                if item["provider"] == provider
            ]

            return jsonify({
                "success": False,
                "error": (
                    f"Workload {index}: model '{model_name}' "
                    f"is not listed for {provider}."
                ),
                "supported_models": supported
            }), 422

        try:
            monthly_requests = parse_non_negative_number(
                workload.get("requestsPerMonth"),
                f"Workload {index} monthly requests",
                allow_zero=False
            )

            input_tokens = parse_non_negative_number(
                workload.get("inputTokens"),
                f"Workload {index} input tokens"
            )

            output_tokens = parse_non_negative_number(
                workload.get("outputTokens"),
                f"Workload {index} output tokens"
            )

            repeated_prefix_percent = parse_non_negative_number(
                workload.get("repeatedPrefixPercent", 0),
                f"Workload {index} repeated prefix percentage"
            )

            batchable_percent = parse_non_negative_number(
                workload.get("batchablePercent", 0),
                f"Workload {index} batchable percentage"
            )

            if input_tokens == 0 and output_tokens == 0:
                raise ValueError(
                    f"Workload {index}: input and output tokens cannot both be zero."
                )

            if repeated_prefix_percent > 100 or batchable_percent > 100:
                raise ValueError(
                    f"Workload {index}: workload percentages must be between 0 and 100."
                )

        except ValueError as error:
            return jsonify({
                "success": False,
                "error": str(error)
            }), 400

        # 1. Calculate existing monthly cost.
        current = calculate_cost(
            monthly_requests,
            input_tokens,
            output_tokens,
            current_model["input"],
            current_model["output"]
        )

        base_cost = current["total_cost"]
        total_current += base_cost

        # 2. Prompt caching estimate.
        # Uses only the repeated input-token share.
        cache_eligible_input_cost = (
            current["input_cost"] *
            repeated_prefix_percent / 100
        )

        cache_savings = (
            cache_eligible_input_cost *
            cache_discount_percent / 100
        )

        after_cache = max(0.0, base_cost - cache_savings)

        # 3. Batch processing estimate.
        # Applied to the remaining cost after caching to avoid
        # counting the same estimated spend twice.
        batch_eligible_cost = (
            after_cache *
            batchable_percent / 100
        )

        batch_savings = (
            batch_eligible_cost *
            batch_discount_percent / 100
        )

        after_batch = max(0.0, after_cache - batch_savings)

        # 4. Find the lowest-price alternative in the catalogue.
        candidates = []

        for candidate_model in PRICING_CATALOG:
            if (
                candidate_model["provider"] == current_model["provider"]
                and candidate_model["model_id"] == current_model["model_id"]
            ):
                continue

            candidate_cost = calculate_cost(
                monthly_requests,
                input_tokens,
                output_tokens,
                candidate_model["input"],
                candidate_model["output"]
            )

            candidates.append({
                "provider": candidate_model["provider"],
                "model_id": candidate_model["model_id"],
                "name": candidate_model["name"],
                "monthly_cost": candidate_cost["total_cost"],
                "source": candidate_model["source"]
            })

        cheaper_candidates = [
            candidate
            for candidate in candidates
            if candidate["monthly_cost"] < base_cost
        ]

        cheaper_candidates.sort(key=lambda item: item["monthly_cost"])

        routing_candidate = (
            cheaper_candidates[0]
            if cheaper_candidates
            else None
        )

        # 5. Routing estimate.
        # Only the user-selected eligible request share is considered.
        routing_savings = 0.0

        if routing_candidate is not None and base_cost > 0:
            eligible_routing_cost = (
                after_batch *
                routing_eligible_percent / 100
            )

            candidate_saving_ratio = (
                (base_cost - routing_candidate["monthly_cost"])
                / base_cost
            )

            routing_savings = (
                eligible_routing_cost *
                candidate_saving_ratio
            )

        optimized_cost = max(
            0.0,
            after_batch - routing_savings
        )

        workload_savings = base_cost - optimized_cost

        total_cache_savings += cache_savings
        total_batch_savings += batch_savings
        total_routing_savings += routing_savings
        total_optimized += optimized_cost

        results.append({
            "id": workload.get("id", f"workload-{index}"),
            "workload_number": index,
            "provider": provider,
            "current_model": current_model["name"],
            "task_type": workload.get("taskType", ""),
            "current_monthly_cost": base_cost,
            "repeated_prefix_percent": repeated_prefix_percent,
            "batchable_percent": batchable_percent,
            "cache_eligible_input_cost": cache_eligible_input_cost,
            "cache_savings": cache_savings,
            "batch_eligible_cost": batch_eligible_cost,
            "batch_savings": batch_savings,
            "routing_eligible_percent": routing_eligible_percent,
            "routing_savings": routing_savings,
            "routing_candidate": routing_candidate,
            "optimized_monthly_cost": optimized_cost,
            "total_potential_monthly_savings": workload_savings
        })

    total_savings = total_current - total_optimized

    return jsonify({
        "success": True,
        "currency": "USD",
        "catalog_date": CATALOG_CHECKED_DATE,
        "workload_count": len(results),

        "current_monthly_cost": total_current,
        "optimized_monthly_cost": total_optimized,
        "total_monthly_savings": total_savings,
        "potential_annual_savings": total_savings * 12,

        "cache_savings": total_cache_savings,
        "batch_savings": total_batch_savings,
        "routing_savings": total_routing_savings,

        "assumptions": {
            "cache_discount_percent": cache_discount_percent,
            "batch_discount_percent": batch_discount_percent,
            "routing_eligible_percent": routing_eligible_percent
        },

        "workloads": results,

        "important_notice": (
            "These are scenario estimates, not guaranteed savings. "
            "Cache and batch discount percentages are user-supplied assumptions, "
            "not verified provider discounts. Routing uses the lowest-price "
            "catalogue candidate and does not verify model quality or compatibility."
        )
    })


# ==========================================
# FEATURE 5 - SMART WORKLOAD INTAKE
# Rule-based catalogue-aware text extraction
# ==========================================

@app.post("/api/intake/parse")
def parse_workload_intake():
    import re

    payload = request.get_json(silent=True) or {}
    description = str(payload.get("description", "")).strip()

    if not description:
        return jsonify({
            "success": False,
            "error": "Please describe your AI workload first."
        }), 400

    if len(description) > 2000:
        return jsonify({
            "success": False,
            "error": "Description must be 2000 characters or fewer."
        }), 400

    normalized_text = normalize_model_name(description)

    # Find the longest exact model name or catalogue alias.
    matches = []

    for entry in PRICING_CATALOG:
        names = [
            entry["name"],
            entry["model_id"],
            *entry.get("aliases", [])
        ]

        for name in names:
            normalized_name = normalize_model_name(name)

            if normalized_name and normalized_name in normalized_text:
                matches.append((len(normalized_name), entry))
    
    matches.sort(key=lambda item: item[0], reverse=True)

    selected_model = matches[0][1] if matches else None

    # Detect provider explicitly when the model name is not recognized.
    provider = selected_model["provider"] if selected_model else ""

    if not provider:
        provider_patterns = {
            "OpenAI": r"\b(openai|gpt)\b",
            "Anthropic": r"\b(anthropic|claude)\b",
            "Google Gemini": r"\b(google|gemini)\b",
            "Mistral": r"\b(mistral|ministral)\b",
            "DeepSeek": r"\bdeepseek\b",
            "Groq": r"\bgroq\b",
            "Together AI": r"\b(together\s*ai|together)\b"
        }

        for name, pattern in provider_patterns.items():
            if re.search(pattern, description, re.IGNORECASE):
                provider = name
                break

    model = selected_model["name"] if selected_model else ""

    # Extract numbers such as 100000, 100,000, 100k or 1.2m.
    def extract_quantity(patterns):
        for pattern in patterns:
            match = re.search(pattern, description, re.IGNORECASE)

            if match:
                try:
                    value = float(match.group(1).replace(",", ""))
                    suffix = (
                        match.group(2).lower()
                        if match.lastindex and match.lastindex >= 2 and match.group(2)
                        else ""
                    )

                    if suffix == "k":
                        value *= 1000
                    elif suffix == "m":
                        value *= 1_000_000

                    return str(int(value)) if value.is_integer() else str(value)

                except (ValueError, TypeError):
                    continue

        return ""

    quantity = r"(\d[\d,]*(?:\.\d+)?)\s*([km])?"

    requests_per_month = extract_quantity([
        rf"{quantity}\s*(?:monthly\s+)?(?:[a-z]+\s+){{0,2}}requests?\s*(?:per\s+month|/\s*month)?",
        rf"(?:monthly\s+requests|requests?\s*(?:per\s+month|/\s*month))\s*(?:are|is|of|:|=)?\s*{quantity}"
    ])

    input_tokens = extract_quantity([
        rf"{quantity}\s*input\s+tokens?(?:\s+per\s+request)?",
        rf"(?:average\s+)?input\s+tokens?(?:\s+per\s+request)?\s*(?:are|is|of|:|=)?\s*{quantity}"
    ])

    output_tokens = extract_quantity([
        rf"{quantity}\s*output\s+tokens?(?:\s+per\s+request)?",
        rf"(?:average\s+)?output\s+tokens?(?:\s+per\s+request)?\s*(?:are|is|of|:|=)?\s*{quantity}"
    ])

    # Detect task type.
    task_type = "Chat"

    task_patterns = [
        (r"\b(classification|classify|extraction|extract)\b", "Classification / extraction"),
        (r"\b(summarisation|summarization|summarise|summarize)\b", "Summarisation"),
        (r"\b(code generation|coding|generate code|programming)\b", "Code generation"),
        (r"\b(rag|retrieval augmented|question answering|q&a)\b", "RAG / Q&A"),
        (r"\b(agentic|multi.step|agents)\b", "Agentic / multi-step"),
        (r"\b(chat|chatbot|customer support|conversation)\b", "Chat")
    ]

    for pattern, detected_task in task_patterns:
        if re.search(pattern, description, re.IGNORECASE):
            task_type = detected_task
            break

    # Detect quality requirement.
    quality = "Good enough is fine"

    if re.search(r"\b(frontier|highest quality|best quality|maximum quality)\b",
                 description, re.IGNORECASE):
        quality = "Must stay frontier"
    elif re.search(r"\b(cheapest|lowest cost|budget model|minimum cost)\b",
                   description, re.IGNORECASE):
        quality = "Cheapest that works"

    # Optional percentage fields.
    repeated_prefix = extract_quantity([
        r"(?:repeated input prefix|repeated prefix|shared input)\s*(?:is|of|:|=)?\s*(\d{1,3})\s*%"
    ]) or "0"

    batchable = extract_quantity([
        r"(?:batchable|batch eligible|requests that can wait)\s*(?:is|of|:|=)?\s*(\d{1,3})\s*%"
    ]) or "0"

    workload = {
        "provider": provider,
        "model": model,
        "requestsPerMonth": requests_per_month,
        "inputTokens": input_tokens,
        "outputTokens": output_tokens,
        "taskType": task_type,
        "qualityRequirement": quality,
        "repeatedPrefixPercent": repeated_prefix,
        "batchablePercent": batchable
    }

    field_labels = {
        "provider": "AI provider",
        "model": "Catalogue model",
        "requestsPerMonth": "Monthly requests",
        "inputTokens": "Average input tokens",
        "outputTokens": "Average output tokens"
    }

    missing_fields = [
        label
        for key, label in field_labels.items()
        if not workload[key]
    ]

    warnings = []

    if not selected_model:
        warnings.append(
            "No exact model match was found in the local pricing catalogue. "
            "Select a supported provider and model manually."
        )

    if missing_fields:
        warnings.append(
            "Some details were not detected. Complete them in the review form."
        )

    return jsonify({
        "success": True,
        "parser": "rule-based-catalogue-extraction",
        "catalog_date": CATALOG_CHECKED_DATE,
        "workload": workload,
        "missing_fields": missing_fields,
        "warnings": warnings
    })


# ==========================================
# FEATURE 7 - HISTORY API
# ==========================================

@app.get("/api/history")
def get_history():
    """Get the latest 100 saved analyses."""

    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row

        rows = conn.execute("""
            SELECT
                id,
                created_at,
                catalog_date,
                workload_count,
                current_monthly_cost,
                optimized_monthly_cost,
                monthly_savings,
                annual_savings
            FROM analysis_history
            ORDER BY id DESC
            LIMIT 100
        """).fetchall()

    return jsonify({
        "success": True,
        "history": [dict(row) for row in rows]
    })


@app.get("/api/history/<int:analysis_id>")
def get_history_details(analysis_id):
    """Get the complete details of one saved analysis."""

    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row

        row = conn.execute("""
            SELECT id, created_at, result_json
            FROM analysis_history
            WHERE id = ?
        """, (analysis_id,)).fetchone()

    if row is None:
        return jsonify({
            "success": False,
            "error": "Analysis history record not found."
        }), 404

    return jsonify({
        "success": True,
        "history_id": row["id"],
        "created_at": row["created_at"],
        "analysis": json.loads(row["result_json"])
    })


@app.delete("/api/history/<int:analysis_id>")
def delete_history(analysis_id):
    """Delete one saved analysis."""

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.execute("""
            DELETE FROM analysis_history
            WHERE id = ?
        """, (analysis_id,))

        deleted = cursor.rowcount

    if deleted == 0:
        return jsonify({
            "success": False,
            "error": "Analysis history record not found."
        }), 404

    return jsonify({
        "success": True,
        "message": "Analysis history deleted successfully."
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
