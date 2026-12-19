# SmartSpend AI — Unit Economics

## 1. Overview

SmartSpend AI is an early-stage software prototype designed to help developers and businesses estimate AI API costs and identify potential optimization opportunities.

This document describes its potential revenue model, operating cost structure, and unit economics assumptions.

No commercial revenue, paying customers, or verified acquisition costs have been established at this stage.

## 2. Business Model

The proposed business model is Software as a Service (SaaS).

Potential plans:

| Plan | Target Customer | Proposed Offering |
|---|---|---|
| Free | Individual developers | Basic workload analysis and cost estimates |
| Pro | Independent developers | Advanced analytics and saved reports |
| Team | Small engineering teams | Shared reports and team-level analytics |
| Enterprise | Larger organizations | Custom integrations and access controls |

These are proposed plans, not currently available paid subscriptions.

No subscription prices have been validated with customers.

## 3. Potential Revenue Streams

### Subscription Revenue

Monthly or annual subscriptions for advanced product capabilities.

### Team Plans

Paid access for engineering teams that need shared analysis and reporting.

### Enterprise Plans

Custom deployment, integrations, and organizational reporting for larger customers.

All revenue streams are future opportunities and have not been implemented.

## 4. Operating Cost Structure

Potential operating expenses include:

| Cost Category | Description |
|---|---|
| Frontend Hosting | Hosting the React application |
| Backend Hosting | Running the Flask API |
| Database | Persistent production database hosting |
| Domain | Custom website domain |
| Monitoring | Application health and error monitoring |
| Third-Party Services | Optional external APIs and integrations |
| Maintenance | Development, security updates, and support |

The current local prototype uses React, Flask, and SQLite.

Actual production hosting costs have not yet been measured.

## 5. AI API Cost Considerations

SmartSpend AI estimates customer AI API expenditure using its configured pricing catalogue.

The product itself does not currently require an external generative AI API for workload parsing.

Potential future AI-related costs may arise from:
- Optional LLM-assisted workload parsing.
- Automated model evaluation.
- External data integrations.
- Additional AI-powered reporting.

These costs would depend on actual usage and provider rates.

## 6. Unit Economics Framework

The following formulas describe how the business could measure financial performance after launch.

### Monthly Recurring Revenue (MRR)

```text
MRR = Sum of Active Monthly Subscription Revenue
```

### Average Revenue Per User (ARPU)

```text
ARPU = Monthly Revenue / Active Paying Customers
```

### Customer Acquisition Cost (CAC)

```text
CAC = Total Acquisition Spending / New Paying Customers
```

### Gross Profit

```text
Gross Profit = Revenue - Direct Service Costs
```

### Gross Margin

```text
Gross Margin (%) =
(Gross Profit / Revenue) × 100
```

### Customer Lifetime Value (LTV)

A simplified subscription-based estimate:

```text
LTV = Monthly ARPU × Gross Margin / Monthly Churn Rate
```

The churn rate must be expressed as a decimal and this formula assumes relatively stable churn and margin.

### Monthly Break-Even Customer Count

```text
Break-Even Customers =
Monthly Fixed Costs /
(ARPU - Variable Cost per Customer)
```

This formula is meaningful only when ARPU exceeds variable cost per customer.

## 7. Illustrative Scenario Model

The following is a planning framework, not actual business performance.

| Scenario | Customers | Monthly ARPU | Monthly Revenue |
|---|---:|---:|---:|
| Pilot | 10 | P | 10 × P |
| Early Growth | 50 | P | 50 × P |
| Expansion | 100 | P | 100 × P |

Here, P represents a hypothetical monthly subscription price that must be established through customer validation.

## 8. Variable and Fixed Costs

### Fixed Cost Examples

- Domain renewal.
- Base hosting subscriptions.
- Monitoring subscriptions.
- Administrative expenses.

### Variable Cost Examples

- Usage-based application hosting.
- Database consumption.
- External API requests.
- Customer support requirements.

Actual values will depend on the production hosting configuration.

## 9. Cost Optimization Opportunities

Potential ways to manage operating expenses include:

- Using suitable free hosting tiers during the prototype stage.
- Monitoring API consumption.
- Avoiding unnecessary external LLM API calls.
- Using efficient database queries.
- Scaling hosting based on observed usage.
- Tracking infrastructure expenditure regularly.

Free-tier availability and limits must be checked before deployment.

## 10. Current Financial Status

| Metric | Current Status |
|---|---|
| Paying customers | Not established |
| Monthly recurring revenue | Not established |
| Customer acquisition cost | Not measured |
| Customer lifetime value | Not measured |
| Monthly churn | Not measured |
| Gross margin | Not measured |
| Production operating cost | Not measured |
| Validated subscription pricing | Not established |

The project is currently a working prototype rather than an operating commercial SaaS business.

## 11. Key Business Risks

- Developers may prefer existing free cost calculators.
- Pricing catalogue maintenance can require ongoing effort.
- Users may expect higher accuracy than scenario estimates can provide.
- Production hosting and support expenses may increase as usage grows.
- Customer willingness to pay has not yet been validated.

## 12. Validation Plan

Before establishing subscription prices or growth forecasts:

1. Interview individual developers and startup teams.
2. Understand how they currently monitor AI API spending.
3. Observe users completing a cost analysis.
4. Identify which features they find most valuable.
5. Test interest in advanced reporting and team capabilities.
6. Validate willingness to pay before introducing paid plans.
7. Measure operating expenses after deployment.

## 13. Future Financial Metrics

After launch, SmartSpend AI should track:

- Monthly Recurring Revenue.
- Average Revenue Per User.
- Customer Acquisition Cost.
- Customer Lifetime Value.
- Monthly churn rate.
- Gross margin.
- Infrastructure cost per active user.
- Trial-to-paid conversion rate.

## 14. Conclusion

SmartSpend AI has a potential SaaS business model focused on AI API cost visibility and optimization planning.

Its financial viability remains unvalidated.

The next business milestone is to measure actual operating costs, gather customer feedback, validate pricing, and establish realistic unit economics using real usage and revenue data.