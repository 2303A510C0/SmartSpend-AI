# SmartSpend AI — Model Tiers

## 1. Overview

SmartSpend AI organizes the models in its configured pricing catalogue into three indicative price tiers:

- Economy
- Standard
- Premium

These tiers describe relative catalogue pricing only. They are not verified rankings of intelligence, accuracy, reasoning, speed, or model quality.

## 2. Tier Classification Method

For a simple comparison, the application documentation uses an indicative blended rate:

```text
Blended Reference Rate =
(Input Price + Output Price) / 2
```

Prices are expressed in USD per one million tokens.

| Tier | Indicative blended rate |
|---|---|
| Economy | Below $2.00 |
| Standard | $2.00 to below $10.00 |
| Premium | $10.00 or above |

This classification assumes an equal input/output token mix for comparison. Actual cost calculations use separate input and output rates.

## 3. Premium Tier

These catalogue entries have an indicative blended reference rate of $10 or above.

| Provider | Model | Input Price | Output Price |
|---|---|---:|---:|
| OpenAI | GPT-6.3 Astra | $8.00 | $40.00 |
| Anthropic | Claude Opus 5.5 | $4.00 | $20.00 |
| Google Gemini | Gemini 4 Carbon | $4.00 | $20.00 |

## 4. Standard Tier

These catalogue entries have an indicative blended reference rate from $2 to below $10.

| Provider | Model | Input Price | Output Price |
|---|---|---:|---:|
| OpenAI | GPT-6.2 Sol | $2.00 | $10.00 |
| OpenAI | GPT-6.1 Terra | $1.00 | $5.00 |
| OpenAI | GPT-4.1 (deprecated) | $1.50 | $6.00 |
| Anthropic | Claude Sonnet 5.5 | $2.00 | $10.00 |
| Google Gemini | Gemini 4 Neon | $3.00 | $15.00 |
| Google Gemini | Gemini 4 Hydrogen | $1.50 | $7.50 |
| DeepSeek | DeepSeek V4 Pro | $1.32 | $3.96 |
| Together AI | GLM 5.3 (Together) | $1.26 | $3.96 |

## 5. Economy Tier

These catalogue entries have an indicative blended reference rate below $2.

| Provider | Model | Input Price | Output Price |
|---|---|---:|---:|
| OpenAI | GPT-6 Luna | $0.10 | $0.50 |
| OpenAI | GPT-4.1 mini (deprecated) | $0.40 | $1.60 |
| OpenAI | GPT-4.1 nano (deprecated) | $0.10 | $0.40 |
| Anthropic | Claude Haiku 5.5 | $0.10 | $0.50 |
| Mistral | Mistral Large 4 | $0.70 | $2.10 |
| Mistral | Mistral Small 4 | $0.15 | $0.60 |
| Mistral | Ministral 3 3B | $0.10 | $0.10 |
| DeepSeek | DeepSeek V4.1 Flash | $0.30 | $1.20 |
| Groq | GPT OSS 120B (Groq hosted) | $0.33 | $0.71 |
| Together AI | DeepSeek V4.1 Flash 1214 (Together) | $0.24 | $0.96 |
| Together AI | Qwen 3.8 Flash (Together) | $0.15 | $0.47 |

## 6. Important Provider and Model Notes

- GPT-4.1, GPT-4.1 mini, and GPT-4.1 nano are marked deprecated in the configured catalogue. Their availability should be checked before use.
- Groq's GPT OSS 120B entry represents Groq-hosted inference, not direct OpenAI API pricing.
- Together AI entries represent pricing through Together AI, not necessarily the direct API pricing of the underlying model provider.
- DeepSeek catalogue entries use the peak-time rates recorded in the backend.
- Provider-specific caching, batch, long-context, regional, and tool charges may differ from the standard rates.

## 7. How the Tiers Are Used

The tier framework provides a quick reference for comparing catalogue prices.

SmartSpend AI currently:

1. Calculates current workload costs using separate input and output prices.
2. Compares eligible catalogue entries using estimated token costs.
3. Displays lower-priced alternatives.
4. Shows potential savings based on catalogue rates.

The tier label itself does not determine recommendation eligibility or guarantee that a model can perform the same task.

## 8. Quality and Compatibility Considerations

A lower-priced model is not automatically a suitable replacement.

Before switching models, users should evaluate:

- Task accuracy.
- Reasoning requirements.
- Context-window requirements.
- Output quality.
- Latency.
- Tool and API compatibility.
- Safety and reliability requirements.

These characteristics are not independently benchmarked by the current pricing-tier classification.

## 9. Data Source and Verification Status

The model entries and reference rates in this document are reproduced from the configured `PRICING_CATALOG` in:

`backend/app.py`

The application records:

`CATALOG_CHECKED_DATE = "2026-12-19"`

This is the catalogue date stored in application code, not proof that all individual prices or model availability were independently verified on that date.

Official provider references are maintained in `PRICING_SOURCES.md`.

## 10. Future Improvements

- Add independently verified model capability benchmarks.
- Track pricing changes and historical versions.
- Add context-window and latency comparisons.
- Introduce task-specific model suitability scores.
- Automatically flag deprecated or unavailable models.
- Add configurable tier thresholds.

## 11. Conclusion

The three-tier framework makes configured catalogue prices easier to understand and compare.

SmartSpend AI treats price as one decision factor rather than a substitute for model quality, capability, or compatibility.