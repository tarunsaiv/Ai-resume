const BASE = "/api";

export async function registerUser(email, password) {
  const res = await fetch(`${BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || err.msg || "Registration failed");
  }

  return res.json();
}

export async function loginUser(email, password) {
  const res = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || err.msg || "Login failed");
  }

  return res.json();
}

export async function analyzeResume(data, token) {
  const res = await fetch(`${BASE}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function parseResumeFile(file, token) {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE}/resumes/parse`, {
    method: "POST",
   headers: { "Authorization": `Bearer ${token}` },
    body: form,
  });

  return res.json();
}
export async function generateCoverLetter(data, token) {
  const res = await fetch("/api/generate-cover-letter", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Error generating cover letter" }));
    throw new Error(err.detail || err.error || "Cover letter generation failed");
  }

  return res.json();
}


export async function getHistory(token) {
  const res = await fetch(`${BASE}/history`, {
    method: "GET",
    headers: { "Authorization": `Bearer ${token}` },

  });
  return res.json();
}

export async function generateImprovements(resume, jd, keywords, grammar, ats) {
  const url = "https://api.openai.com/v1/chat/completions";  // Vite proxy safe

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${import.meta.env.VITE_OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert resume analyst. Provide actionable improvement suggestions."
        },
        {
          role: "user",
          content: `
Resume:
${resume}

Job Description:
${jd}

Missing Keywords:
${keywords.join(", ")}

ATS Issues:
${JSON.stringify(ats)}

Provide 5-7 bullet-point suggestions.
          `
        }
      ],
      temperature: 0.4
    })
  });

  const data = await resp.json();

  if (!data.choices) {
    console.error("OpenAI error:", data);
    throw new Error(data.error?.message || "Failed to generate suggestions");
  }

  return data.choices[0].message.content;
}

