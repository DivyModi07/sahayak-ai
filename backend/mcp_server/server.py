from mcp.server.fastmcp import FastMCP
from typing import Any, Dict, List
import json
import os
from pydantic import BaseModel

mcp = FastMCP("Sahayak AI")

# Tools will be added here via decorators from other modules
# or imported here and registered.

if __name__ == "__main__":
    mcp.run()
