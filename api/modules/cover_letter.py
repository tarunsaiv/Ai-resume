# cover_letter.py

import os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Tone mapping for easy user selection
TONE_MAP = {
    "formal": "a polished, professional, and respectful tone",
    "enthusiastic": "an energetic, motivated, and positive tone",
    "concise": "a brief, clear, and efficient tone",
    "persuasive": "a confident, compelling, and strategically persuasive tone",
}

def generate_cover_letter(resume_text: str, jd_text: str, tone: str = "formal"):
    """
    Generates a personalized, ATS-friendly cover letter using OpenAI GPT models.
    Ensures:
    - No fabricated experience
    - Strong structure
    - Tone customization
    - Resume relevance
    """

    tone_desc = TONE_MAP.get(tone.lower(), TONE_MAP["formal"])

    prompt = f"""
You are a professional cover-letter writer who creates *ATS-optimized*, *job-targeted*,
and *human-like* cover letters.

Write a cover letter using **{tone_desc}** based strictly on the resume and job description.

---------------------------
RESUME:
{resume_text}
---------------------------

JOB DESCRIPTION:
{jd_text}
---------------------------

FOLLOW THESE RULES STRICTLY:
• Do NOT invent experience, skills, certifications, or achievements missing from the resume.
• Use natural, professional language — avoid clichés or AI-sounding phrasing.
• Personalize the letter so that it sounds like a real candidate tailored it.
• Use this structure:
    1. Opening paragraph → enthusiasm + role alignment.
    2. Middle paragraph → tie *real resume achievements* to job requirements.
    3. Culture-fit + motivation paragraph.
    4. Short, confident closing paragraph with a call to action.
• Use keywords from the job description *only when they match resume content*.
• Length: 3–4 short paragraphs.
• Output ONLY the cover letter. No explanations.

Now write the full cover letter.
"""

    response = client.chat.completions.create(
        model="gpt-4o-mini",       # 🔥 Best lightweight model for writing tasks
        messages=[
            {
                "role": "system",
                "content": "You generate high-quality, personalized, ATS-friendly cover letters."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        max_tokens=600,
        temperature=0.35,          # Balanced for professionalism
    )

    # NEW OpenAI SDK: choices[n].message.content
    return response.choices[0].message.content.strip()
