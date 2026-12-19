# SmartSpend AI — Product Metrics

## 1. Purpose

This document defines the key metrics that SmartSpend AI should track to evaluate product usage, user experience, technical reliability, and future business performance.

SmartSpend AI is currently a working prototype. Production analytics, customer traction, and commercial performance have not yet been established.

Therefore, the metrics below are measurement definitions and proposed targets, not claimed actual results.

## 2. North Star Metric

### Monthly Active Analysis Users

The proposed North Star Metric is the number of unique users who successfully complete at least one AI cost analysis during a calendar month.

**Formula:**

```text
Monthly Active Analysis Users =
Count of unique users completing a successful analysis in a month
```

This metric represents users reaching the product's primary value.

User-level measurement requires authentication or an appropriate anonymous user identifier. Neither should be assumed to exist in the current prototype.

## 3. Activation Metrics

Activation measures whether users successfully reach the product's core functionality.

| Metric | Definition |
|---|---|
| Workload Creation Rate | Users who successfully add at least one workload |
| Analysis Completion Rate | Valid analysis attempts that return successful results |
| Recommendation Engagement | Users who view model recommendations |
| Optimization Engagement | Users who interact with optimization scenarios |
| History Usage Rate | Users who revisit saved analysis reports |

### Analysis Completion Rate

```text
Analysis Completion Rate (%) =
Successful Analyses / Valid Analysis Attempts × 100
```

Actual values are not yet measured.

## 4. Engagement Metrics

| Metric | Definition |
|---|---|
| Analyses per User | Successful analyses divided by active users |
| Workloads per Analysis | Total workloads analyzed divided by successful analyses |
| History Views | Number of saved report details opened |
| Repeat Analysis Rate | Users completing more than one analysis |
| Feature Adoption | Share of users using a particular feature |

These metrics can help identify which features provide the most value.

## 5. Retention Metrics

### Weekly Retention

```text
Weekly Retention (%) =
Users Active in a Later Week / Original Cohort Users × 100
```

### Monthly Retention

```text
Monthly Retention (%) =
Users Returning in a Later Month / Original Cohort Users × 100
```

Retention measurement requires persistent user or cohort identifiers and privacy-conscious analytics.

The current prototype does not implement production user-level retention tracking.

## 6. Product Value Metrics

SmartSpend AI should measure whether users find cost analysis and optimization useful.

| Metric | Definition |
|---|---|
| Estimated Current Cost | Sum of current monthly workload cost estimates |
| Optimized Scenario Cost | Sum of optimized scenario estimates |
| Estimated Monthly Savings | Difference between current and optimized scenario estimates |
| Estimated Savings Percentage | Estimated savings divided by current estimated cost |
| Alternative Model Exploration | Number of alternative model comparisons |

### Estimated Savings Percentage

```text
Estimated Savings (%) =
Estimated Monthly Savings / Current Monthly Cost × 100
```

These are catalogue-based estimates, not verified real-world savings.

## 7. Technical Reliability Metrics

| Metric | Definition |
|---|---|
| API Success Rate | Successful API responses divided by total requests |
| API Error Rate | Failed API requests divided by total requests |
| API Latency | Time taken to complete API requests |
| Frontend Load Time | Time required to make the application usable |
| Database Operation Success | Successful history operations divided by attempted operations |

These metrics require instrumentation and continuous monitoring before reliable production values can be reported.

## 8. Backend and Database Metrics

The backend should monitor:

- Cost analysis request volume.
- Successful and failed analyses.
- Average analysis response time.
- Pricing catalogue retrieval success.
- Database insertion failures.
- History retrieval failures.
- History deletion failures.
- Database storage growth.

The current SQLite implementation supports persistent history operations, but production monitoring has not been established.

## 9. Business Metrics

If SmartSpend AI introduces paid plans in the future, the following business metrics can be evaluated.

| Metric | Formula |
|---|---|
| Monthly Recurring Revenue | Sum of active monthly subscription revenue |
| Average Revenue Per User | Monthly revenue / active paying customers |
| Customer Acquisition Cost | Acquisition spending / new paying customers |
| Customer Churn | Lost paying customers / starting paying customers |
| Trial Conversion | New paying customers / trial users |
| Lifetime Value | Estimated revenue generated over a customer's lifetime |

No actual commercial revenue or paid customer metrics are available at the current prototype stage.

## 10. Proposed Initial Targets

The following are provisional targets for a future pilot. They are not current performance results.

| Metric | Proposed Initial Target |
|---|---:|
| Successful analysis completion | At least 95% |
| Analysis API availability | At least 99% |
| Typical analysis API response time | Under 3 seconds |
| Workload creation success | At least 95% |
| Critical database operation success | At least 99% |
| User understanding of estimates | At least 80% of pilot testers |

Targets must be reviewed after collecting baseline data and real user feedback.

## 11. Event Tracking Plan

The following events may be introduced when product analytics are implemented.

| Event Name | When to Record |
|---|---|
| workload_added | A workload is successfully added |
| workload_saved | Workload details are saved |
| analysis_started | A valid analysis request begins |
| analysis_completed | Analysis succeeds |
| analysis_failed | Analysis request fails |
| recommendation_viewed | Recommendations are viewed |
| optimization_viewed | Optimization scenarios are viewed |
| history_viewed | A history list is loaded |
| history_detail_opened | A saved report is opened |
| history_deleted | A saved report is deleted |

Event tracking is a proposed improvement and is not claimed to be fully implemented.

## 12. Data Collection and Privacy

Future analytics should follow these principles:

- Collect only data required for product measurement.
- Avoid storing API keys, passwords, or other secrets.
- Do not collect unnecessary personal information.
- Use anonymized identifiers where appropriate.
- Explain analytics collection to users.
- Apply suitable access controls and retention policies.

## 13. Current Measurement Status

| Measurement Area | Current Status |
|---|---|
| Cost calculation outputs | Available |
| Workload count | Available |
| Saved analysis history | Available |
| Provider-level cost breakdown | Available |
| Monthly and annual savings estimates | Available |
| Unique active users | Not measured |
| User retention | Not measured |
| Customer acquisition cost | Not measured |
| Paying customers | Not established |
| Production API monitoring | Not implemented |
| Analytics event tracking | Proposed, not implemented |

## 14. Reporting Cadence

After deployment, a suggested reporting schedule is:

- Daily: API errors, availability, and application health.
- Weekly: Analysis activity, feature engagement, and user feedback.
- Monthly: Retention, product adoption, infrastructure costs, and business metrics.

The reporting schedule is a future operational recommendation.

## 15. Future Improvements

- Introduce privacy-conscious product analytics.
- Measure actual frontend and backend performance.
- Track anonymized usage cohorts.
- Add error monitoring and alerting.
- Compare estimated cost savings with real usage data where available.
- Build a product metrics dashboard.
- Establish validated performance and business baselines.

## 16. Conclusion

SmartSpend AI currently provides cost estimates, optimization scenarios, analytics, and persistent analysis history.

The next measurement phase should focus on understanding how users interact with these capabilities, whether they find the results useful, and how reliably the application operates in a deployed environment.

Actual performance and business claims should only be published after collecting and validating real data.