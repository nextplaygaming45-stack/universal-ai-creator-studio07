const TASKS = {
  story: "Write a complete original story with a compelling opening, clear character motivations, a coherent middle, and a satisfying ending.",
  youtube: "Write a YouTube video script with a strong opening hook, clearly structured sections, natural narration, and a memorable ending.",
  anime: "Write an anime episode screenplay with scene headings, visual action, character motivations, and dialogue. Keep action non-graphic.",
  dialogue: "Write expressive, character-specific dialogue for the described scene. Include speaker labels and brief scene direction.",
  continue: "Continue the supplied story naturally. Preserve its established characters, facts, tone, and events. Do not contradict the provided text."
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export default async (request, context) => {
  if (request.method !== "POST") {
    return json({ error: "Use POST for story generation." }, 405);
  }

  const apiKey = Netlify.env.get("GEMINI_API_KEY");

  if (!apiKey) {
    return json({ error: "AI is not configured. Add GEMINI_API_KEY in Netlify environment variables." }, 503);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request data." }, 400);
  }

  const idea = typeof body.idea === "string" ? body.idea.trim() : "";
  const task = body.task || "story";
  const language = ["Hindi", "English", "Hinglish"].includes(body.language)
    ? body.language : "Hindi";
  const length = ["Short", "Medium", "Detailed"].includes(body.length)
    ? body.length : "Medium";

  if (!idea) return json({ error: "Please describe your idea." }, 400);
  if (idea.length > 10000) return json({ error: "Idea is too long." }, 413);
  if (!Object.hasOwn(TASKS, task)) return json({ error: "Unknown writing mode." }, 400);

  const lengthGuide = {
    Short: "Keep the result concise, around 300-500 words when suitable.",
    Medium: "Give a balanced result, around 600-900 words when suitable.",
    Detailed: "Give a detailed result, around 1000-1500 words when suitable."
  };

  const prompt = `
You are a creative writing assistant.
${TASKS[task]}
Write in ${language}.
${lengthGuide[length]}
Use clear headings where helpful.
Keep content age-appropriate. Avoid graphic violence and sexual content.

USER IDEA:
${idea}
`;

  try {
    const model = "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          role: "user",
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 4096
        }
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return json({
        error: result?.error?.message || "AI service error."
      }, 502);
    }

    const text = (result?.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!text) return json({ error: "AI returned an empty response." }, 502);

    return json({ text });

  } catch {
    return json({ error: "Could not connect to AI service." }, 502);
  }
};
