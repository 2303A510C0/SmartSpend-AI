# SmartSpend AI — Prompts and Decision Logic

## 1. Overview

SmartSpend AI accepts natural-language workload descriptions and converts them into structured workload data.

The current implementation uses deterministic, rule-based text extraction and catalogue matching. It does not send user descriptions to an external generative AI model.

This document describes the extraction rules, calculation logic, recommendation behaviour, and optimization assumptions used by the application.

## 2. Workload Intake

### Objective

Convert a user's description of an AI workload into structured fields.

### Input Example

An illustrative description:

```text
I use an OpenAI model for chat with 100k monthly requests,
1200 input tokens and 400 output tokens per request.
The repeated input prefix is 30%, and 20% of requests
can wait for batch processing.
```

### Expected Structured Fields

The parser attempts to identify:

- AI provider
- Catalogue model
- Monthly request volume
- Average input tokens
- Average output tokens
- Task type
- Quality requirement
- Repeated input prefix percentage
- Batchable request percentage

The extracted information is presented for user review before adding it to the workload list.

## 3. Catalogue-Aware Model Matching

The workload parser searches the configured pricing catalogue.

Its matching process:

1. Normalizes text by converting it to lowercase and removing non-alphanumeric characters.
2. Checks configured model names, model IDs, and aliases.
3. Prioritizes the longest matching model name.
4. Detects a provider from recognized keywords when no exact model match is found.
5. Returns a warning if no catalogue model is identified.

The user must select a supported model manually when automatic matching fails.

## 4. Numeric Extraction Rules

The parser supports quantities written as ordinary numbers and abbreviated values.

Examples:

| User Input | Extracted Value |
|---|---:|
| 100000 requests | 100000 |
| 100k requests | 100000 |
| 1.2m requests | 1200000 |
| 1200 input tokens | 1200 |
| 400 output tokens | 400 |

The current parser recognizes request volume, input-token count, and output-token count using regular-expression patterns.

## 5. Task Classification Rules

The parser recognizes these workload categories:

| Recognized Keywords | Task Type |
|---|---|
| classification, classify, extraction, extract | Classification / extraction |
| summarisation, summarize, summarise | Summarisation |
| code generation, coding, programming | Code generation |
| RAG, retrieval augmented, question answering | RAG / Q&A |
| agentic, multi-step, agents | Agentic / multi-step |
| chat, chatbot, customer support, conversation | Chat |

If no task pattern is found, the default task type is Chat.

The parser uses ordered keyword matching rather than semantic understanding.

## 6. Quality Requirement Rules

The parser recognizes three quality preferences.

| Keywords | Quality Requirement |
|---|---|
| frontier, highest quality, best quality | Must stay frontier |
| cheapest, lowest cost, budget model | Cheapest that works |
| No recognized preference | Good enough is fine |

These preferences control recommendation guidance. They do not represent independently measured model-quality scores.

## 7. Percentage Extraction

The parser attempts to identify:

- Repeated input prefix percentage.
- Batchable request percentage.

If no percentage is detected, the default is zero.

The extracted values are estimates supplied by the user and should be reviewed before analysis.

## 8. Workload Intake Review

After extraction, the application:

1. Displays the extracted workload as an editable draft.
2. Displays fields that could not be detected.
3. Shows warnings when the catalogue model is not recognized.
4. Allows the user to correct the extracted values.
5. Adds the reviewed workload to the main workload list.

The parser does not silently assume that missing request or token values are correct.

## 9. Cost Analysis Logic

SmartSpend AI uses a deterministic calculation based on configured input and output prices.

```text
Monthly Input Tokens =
Monthly Requests × Average Input Tokens

Monthly Output Tokens =
Monthly Requests × Average Output Tokens

Input Cost =
(Monthly Input Tokens / 1,000,000) × Input Price

Output Cost =
(Monthly Output Tokens / 1,000,000) × Output Price

Total Monthly Cost =
Input Cost + Output Cost
```

The analysis API compares configured catalogue candidates using estimated text-token costs.

The lowest-price scenario is not a verified quality or capability recommendation.

## 10. Model Recommendation Logic

The recommendation engine:

1. Identifies the current catalogue model.
2. Calculates its estimated monthly cost.
3. Calculates estimated costs for other configured models.
4. Excludes the current model itself.
5. Sorts alternatives by estimated monthly cost.
6. Returns up to six lowest-cost candidates.
7. Provides task-specific evaluation checklists.
8. Displays a quality strategy based on the user's selected requirement.

### Quality Strategies

**Must stay frontier**

Keep the current model unless an alternative passes the same quality acceptance tests.

**Good enough is fine**

Compare lower-priced alternatives using representative workload examples.

**Cheapest that works**

Test the lowest-cost alternative first and move to another candidate if it fails quality requirements.

The application does not currently calculate verified quality scores or performance benchmarks.

## 11. Task-Specific Evaluation Guidance

The recommendation engine provides evaluation checklists.

### Chat
- Check answer correctness.
- Review factual errors.
- Compare response speed and consistency.
- Test safety and instruction following.

### Classification / Extraction
- Measure accuracy, precision, recall and F1 score.
- Check JSON validity.
- Test missing and malformed inputs.
- Measure false positives and false negatives.

### Summarisation
- Check important fact preservation.
- Verify factual consistency.
- Test output length and formatting.
- Test long documents.

### Code Generation
- Run the same unit tests on candidates.
- Check compilation and runtime behaviour.
- Review security issues.
- Test edge cases and maintainability.

### RAG / Q&A
- Verify answers against retrieved context.
- Check source and citation accuracy.
- Test unsupported questions.
- Measure grounded answer accuracy.

### Agentic / Multi-step
- Measure end-to-end task completion.
- Check tool selection and arguments.
- Test recovery from errors.
- Compare latency and cost per completed task.

These are suggested evaluation steps, not completed benchmark results.

## 12. Optimization Decision Logic

The optimization engine evaluates three user-configurable scenarios.

### Prompt Caching

Estimates the savings associated with the repeated input prefix percentage and user-entered cache discount.

### Batch Processing

Estimates savings for the user-selected percentage of requests that can wait for delayed processing.

The batch calculation is applied after the estimated caching savings to avoid applying the batch percentage to the original cost again.

### Model Routing

Evaluates the lowest-priced alternative in the configured catalogue.

Routing savings are calculated only for the percentage of workload requests the user marks as eligible.

The model quality and compatibility are not independently verified.

## 13. Optimization Assumptions

The optimization API accepts:

```json
{
  "assumptions": {
    "cache_discount_percent": 0,
    "batch_discount_percent": 0,
    "routing_eligible_percent": 0
  }
}
```

The percentages must be between 0 and 100.

A zero value means no discount or routing eligibility is assumed for that optimization lever.

These values are planning assumptions, not automatic discounts received from providers.

## 14. Error Handling and Validation

The backend validates:

- Non-empty workload lists.
- A maximum of 30 workload entries per analysis request.
- Supported provider and model combinations.
- Positive monthly request counts.
- Non-negative token counts.
- At least one non-zero token count.
- Percentage values within the accepted range.
- Non-empty workload descriptions.
- Maximum workload description length of 2,000 characters.

Errors are returned as JSON responses with explanatory messages.

## 15. Important Implementation Limitations

- No external generative AI prompt execution is currently implemented.
- Workload extraction is based on regular expressions and catalogue matching.
- Natural-language intent and context are not semantically understood.
- Recommendation ranking is based on estimated cost.
- Model quality scores are not available.
- Optimization discounts depend on user-entered assumptions.
- Actual provider billing and production performance are not measured.

## 16. Future Improvements

- Introduce an optional LLM-assisted workload parser.
- Add confidence scores to extracted fields.
- Support more flexible natural-language expressions.
- Add human-readable explanations for each recommendation.
- Integrate real-world quality and latency benchmarks.
- Compare estimated and actual API expenditure.
- Add automated regression tests for parsing rules.

## 17. Conclusion

SmartSpend AI currently combines rule-based workload extraction, deterministic pricing calculations, model cost ranking, and optimization scenarios.

Its approach emphasizes transparent rules and user-reviewable assumptions rather than claiming capabilities from an external AI model that is not integrated into the current implementation.