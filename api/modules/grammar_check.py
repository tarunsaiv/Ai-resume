# grammar_check.py
import os
import re
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

MODEL = "gpt-4o-mini"

# Resume section headers we should NOT correct
RESUME_HEADERS = {
    "experience", "education", "projects", "skills", "summary", 
    "work experience", "work history", "certifications"
}

SYSTEM_PROMPT = """
You are a resume grammar checker.

STRICT RULES:
- Correct ONLY true grammar errors (tense, subject–verb agreement, typos).
- DO NOT rewrite stylistically correct sentences.
- DO NOT add periods unless grammatically required.
- DO NOT add or expand content (e.g., MS → Master of Science).
- DO NOT rewrite bullet points unless there's an actual error.
- DO NOT modify section headers such as 'Experience', 'Education', etc.
- Keep the meaning 100% unchanged.
- Keep bullet formatting intact.
- If the line is already correct, return it unchanged.
"""

def is_header(line: str):
    """Identify resume section headers."""
    clean = line.strip().lower()
    return clean in RESUME_HEADERS or len(clean.split()) <= 2

def is_real_change(original, corrected):
    """
    Check whether the correction is meaningful or just stylistic/punctuation.
    """

    # Ignore punctuation-only changes
    if re.sub(r"[^\w\s]", "", original).lower() == re.sub(r"[^\w\s]", "", corrected).lower():
        return False

    # Ignore case-only changes
    if original.lower() == corrected.lower():
        return False

    # Ignore single-word synonym swaps (heuristic)
    if len(original.split()) == len(corrected.split()):
        diff = sum(o != c for o, c in zip(original.split(), corrected.split()))
        if diff == 1:
            return False

    return True


def check_sentence(original):
    """Send one line to the model for correction."""
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Correct ONLY if there's a REAL grammar mistake:\n{original}"
            }
        ],
        max_tokens=80,
        temperature=0.0
    )

    return response.choices[0].message.content.strip()


def grammar_suggestions(text):
    """
    Perform resume-appropriate grammar correction:
    - Skips headers
    - Ignores stylistic rewrites
    - Returns only meaningful grammar fixes
    """
    results = []
    lines = text.split("\n")

    for line_index, line in enumerate(lines, start=1):
        clean_line = line.strip()
        if not clean_line:
            continue

        # Ignore header lines completely
        if is_header(clean_line):
            continue

        corrected = check_sentence(clean_line)

        # Only show suggestion if it's a REAL grammar improvement
        if corrected != clean_line and is_real_change(clean_line, corrected):
            results.append({
                "line": line_index,
                "original": clean_line,
                "corrected": corrected,
                "explanation": "Corrected true grammar errors while preserving meaning."
            })

        # Safety limit
        if len(results) >= 20:
            break

    return results
