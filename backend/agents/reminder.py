from pydantic import BaseModel
from typing import List
from datetime import datetime, timedelta, timezone
from agents.base import BaseAgent
from mcp_server.tools.reminder import schedule_reminder

class ReminderInput(BaseModel):
    service_validity_years: int = 0
    next_action_title: str = ""
    next_action_days: int = 0

class ReminderOutput(BaseModel):
    reminder_ids: List[str]

class ReminderAgent(BaseAgent):
    def __init__(self):
        super().__init__("Reminder Agent", "Schedules reminders for workflows and renewals.")

    def run(self, input_data: ReminderInput, session_id: str = None) -> ReminderOutput:
        reminder_ids = []
        now = datetime.now(timezone.utc)
        
        # Action reminder
        if input_data.next_action_title and input_data.next_action_days > 0:
            due_date = now + timedelta(days=input_data.next_action_days)
            r_id = schedule_reminder(
                session_id=session_id,
                title=input_data.next_action_title,
                due_date_str=due_date.isoformat(),
                type="action"
            )
            reminder_ids.append(r_id)
            
        # Renewal reminder (e.g., 10 years for passport)
        if input_data.service_validity_years > 0:
            due_date = now + timedelta(days=365 * input_data.service_validity_years)
            r_id = schedule_reminder(
                session_id=session_id,
                title="Service Renewal Reminder",
                due_date_str=due_date.isoformat(),
                type="renewal"
            )
            reminder_ids.append(r_id)
            
        return ReminderOutput(reminder_ids=reminder_ids)
