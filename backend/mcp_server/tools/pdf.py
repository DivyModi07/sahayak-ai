import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from mcp_server.server import mcp

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)

@mcp.tool()
def generate_pdf_report(session_id: str, report_data: dict) -> str:
    """
    Generate a PDF application guide.
    
    Args:
        session_id: The session ID for the user.
        report_data: Dictionary containing summary, checklist, fees, etc.
    """
    file_path = os.path.join(REPORTS_DIR, f"{session_id}_Application_Guide.pdf")
    
    try:
        c = canvas.Canvas(file_path, pagesize=letter)
        c.drawString(100, 750, f"Sahayak AI - Application Guide")
        c.drawString(100, 730, f"Session ID: {session_id}")
        
        y = 700
        for key, value in report_data.items():
            if y < 100:
                c.showPage()
                y = 750
            # Simple text rendering for demo
            text = f"{key.capitalize()}: {value}"
            c.drawString(100, y, str(text)[:80]) # Crop long strings for simple layout
            y -= 20
            
        c.save()
        return file_path
    except Exception as e:
        return f"error: {str(e)}"
