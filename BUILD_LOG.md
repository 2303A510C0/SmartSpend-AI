# SmartSpend AI — Build Log

## Project Overview

**Project:** SmartSpend AI  
**Category:** AI Cost Analysis and Optimization Platform  
**Development period:** December 15–20, 2026  
**Status:** Core features implemented and manually tested.

Note: Exact daily working hours were not tracked, so no estimated hours have been added.

---

## December 15, 2026 — Project Setup

### Shipped
- Set up the React, TypeScript and Vite frontend.
- Created the Python Flask backend.
- Implemented the initial landing page.
- Added the initial workload form.
- Connected the frontend to the backend health-check endpoint.

### Learned
- How a React frontend communicates with a Flask backend.
- How to organize a full-stack project.

### Blockers
- Initial application contained starter UI functionality without a complete cost-analysis workflow.

### Next
- Implement workload processing and cost calculation.

---

## December 19, 2026 — Core Features and Database

### Shipped
- Implemented workload input and rule-based natural-language intake.
- Added a curated model pricing catalogue.
- Implemented token-based monthly cost calculations.
- Added price-based model recommendations and evaluation checklists.
- Implemented caching, batch-processing and routing scenario estimates.
- Built the advanced analytics dashboard.
- Integrated SQLite for analysis history.
- Added report details, refresh and delete functionality.

### Technical Decisions
- Used Flask JSON APIs for backend functionality.
- Used SQLite for persistent analysis records.
- Used a rules-based workload parser instead of an external LLM call.
- Kept pricing and optimization assumptions visible to users.

### Blockers
- Needed to connect analysis results to persistent database history.
- Needed to distinguish potential savings from guaranteed savings.

### Resolution
- Added SQLite database initialization and report-saving logic.
- Added explicit estimate and assumption notices.

---

## December 20, 2026 — Testing and GitHub Preparation

### Shipped
- Completed frontend and backend integration.
- Verified workload intake and saving.
- Verified cost analysis and model recommendations.
- Verified optimization calculations and analytics.
- Verified SQLite history persistence after backend restart.
- Verified report viewing and deletion.
- Created and pushed the public GitHub repository.
- Added the database file to `.gitignore`.

### Testing Status
The following 11 manual checks were reported as passed:

1. Frontend starts successfully.
2. Flask backend starts successfully.
3. Workload intake works.
4. Workload saving works.
5. Cost analysis works.
6. Model recommendations work.
7. Optimization suggestions work.
8. Advanced analytics works.
9. Analysis history is saved in SQLite.
10. View Details and Delete work.
11. History remains available after backend restart.

Automated backend tests are also included in `backend/test_app.py`.

### GitHub Repository
https://github.com/2303A510C0/SmartSpend-AI

### Remaining Work
- Complete all required assignment documentation.
- Review and update README.md.
- Configure production API URLs and CORS.
- Deploy the frontend and backend.
- Verify the deployed application in an incognito browser.
- Complete the Round 1 submission form.

---

## Current Technical Limitations

- Pricing data is maintained in a curated catalogue and is not synchronised live with provider billing systems.
- Cost results are estimates based on token usage and listed rates.
- Model recommendations rank candidates by estimated cost; they do not contain independently verified quality scores.
- Workload intake uses local rule-based extraction.
- Cache and batch discounts in the optimization engine are user-entered assumptions.
- Actual API billing, model performance, latency and quality are not independently measured.
- Production deployment and public access verification are pending.

## Development Reflection

The project progressed from a starter interface into a working full-stack cost-analysis prototype. The most important implementation challenge was connecting workload analysis to persistent history while keeping the assumptions behind estimated savings transparent.

The next priority is making the project reproducible, documented and accessible through a deployed public URL.