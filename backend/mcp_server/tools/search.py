from mcp_server.server import mcp

@mcp.tool()
def web_search_fallback(query: str) -> list[dict]:
    """
    Search the web for information when the local knowledge base misses.
    
    Args:
        query: The search query string.
    """
    # This is a fallback mock. In a real system, we'd use Serper or Google Custom Search API.
    # For demo purposes, we return a canned fallback response indicating an external search happened.
    return [
        {
            "title": f"Search Results for: {query}",
            "snippet": "Information retrieved from external fallback search.",
            "link": "https://india.gov.in"
        }
    ]
