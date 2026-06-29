from pydantic import BaseModel
from agents.base import BaseAgent
from mcp_server.tools.knowledge import government_knowledge_lookup
from mcp_server.tools.search import web_search_fallback

class KnowledgeInput(BaseModel):
    service_code: str
    query_type: str

class KnowledgeOutput(BaseModel):
    data: dict

class KnowledgeAgent(BaseAgent):
    def __init__(self):
        super().__init__("Knowledge Agent", "Retrieves government service knowledge.")

    def run(self, input_data: KnowledgeInput, session_id: str = None) -> KnowledgeOutput:
        # Tool call via MCP
        result = government_knowledge_lookup(input_data.service_code, input_data.query_type)
        
        if "error" in result:
            # Fallback to web search
            search_res = web_search_fallback(f"{input_data.service_code} {input_data.query_type}")
            return KnowledgeOutput(data={"fallback_results": search_res})
            
        return KnowledgeOutput(data=result)
