from datetime import datetime
from database.database import SessionLocal
from database.models import Reminder
from mcp_server.server import mcp
import dateutil.parser

@mcp.tool()
def schedule_reminder(session_id: str, title: str, due_date_str: str, type: str) -> str:
    """
    Schedule a reminder for the user.
    
    Args:
        session_id: The session ID
        title: The reminder text/title
        due_date_str: ISO string of the due date
        type: Type of reminder ('action', 'appointment', 'renewal')
    """
    db = SessionLocal()
    try:
        due_date = dateutil.parser.parse(due_date_str)
        reminder = Reminder(
            session_id=session_id,
            title=title,
            due_date=due_date,
            type=type,
            is_sent=False
        )
        db.add(reminder)
        db.commit()
        db.refresh(reminder)
        return str(reminder.id)
    except Exception as e:
        return f"error: {str(e)}"
    finally:
        db.close()
