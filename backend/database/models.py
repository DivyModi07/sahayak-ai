from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True) # UUID
    name = Column(String, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    
    sessions = relationship("Session", back_populates="user")

class Session(Base):
    __tablename__ = "sessions"
    id = Column(String, primary_key=True, index=True) # UUID
    user_id = Column(String, ForeignKey("users.id"))
    service_code = Column(String, index=True)
    stage = Column(String, default="Started")
    progress_pct = Column(Integer, default=0)
    created_at = Column(DateTime, default=utcnow)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)
    
    user = relationship("User", back_populates="sessions")
    answers = relationship("EligibilityAnswer", back_populates="session")
    results = relationship("EligibilityResult", back_populates="session")
    documents = relationship("Document", back_populates="session")
    checklist_items = relationship("ChecklistItem", back_populates="session")
    reminders = relationship("Reminder", back_populates="session")
    reports = relationship("Report", back_populates="session")
    audit_logs = relationship("AgentAuditLog", back_populates="session")

class EligibilityAnswer(Base):
    __tablename__ = "eligibility_answers"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    question_key = Column(String)
    answer_value = Column(String)
    created_at = Column(DateTime, default=utcnow)
    
    session = relationship("Session", back_populates="answers")

class EligibilityResult(Base):
    __tablename__ = "eligibility_results"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    verdict = Column(String) # eligible, not_eligible, needs_more_info
    reason = Column(Text)
    evaluated_at = Column(DateTime, default=utcnow)
    
    session = relationship("Session", back_populates="results")

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    doc_type = Column(String)
    filename_hash = Column(String)
    masked_preview = Column(String)
    status = Column(String) # verified, missing, low_confidence
    confidence_score = Column(Float, nullable=True)
    extracted_fields_json = Column(Text, nullable=True) # stringified JSON
    uploaded_at = Column(DateTime, default=utcnow)
    
    session = relationship("Session", back_populates="documents")

class ChecklistItem(Base):
    __tablename__ = "checklist_items"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    item_key = Column(String)
    label = Column(String)
    is_checked = Column(Boolean, default=False)
    order_index = Column(Integer, default=0)
    
    session = relationship("Session", back_populates="checklist_items")

class Reminder(Base):
    __tablename__ = "reminders"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    title = Column(String)
    due_date = Column(DateTime)
    type = Column(String) # action, appointment, renewal
    is_sent = Column(Boolean, default=False)
    
    session = relationship("Session", back_populates="reminders")

class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    file_path = Column(String)
    generated_at = Column(DateTime, default=utcnow)
    
    session = relationship("Session", back_populates="reports")

class AgentAuditLog(Base):
    __tablename__ = "agent_audit_log"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"))
    agent_name = Column(String)
    action = Column(String)
    input_summary = Column(Text)
    output_summary = Column(Text)
    reason = Column(Text)
    timestamp = Column(DateTime, default=utcnow)
    
    session = relationship("Session", back_populates="audit_logs")
