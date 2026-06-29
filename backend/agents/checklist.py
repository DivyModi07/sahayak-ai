from pydantic import BaseModel
from typing import List
from agents.base import BaseAgent
from mcp_server.tools.pdf import generate_pdf_report

class ChecklistInput(BaseModel):
    eligibility_status: str
    documents_verified: List[str]
    steps: List[str]

class ChecklistOutput(BaseModel):
    items: List[dict]
    progress_pct: int
    pdf_path: str = None

class ChecklistAgent(BaseAgent):
    def __init__(self):
        super().__init__("Checklist Agent", "Generates and updates application checklists.")

    def run(self, input_data: ChecklistInput, session_id: str = None) -> ChecklistOutput:
        items = []
        
        # 1. Eligibility Check
        items.append({
            "key": "eligibility",
            "label": "Complete Eligibility Check",
            "is_checked": input_data.eligibility_status == "eligible"
        })
        
        # 2. Documents
        items.append({
            "key": "documents",
            "label": "Upload Required Documents",
            "is_checked": len(input_data.documents_verified) > 0 # Simplified logic
        })
        
        # 3. Steps from KB
        for idx, step in enumerate(input_data.steps):
            items.append({
                "key": f"step_{idx}",
                "label": step,
                "is_checked": False
            })
            
        checked_count = sum(1 for item in items if item["is_checked"])
        progress_pct = int((checked_count / len(items)) * 100) if len(items) > 0 else 0
        
        pdf_path = None
        if progress_pct >= 50 and session_id:
            # Generate a PDF if halfway done
            report_data = {
                "progress": f"{progress_pct}%",
                "eligibility": input_data.eligibility_status,
                "documents": ", ".join(input_data.documents_verified)
            }
            pdf_path = generate_pdf_report(session_id, report_data)
            
        return ChecklistOutput(items=items, progress_pct=progress_pct, pdf_path=pdf_path)
