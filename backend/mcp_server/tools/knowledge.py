import os
import json
from mcp_server.server import mcp

KNOWLEDGE_BASE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "knowledge_base")

@mcp.tool()
def government_knowledge_lookup(service_code: str, query_type: str) -> dict:
    """
    Retrieve knowledge about a government service.
    
    Args:
        service_code: Code for the service (e.g., 'passport')
        query_type: Type of query: 'fees', 'steps', 'docs', 'timeline'
    """
    kb_path = os.path.join(KNOWLEDGE_BASE_DIR, f"{service_code}.json")
    if not os.path.exists(kb_path):
        return {"error": f"No knowledge base found for {service_code}"}
        
    try:
        with open(kb_path, "r", encoding="utf-8") as f:
            kb_data = json.load(f)
            
        if query_type in kb_data:
            return {query_type: kb_data[query_type]}
        else:
            return {"error": f"Query type {query_type} not found in knowledge base."}
    except Exception as e:
        return {"error": str(e)}
