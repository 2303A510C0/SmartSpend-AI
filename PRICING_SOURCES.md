# SmartSpend AI — Pricing Sources and Methodology

## 1. Purpose

This document identifies the official pricing references used to review and maintain the AI provider pricing catalogue in SmartSpend AI.

The application uses a configured pricing catalogue to estimate monthly API costs based on input and output token usage.

## 2. Official Provider Pricing References

The following official provider pages are reference sources for pricing research.

| Provider | Official Pricing Reference |
|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral AI | https://docs.mistral.ai/inference/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ |
| Groq | https://console.groq.com/docs/models |
| Together AI | https://www.together.ai/pricing |

These sources are intended for reference and future verification. Their inclusion does not establish that every rate in the application's current catalogue has been independently checked against the corresponding page.

## 3. Pricing Catalogue

The backend contains a configured pricing catalogue with model-specific input and output rates.

The catalogue is used to calculate estimated API costs.

The backend also contains the following catalogue date constant:

`CATALOG_CHECKED_DATE = "2026-12-19"`

This is the date recorded in the application code. It should not be interpreted as proof that every individual model price was independently verified on that date.

## 4. Pricing Units

The application's text-token pricing methodology uses:

- Input price per one million input tokens.
- Output price per one million output tokens.
- USD as the reference currency.

A simplified monthly cost calculation is:

```text
Input Cost =
(Monthly Requests × Input Tokens per Request
÷ 1,000,000) × Input Price

Output Cost =
(Monthly Requests × Output Tokens per Request
÷ 1,000,000) × Output Price

Current Monthly Cost =
Input Cost + Output Cost
```

This calculation is a simplified text-token estimate. Provider-specific billing details may require additional adjustments.

## 5. Pricing Considerations

Published API prices may differ depending on:

- Model version and model availability.
- Input and output token categories.
- Context-window size.
- Cached input usage.
- Batch processing.
- Regional inference endpoints.
- Service tiers and request priority.
- Additional tools, search, audio, image or other modalities.

The application does not currently claim to model every provider-specific billing condition.

## 6. Optimization Assumptions

Some optimization calculations use user-entered assumptions:

### Prompt Caching

The user provides an estimated repeated input prefix percentage.

This estimate is not an automatic measurement of cache hits.

### Batch Processing

The user provides the percentage of requests that can wait for delayed processing.

Any discount applied by the optimization scenario is an assumption and is not a guaranteed provider discount.

### Model Routing

Model routing compares configured catalogue prices.

It does not independently guarantee that a cheaper model will meet the same quality, latency, safety or compatibility requirements.

## 7. Source Verification Status

| Item | Status |
|---|---|
| Official provider reference pages | Identified |
| Configured backend catalogue | Implemented |
| Catalogue date constant | Present in backend |
| Independent verification of every catalogue rate | Not established |
| Automatic live price synchronization | Not implemented |
| Actual provider billing validation | Not implemented |

Before using SmartSpend AI for purchasing or production budgeting, verify the relevant model and endpoint prices directly from the provider.

## 8. Limitations

- Pricing data is not automatically synchronized.
- Prices may change without an application update.
- Promotional discounts may not apply to every account.
- Actual billed amounts may differ from estimates.
- Third-party hosting providers may charge different rates for the same underlying model.

## 9. Future Improvements

- Implement scheduled pricing verification.
- Add source and verification dates for individual models.
- Store versioned pricing catalogue snapshots.
- Add automated catalogue comparison.
- Support additional billing dimensions and provider-specific discounts.

## 10. Conclusion

SmartSpend AI uses a configured pricing catalogue and transparent estimation methodology to help users explore potential AI API savings.

Official provider pricing pages are the preferred references for reviewing and updating catalogue values. Results should be treated as estimates rather than actual billing statements.