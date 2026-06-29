import json
import os
from pydantic import BaseModel
from typing import Dict, Any
from agents.base import BaseAgent
from agents.eligibility import EligibilityAgent, EligibilityInput
from agents.knowledge import KnowledgeAgent, KnowledgeInput

SERVICES_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "config", "services")

class PlannerInput(BaseModel):
    session_id: str
    user_message: str
    current_stage: str
    service_code: str
    context: Dict[str, Any]

class PlannerOutput(BaseModel):
    next_stage: str
    message: str
    agent_outputs: Dict[str, Any]

class PlannerAgent(BaseAgent):
    def __init__(self):
        super().__init__("Planner Agent", "Orchestrates workflow based on user intent.")
        self.eligibility_agent = EligibilityAgent()
        self.knowledge_agent = KnowledgeAgent()
        # Other agents would be instantiated here

    def _load_service_config(self, service_code: str) -> dict:
        path = os.path.join(SERVICES_DIR, f"{service_code}.json")
        if os.path.exists(path):
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        return {}

    def run(self, input_data: PlannerInput, session_id: str = None) -> PlannerOutput:
        config = self._load_service_config(input_data.service_code)
        
        agent_outputs = {}
        next_stage = input_data.current_stage
        message = "Processing completed."
        
        # Simple finite state machine for orchestration
        if input_data.current_stage == "Started":
            # Just fetch knowledge for the service
            k_input = KnowledgeInput(service_code=input_data.service_code, query_type="steps")
            k_out = self.knowledge_agent.run(k_input, session_id)
            agent_outputs["knowledge"] = k_out.dict()
            next_stage = "Eligibility"
            message = "Service started. Checking eligibility."
            
        elif input_data.current_stage == "Eligibility":
            e_input = EligibilityInput(
                service_config=config,
                answers_so_far=input_data.context.get("answers", {})
            )
            e_out = self.eligibility_agent.run(e_input, session_id)
            agent_outputs["eligibility"] = e_out.dict()
            
            if e_out.status == "eligible":
                next_stage = "Documents"
                message = "You are eligible. Please upload documents."
            elif e_out.status == "needs_more_info":
                next_stage = "Eligibility"
                message = e_out.reason
            else:
                next_stage = "Completed"
                message = e_out.reason
                
        # More stages (Documents, Checklist, Reminders) can be orchestrated here.
        # This is a simplified logic for demo.

        return PlannerOutput(
            next_stage=next_stage,
            message=message,
            agent_outputs=agent_outputs
        )
