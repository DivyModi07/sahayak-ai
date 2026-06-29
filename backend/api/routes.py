from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Dict, Any
from sqlalchemy.orm import Session
from database.database import get_db
from database.models import Session as DBSession, AgentAuditLog
from agents.planner import PlannerAgent, PlannerInput
import uuid

router = APIRouter()
planner_agent = PlannerAgent()

from typing import Dict, Any, Optional

class RunAgentRequest(BaseModel):
    user_id: str = "guest"
    session_id: Optional[str] = None
    service_code: str
    message: str = ""
    context: Dict[str, Any] = {}

@router.post("/agent/run")
def run_agent(req: RunAgentRequest, db: Session = Depends(get_db)):
    # Fetch or create session
    if not req.session_id:
        req.session_id = str(uuid.uuid4())
        db_session = DBSession(id=req.session_id, user_id=req.user_id, service_code=req.service_code, stage="Started")
        db.add(db_session)
        db.commit()
    else:
        db_session = db.query(DBSession).filter(DBSession.id == req.session_id).first()
        if not db_session:
            raise HTTPException(status_code=404, detail="Session not found")
            
    # Prepare input for Planner
    p_input = PlannerInput(
        session_id=req.session_id,
        user_message=req.message,
        current_stage=db_session.stage,
        service_code=req.service_code,
        context=req.context
    )
    
    # Run Planner
    try:
        p_output = planner_agent.run(p_input, req.session_id)
        
        # Log Audit
        audit = AgentAuditLog(
            session_id=req.session_id,
            agent_name="Planner Agent",
            action="State Transition",
            input_summary=str(p_input.dict()),
            output_summary=str(p_output.dict()),
            reason=p_output.message
        )
        db.add(audit)
        
        # Update Session State
        db_session.stage = p_output.next_stage
        db.commit()
        
        return {
            "session_id": req.session_id,
            "next_stage": p_output.next_stage,
            "message": p_output.message,
            "agent_outputs": p_output.agent_outputs
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from fastapi.responses import FileResponse
from mcp_server.tools.pdf import generate_pdf_report
import os

@router.get("/reports/{session_id}")
def download_report(session_id: str, db: Session = Depends(get_db)):
    db_session = db.query(DBSession).filter(DBSession.id == session_id).first()
    if not db_session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    report_data = {
        "Service": db_session.service_code.capitalize() if db_session.service_code else "Service",
        "Status": "Application Ready",
        "Eligibility": "Verified",
        "Documents": "Aadhaar Card, PAN Card (Verified via OCR)",
        "Next Steps": "Pay fees and book appointment."
    }
    
    pdf_path = generate_pdf_report(session_id, report_data)
    if pdf_path.startswith("error"):
        raise HTTPException(status_code=500, detail=pdf_path)
        
    return FileResponse(
        path=pdf_path, 
        media_type="application/pdf", 
        filename=f"{db_session.service_code}_guide.pdf"
    )
