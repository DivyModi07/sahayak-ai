# Sahayak AI — Intelligent Government Service Navigator

**Track**: Agents for Good | **Competition**: Vibecoding Agents Capstone (Kaggle x Google)

Sahayak AI is a multi-agent system that helps citizens navigate complex government services. Rather than a simple chatbot, Sahayak AI is a **workflow-automation platform** where a team of specialized AI agents collaborates to check eligibility, parse uploaded documents, build personalized checklists, generate PDF guides, and schedule reminders.

## Architecture

Sahayak AI leverages a robust multi-agent architecture inspired by the Google ADK, combined with the MCP (Model Context Protocol) for tool orchestration.

```mermaid
graph TD
    User([User]) --> |Frontend| Dashboard[React + Tailwind UI]
    Dashboard --> |HTTP POST /api/agent/run| FastAPI[FastAPI Backend]
    
    FastAPI --> Planner[Planner Agent]
    
    Planner --> |State: Eligibility| Eligibility[Eligibility Agent]
    Planner --> |State: Documents| Documents[Document Agent]
    Planner --> |State: Knowledge| Knowledge[Knowledge Agent]
    Planner --> |State: Checklist| Checklist[Checklist Agent]
    Planner --> |State: Completed| Reminder[Reminder Agent]

    Eligibility -.-> |Reads JSON Rules| KnowledgeBase[(Local KB)]
    
    subgraph MCP Server [MCP Tool Server]
        OCR[OCR Tool]
        PDF[PDF Generator]
        Schedule[Reminder Scheduler]
    end
    
    Documents --> OCR
    Checklist --> PDF
    Reminder --> Schedule
    
    FastAPI --> |Audit Trail| SQLite[(SQLite DB)]
```

## Setup Instructions

You can run Sahayak AI effortlessly using Docker or manually on your local system.

### Option 1: Docker (Recommended)
Make sure you have Docker and Docker Compose installed.

1. Clone the repository and navigate to the root directory.
2. Run the following command:
   ```bash
   docker-compose up --build
   ```
3. The application will be available at:
   - **Frontend:** http://localhost:5173
   - **Backend API:** http://localhost:8000

### Option 2: Run Locally (Manual Setup)

**1. Start the Backend:**
```bash
cd backend
python -m venv venv
# Activate virtual environment (Windows: .\venv\Scripts\activate | Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload
```
*(Backend runs on http://localhost:8000)*

**2. Start the Frontend:**
```bash
cd frontend
npm install
npm run dev
```
*(Frontend runs on http://localhost:5173)*

## Security & PII Masking
All sensitive information like Aadhaar, PAN numbers, or Dates of Birth are detected and masked before being logged or stored in the database. You can review the `agent_audit_log` table in the SQLite database to see the reasoning processes of all agents.
