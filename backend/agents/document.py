from pydantic import BaseModel
from typing import List, Dict
from agents.base import BaseAgent
from mcp_server.tools.ocr import ocr_extract

class DocumentInput(BaseModel):
    file_path: str
    required_documents: List[dict]

class DocumentOutput(BaseModel):
    verified: List[dict] = []
    missing: List[dict] = []
    low_confidence: List[dict] = []

class DocumentAgent(BaseAgent):
    def __init__(self):
        super().__init__("Document Agent", "Verifies documents via OCR tool.")

    def run(self, input_data: DocumentInput, session_id: str = None) -> DocumentOutput:
        expected_types = [doc["doc_type"] for doc in input_data.required_documents]
        
        # Tool call via MCP (simulated via direct function call for local demo)
        ocr_result = ocr_extract(input_data.file_path, expected_types)
        
        if "error" in ocr_result:
            return DocumentOutput(missing=[{"error": ocr_result["error"]}])
            
        doc_type = ocr_result.get("doc_type")
        confidence = ocr_result.get("confidence", {})
        fields = ocr_result.get("fields", {})
        
        output = DocumentOutput()
        
        if doc_type in expected_types:
            # Check confidence
            avg_confidence = sum(confidence.values()) / len(confidence) if confidence else 0
            doc_data = {
                "doc_type": doc_type,
                "fields": fields,
                "confidence_score": avg_confidence
            }
            if avg_confidence > 0.8:
                output.verified.append(doc_data)
            else:
                output.low_confidence.append(doc_data)
        else:
            output.missing.append({"doc_type": "unknown", "message": "Could not classify document."})
            
        return output
