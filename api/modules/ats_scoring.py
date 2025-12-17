# ats_scoring.py

import re

SECTION_HEADERS = [
    "experience", "work experience", "education", "skills",
    "projects", "certifications", "summary"
]

def score_headers(text):
    score = 0
    found = []
    for h in SECTION_HEADERS:
        if h.lower() in text.lower():
            score += 10
            found.append(h)
    return score, found

def score_formatting(text):
    bullet_score = len(re.findall(r"•|-|\*", text))
    return min(bullet_score, 20)

def score_length(text):
    words = len(text.split())
    if 400 <= words <= 900:
        return 20
    return 10 if 200 <= words <= 1200 else 5

def ats_score(text):
    h_score, used_headers = score_headers(text)
    f_score = score_formatting(text)
    l_score = score_length(text)

    total = h_score + f_score + l_score
    return {
        "score": total,
        "headers_found": used_headers,
        "formatting_points": f_score,
        "length_points": l_score
    }
