# SmartSpend AI — Project Retrospective

## 1. Project Summary

SmartSpend AI was developed as a full-stack prototype for estimating AI API costs and identifying potential optimization opportunities.

The project combines a React and TypeScript frontend, a Python Flask backend, a configured pricing catalogue, and SQLite-based analysis history.

## 2. What Went Well

### Successful Feature Development

- Built a working workload intake interface.
- Integrated frontend and backend APIs.
- Implemented token-based cost estimation.
- Added alternative model recommendations.
- Implemented caching, batch-processing, and routing scenarios.
- Built an advanced analytics dashboard.
- Integrated persistent SQLite analysis history.
- Implemented report details and deletion.

### Technical Improvements

- Used reusable React components.
- Organized backend functionality around Flask API endpoints.
- Added automatic database table initialization.
- Used parameterized SQL queries for history operations.
- Added `.gitignore` rules to exclude local database files and development dependencies.

## 3. Challenges Faced

### Frontend and Backend Integration

**Challenge:** Connecting frontend components to the correct backend endpoints.

**Resolution:** Used HTTP requests and JSON responses to integrate the React interface with Flask APIs.

### Persistent Analysis History

**Challenge:** Keeping analysis records available after refreshing or restarting the application.

**Resolution:** Implemented SQLite storage with history retrieval, detail viewing, and deletion endpoints.

### Cost Estimation Transparency

**Challenge:** Avoiding the impression that estimated optimization savings are guaranteed.

**Resolution:** Added assumption notices explaining catalogue-based estimates and user-provided optimization assumptions.

### GitHub Repository Setup

**Challenge:** The local project and remote GitHub repository had separate initial commits, causing a push rejection and README merge conflict.

**Resolution:** Merged the repository histories and uploaded the project without force-pushing.

## 4. What Could Be Improved

- Add automated frontend component tests.
- Expand backend unit and integration testing.
- Integrate verified live provider pricing.
- Evaluate model quality, compatibility, and latency.
- Improve numeric input validation and edge-case handling.
- Add authentication and account-level data separation.
- Deploy the application with production-ready configuration.
- Add downloadable analysis reports.

## 5. Key Learnings

- Full-stack applications require careful frontend and backend integration.
- Database persistence needs to be tested independently from browser storage.
- Pricing calculations need clearly stated assumptions.
- Model recommendations based only on price should not be presented as quality guarantees.
- Git branches, commits, merge conflicts, and `.gitignore` are important parts of project delivery.
- Documentation helps make a software project easier to review and reproduce.

## 6. Current Limitations

- Pricing information comes from a configured catalogue and is not automatically verified against live provider prices.
- Cost results are estimates, not actual billing data.
- Caching and batch discounts depend on user-entered assumptions.
- Model recommendations are primarily price-based.
- No authentication or multi-user isolation is implemented.
- Production hosting and public deployment still require verification.

## 7. Next Steps

1. Complete all required assignment documentation.
2. Add and document reproducible backend tests.
3. Configure production frontend and backend URLs.
4. Deploy the frontend and backend.
5. Verify public access through an incognito browser.
6. Complete the Credex Round 1 submission.

## 8. Final Reflection

Building SmartSpend AI provided practical experience in React, TypeScript, Python, Flask, REST APIs, SQLite, cost-estimation logic, and GitHub workflows.

The project successfully evolved into a working prototype with integrated cost analysis, optimization scenarios, analytics, and persistent analysis history.

The next development phase will focus on reliability, production deployment, better pricing verification, and improved model evaluation.