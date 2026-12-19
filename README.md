# SmartSpend AI — Starter Project

A runnable starter for the LLM Cost Optimizer assignment. This package includes:
- React + TypeScript + Vite frontend
- Python Flask backend
- Premium responsive landing page
- Basic workload form (currently UI-only)
- Backend health-check connection
- Starter documentation and build log

## Requirements
- Node.js LTS (18+ recommended)
- Python 3.10+
- VS Code

## Run on Windows (PowerShell)

Open this folder in VS Code. Open **Terminal → New Terminal**.

### 1. Start the backend
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
Keep this terminal open. Backend runs at http://127.0.0.1:5000

If PowerShell blocks virtual-environment activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

### 2. Start the frontend
Open a **second terminal** in VS Code:
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173

## Important
The dashboard preview uses clearly labelled illustrative sample figures. The workload form is a Day 1 UI starter; it does not calculate real prices or save reports yet. Do not present sample prices/savings as actual results. Next development steps are model catalogue with verified official pricing, deterministic cost engine, AI intake with schema validation, persistence, email, report sharing, tests, CI, and deployment.

## Folder structure
```text
SmartSpend-AI/
├── backend/
│   ├── app.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── App.css
│       ├── index.css
│       └── main.tsx
├── .gitignore
├── README.md
└── BUILD_LOG.md
```
