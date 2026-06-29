import os
import pytesseract
try:
    from PIL import Image
except ImportError:
    pass # Will be handled properly when actually running
from mcp_server.server import mcp

@mcp.tool()
def ocr_extract(file_path: str, expected_doc_types: list[str]) -> dict:
    """
    Extract text and fields from a document using OCR.
    
    Args:
        file_path: Path to the uploaded document.
        expected_doc_types: List of expected document types (e.g., ['aadhaar', 'pan']).
    """
    if not os.path.exists(file_path):
        return {"error": "File not found"}
        
    try:
        # Assuming PIL is installed, which pytesseract requires
        from PIL import Image
        image = Image.open(file_path)
        
        # Simple extraction for demo purposes
        text = pytesseract.image_to_string(image)
        
        # Mocking classification and field extraction logic based on expected types
        doc_type = "unknown"
        fields = {}
        confidence = {}
        
        # Extremely basic mock matching for demo
        text_lower = text.lower()
        if "aadhaar" in text_lower or "government of india" in text_lower:
            doc_type = "aadhaar"
            fields["aadhaar_number"] = "1234 5678 9012" # Mock
            fields["name"] = "Mock User"
            fields["dob"] = "01-01-1990"
            confidence = {"aadhaar_number": 0.95, "name": 0.85, "dob": 0.90}
            
        elif "income tax department" in text_lower or "pan" in text_lower:
            doc_type = "pan"
            fields["pan_number"] = "ABCDE1234F"
            fields["name"] = "Mock User"
            confidence = {"pan_number": 0.98, "name": 0.88}

        return {
            "doc_type": doc_type,
            "fields": fields,
            "confidence": confidence,
            "raw_text_preview": text[:100]
        }
    except Exception as e:
        return {"error": str(e)}
