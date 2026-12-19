# SmartSpend AI — System Architecture

## 1. Overview

SmartSpend AI is a full-stack web application that estimates AI API costs, compares model pricing, identifies possible optimization opportunities, and stores previous cost analyses.

The application follows a frontend-backend architecture.

## 2. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- HTML and CSS
- Lucide React for icons

### Backend
- Python
- Flask
- Flask-CORS
- SQLite
- JSON-based REST APIs

## 3. High-Level Architecture

```text
+---------------------------+
|       User / Browser      |
+-------------+-------------+
              |
              v
+---------------------------+
|     React Frontend        |
|                           |
| - Workload Intake         |
| - Cost Analysis           |
| - Recommendations         |
| - Optimization Engine     |
| - Analytics Dashboard     |
| - Analysis History        |
+-------------+-------------+
              |
              | HTTP / JSON
              v
+---------------------------+
|       Flask Backend       |
|                           |
| - Workload Processing     |
| - Pricing Catalogue       |
| - Cost Calculation        |
| - Model Recommendations   |
| - Optimization Logic      |
| - History APIs            |
+-------------+-------------+
              |
              v
+---------------------------+
|       SQLite Database     |
|                           |
| - analysis_history        |
| - Cost summaries          |
| - Complete result JSON    |
+---------------------------+
```

## 4. Frontend Architecture

The React application is organized into reusable components.

| Component | Responsibility |
|---|---|
| App.tsx | Main application and workload state |
| WorkloadIntake.tsx | Workload input and intake |
| CostAnalysis.tsx | Cost analysis interface |
| ModelRecommendations.tsx | Alternative model suggestions |
| OptimizationEngine.tsx | Optimization scenarios |
| AnalyticsDashboard.tsx | Spending analytics |
| AnalysisHistory.tsx | Saved reports and history actions |

The workload form uses browser local storage to preserve user-entered workload details between page refreshes.

## 5. Backend Architecture

The Flask application exposes JSON API endpoints for frontend communication.

| Endpoint | Purpose |
|---|---|
| GET /api/health | Backend health check |
| POST /api/analyze | Calculate workload cost estimates |
| GET /api/recommendations | Retrieve model recommendations |
| POST /api/optimize | Evaluate optimization opportunities |
| POST /api/intake/parse | Process workload intake |
| GET /api/pricing | Retrieve configured model pricing |
| GET /api/history | Retrieve recent saved analyses |
| GET /api/history/{id} | Retrieve a saved analysis |
| DELETE /api/history/{id} | Delete a saved analysis |

## 6. Database Design

The application uses SQLite for persistent analysis history.

Database file:

`backend/smartspend_history.db`

### Table: analysis_history

| Column | Description |
|---|---|
| id | Unique report identifier |
| created_at | Report creation timestamp |
| catalog_date | Pricing catalogue date |
| workload_count | Number of analyzed workloads |
| current_monthly_cost | Estimated current monthly cost |
| optimized_monthly_cost | Optimized scenario estimate |
| monthly_savings | Estimated monthly savings |
| annual_savings | Estimated annual savings |
| result_json | Complete analysis result in JSON format |

The database and table are initialized automatically when the backend starts.

## 7. Analysis Data Flow

1. The user enters workload information in the frontend.
2. The frontend sends the required data to the Flask backend.
3. The backend validates and processes the workload.
4. The configured pricing catalogue is used to estimate costs.
5. The backend calculates potential optimization scenarios.
6. A successful analysis is stored in SQLite.
7. The frontend displays the analysis and updates the analytics dashboard.
8. The user can retrieve or delete saved reports through the history interface.

## 8. Cost Optimization Logic

The optimization engine evaluates potential opportunities involving:

- Lower-priced model alternatives.
- Repeated input prefix and caching assumptions.
- Batchable workload assumptions.
- Price-based model routing.

The results are scenario estimates. Model quality, compatibility, and actual provider discounts are not independently guaranteed.

## 9. Security and Data Handling

- The application currently uses a development-oriented Flask configuration.
- No user authentication or account-level access control is implemented.
- Workload entries are stored in browser local storage.
- Analysis history is stored in a local SQLite database.
- Environment-specific secrets should not be committed to GitHub.
- Production deployment requires environment-specific API configuration and appropriate CORS settings.

## 10. Current Limitations

- Pricing data is based on a configured catalogue rather than verified live billing.
- Model recommendations are price-oriented.
- Optimization results depend on user-provided assumptions.
- The application has not established production-grade multi-user data isolation.
- Public deployment and production configuration must be verified separately.

## 11. Future Architecture Improvements

- Introduce user authentication and authorization.
- Add a managed production database.
- Integrate verified live pricing sources.
- Add automated backend and frontend testing.
- Introduce model quality and latency evaluation.
- Add exportable PDF reports.

## 12. Conclusion

SmartSpend AI uses a modular full-stack architecture to connect workload input, cost estimation, model recommendations, optimization scenarios, analytics, and persistent analysis history.