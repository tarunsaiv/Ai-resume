import re

STOP = {
    "a","an","the","and","or","but","if","then","else","for","to","of","in","on","with","by","at","as","is","are",
    "am","be","was","were","this","that","these","those","from","over","under","into","out","it","its","you","your",
    "we","our","they","their","i","me","my"
}

def tokenize(text):
    if not text:
        return []
    cleaned = re.sub(r"[^a-zA-Z0-9+.#\- ]", " ", text.lower())
    parts = cleaned.split()
    return [t for t in parts if len(t) > 2 and t not in STOP]

def keyword_gap(resume, jd):
    resume_set = set(tokenize(resume))
    jd_tokens = tokenize(jd)
    missing = []

    for word in jd_tokens:
        if word not in resume_set:
            missing.append(word)

    # unique + filtered
    uniq = list(dict.fromkeys(missing))
    return [t for t in uniq if re.search(r"[a-z]", t)]
