# SmartSpend AI – AI Cost Analysis & Optimization Platform

SmartSpend AI is a web-based platform designed to help users analyze AI API costs, compare model alternatives, identify optimization opportunities, and maintain a history of previous cost analyses.

## Features

1. **Workload Intake:** Add AI workloads with provider, model, request volume, token usage, and task requirements.
2. **Cost Analysis:** Estimate monthly AI API costs using the configured pricing catalogue.
3. **Model Recommendations:** Explore alternative AI models for different workloads.
4. **Optimization Engine:** Identify potential savings through caching, batch processing, and intelligent model routing.
5. **Workload Management:** Add, remove, update, and save workload details.
6. **Advanced Analytics:** View spending summaries, provider breakdowns, and potential savings.
7. **Database & History:** Store analysis reports in SQLite, view report details, refresh history, and delete saved analyses.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- HTML
- CSS
- Lucide React

### Backend
- Python
- Flask
- Flask-CORS
- SQLite
- JSON API

## Project Structure

```text
SmartSpend-AI/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── test_app.py
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── .gitignore
├── BUILD_LOG.md
└── README.md
```

The SQLite database file is generated automatically in the backend folder when the application starts.

## Installation and Setup

### Prerequisites
- Python 3.10 or later
- Node.js and npm
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/2303A510C0/SmartSpend-AI.git
cd SmartSpend-AI
```

### 2. Start the Backend

Open a terminal:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

### 3. Start the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## Database

SmartSpend AI uses SQLite for analysis history.

Database file:

`backend/smartspend_history.db`

The `analysis_history` table stores:
- Report creation date
- Pricing catalogue date
- Workload count
- Current monthly cost
- Optimized monthly cost
- Monthly and annual savings
- Complete analysis result in JSON format

The database file is excluded from GitHub and is generated locally when the backend starts.

## API Endpoints

| Endpoint | Description |
|---|---|
| `/api/health` | Backend health check |
| `/api/analyze` | Analyze workload costs |
| `/api/recommendations` | Model recommendations |
| `/api/optimize` | Optimization analysis |
| `/api/intake/parse` | Workload intake processing |
| `/api/pricing` | Pricing catalogue |
| `/api/history` | Retrieve saved analyses |
| `/api/history/{id}` | View saved report details |
| `/api/history/{id}` | Delete a saved report using DELETE |

## Important Assumptions

- Cost calculations use the pricing catalogue configured in the application.
- Results are scenario estimates, not actual API billing records.
- Potential savings are not guaranteed.
- Caching and batch discounts depend on the assumptions entered by the user.
- Price-based model routing does not independently guarantee model quality or compatibility.

## Testing

The application has been manually tested for:

- Frontend and backend connectivity
- Workload intake and saving
- Cost analysis
- Model recommendations
- Optimization suggestions
- Advanced analytics
- SQLite history persistence
- Report details and deletion
- History persistence after backend restart

## Future Improvements

- Live pricing catalogue integration
- User authentication
- More advanced model quality evaluation
- PDF report export
- Cloud deployment

## Project Status

**Working Prototype – Core Features Implemented and Tested.**

Developed as an AI cost analysis and optimization project.