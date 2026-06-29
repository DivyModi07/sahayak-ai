from pydantic import BaseModel
from typing import Any, Dict, Type

class BaseAgent:
    """
    Base agent class mimicking a minimal ADK structure.
    Each agent should define its Input and Output schemas.
    """
    def __init__(self, name: str, description: str):
        self.name = name
        self.description = description
        
    def run(self, input_data: BaseModel, session_id: str = None) -> BaseModel:
        """
        Execute the agent's logic.
        """
        raise NotImplementedError("Agents must implement run()")
