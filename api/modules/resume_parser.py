# modules/resume_parser.py

import re

def parse_resume_sections(text: str):
    """
    Safely extract common resume sections using regex.
    Returns a clean, JSON-serializable dict.
    """

    if not text:
        return {
            "experience": "",
            "education": "",
            "skills": "",
            "summary": "",
        }

    # Normalize text spacing
    clean = re.sub(r"\s+", " ", text.strip())

    # Patterns for section extraction
    def extract(section):
        pattern = rf"{section}[:\s]+(.+?)(?=(Summary|Experience|Education|Skills|Projects|$))"
        match = re.search(pattern, text, flags=re.IGNORECASE | re.DOTALL)
        return match.group(1).strip() if match else ""

    return {
        "summary": extract("Summary"),
        "experience": extract("Experience"),
        "education": extract("Education"),
        "skills": extract("Skills"),
    }
