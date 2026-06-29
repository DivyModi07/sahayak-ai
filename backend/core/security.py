import os
import re
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GEMINI_API_KEY: str = ""
    DATABASE_URL: str = "sqlite:///./sahayak.db"
    
    class Config:
        env_file = ".env"

settings = Settings()

def mask_pii(value: str, pii_type: str = "auto") -> str:
    """
    Masks PII like Aadhaar, PAN, or Phone numbers for safe logging/display.
    """
    if not value:
        return value
        
    value_str = str(value)
    
    # Simple PAN regex: 5 chars, 4 digits, 1 char (e.g., ABCDE1234F)
    pan_pattern = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$", re.IGNORECASE)
    
    # Simple Aadhaar regex: 12 digits
    aadhaar_pattern = re.compile(r"^\d{12}$")
    
    # Phone number regex: 10 digits
    phone_pattern = re.compile(r"^\d{10}$")

    if pii_type == "pan" or pan_pattern.match(value_str):
        # Mask PAN: show first 2 and last 2 (e.g., ABXXXXXX4F)
        if len(value_str) == 10:
            return f"{value_str[:2]}XXXXXX{value_str[-2:]}"
            
    if pii_type == "aadhaar" or aadhaar_pattern.match(value_str):
        # Mask Aadhaar: show last 4 digits
        if len(value_str) == 12:
            return f"XXXXXXXX{value_str[-4:]}"
            
    if pii_type == "phone" or phone_pattern.match(value_str):
        if len(value_str) == 10:
            return f"XXXXXX{value_str[-4:]}"
            
    # Fallback generic masking
    if len(value_str) > 4:
        return f"{'X' * (len(value_str) - 4)}{value_str[-4:]}"
    return "XXXX"

def is_valid_file(filename: str, file_size: int) -> bool:
    """
    Validates file extension and size.
    Max size: 5MB
    """
    ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
    MAX_SIZE_BYTES = 5 * 1024 * 1024 # 5 MB
    
    if file_size > MAX_SIZE_BYTES:
        return False
        
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False
        
    return True
