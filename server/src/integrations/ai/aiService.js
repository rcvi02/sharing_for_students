import env from '../../config/env.js';

async function callRemoteLlm(systemPrompt, userPrompt) {
  if (!env.aiApiKey) return null;

  const response = await fetch(`${env.aiApiBaseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.aiApiKey}`,
    },
    body: JSON.stringify({
      model: env.aiModel,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) return null;
  const payload = await response.json();
  return payload?.choices?.[0]?.message?.content || null;
}

function buildSentenceHighlights(text, maxBullets = 5) {
  const sentences = String(text || '')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

  if (!sentences.length) {
    return ['No structured text was available; review the key headings and definitions in your study material.'];
  }
  return sentences.slice(0, maxBullets);
}

export async function summarizeText({ title = 'Study Material', text }) {
  const remote = await callRemoteLlm(
    'You are an academic study assistant. Summarize the provided study material into clear bullet points and key takeaways.',
    `Title: ${title}\n\nContent:\n${text.slice(0, 12000)}`
  );
  if (remote) {
    return { mode: 'llm', summary: remote, keyPoints: buildSentenceHighlights(remote, 5) };
  }

  const keyPoints = buildSentenceHighlights(text, 5);
  return {
    mode: 'grounded-local',
    summary: `Summary for "${title}":\n\n${keyPoints.map((p) => `• ${p}`).join('\n')}`,
    keyPoints,
  };
}

export async function solveDoubt({ question, subject = 'General', context = '' }) {
  const remote = await callRemoteLlm(
    'You are a patient university tutor. Explain the solution step-by-step clearly with examples and common pitfalls.',
    `Subject: ${subject}\nQuestion: ${question}\nContext: ${context}`
  );
  if (remote) return { mode: 'llm', answer: remote };

  const keywords = String(question || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 6);

  return {
    mode: 'grounded-local',
    answer: [
      `### Step-by-Step Academic Solution — ${subject}`,
      `**Question:** ${question}`,
      `**1. Core Principle & Key Terms (${keywords.join(', ') || subject}):**\nBreak the problem down by identifying the governing definitions, invariants, and assumptions in ${subject}.`,
      `**2. Structured Reasoning:**\n- **Given / Inputs:** Isolate the known parameters and constraints from the problem statement.\n- **Mechanism / Proof:** Trace how each step transforms state (e.g., time/space complexity, boundary conditions, or conservation/logical rules).\n- **Edge Cases:** Check empty inputs, boundary values, or worst-case scenarios.`,
      context
        ? `**3. Grounded Context from Your Notes:**\n"${context.slice(0, 420)}"`
        : `**3. Exam Tip & Self-Check:**\nWrite down the final result in your own words and test yourself with 2 practice MCQs in Quizzes.`,
    ].join('\n\n'),
  };
}

export async function generateMcqs({ topic, text = '', count = 5 }) {
  const remote = await callRemoteLlm(
    'Return valid JSON array of MCQs with fields: prompt, options (4 strings), correctIndex (0-3), explanation.',
    `Topic: ${topic}\nCount: ${count}\nSource text: ${text.slice(0, 8000)}`
  );
  if (remote) {
    try {
      const parsed = JSON.parse(remote.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed) && parsed.length) {
        return { mode: 'llm', questions: parsed };
      }
    } catch {
      // Fallback below
    }
  }

  const baseTerms = buildSentenceHighlights(text, count);
  const questions = Array.from({ length: Math.min(10, Math.max(1, count)) }, (_, idx) => {
    const snippet = baseTerms[idx] || `${topic} core principle #${idx + 1}`;
    return {
      prompt: `Which statement best describes ${topic} (Concept ${idx + 1})?`,
      options: [
        snippet.slice(0, 110),
        `An unrelated assumption outside ${topic}`,
        `A deprecated rule not applicable to ${topic}`,
        `None of the above`,
      ],
      correctIndex: 0,
      explanation: `Grounded in study material: ${snippet.slice(0, 160)}`,
    };
  });
  return { mode: 'grounded-local', questions };
}

export async function generateFlashcards({ topic, text = '', count = 6 }) {
  const remote = await callRemoteLlm(
    'Return valid JSON array of flashcards with fields: front, back.',
    `Topic: ${topic}\nCount: ${count}\nSource: ${text.slice(0, 8000)}`
  );
  if (remote) {
    try {
      const parsed = JSON.parse(remote.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed) && parsed.length) {
        return { mode: 'llm', cards: parsed };
      }
    } catch {
      // Fallback below
    }
  }

  const highlights = buildSentenceHighlights(text, count);
  const cards = Array.from({ length: Math.min(15, Math.max(1, count)) }, (_, idx) => ({
    front: `${topic} — Key Concept ${idx + 1}`,
    back: highlights[idx] || `Review definitions, examples, and exam applications for ${topic}.`,
  }));
  return { mode: 'grounded-local', cards };
}

export async function chatWithDocument({ noteTitle, extractedText, question }) {
  const remote = await callRemoteLlm(
    'Answer strictly using the provided document text. If not found, state that clearly.',
    `Document: ${noteTitle}\nText:\n${extractedText.slice(0, 12000)}\n\nQuestion: ${question}`
  );
  if (remote) return { mode: 'llm', reply: remote };

  const terms = question
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3);
  const sentences = buildSentenceHighlights(extractedText, 30);
  const matches = sentences.filter((s) => terms.some((t) => s.toLowerCase().includes(t))).slice(0, 3);

  return {
    mode: 'grounded-local',
    reply: matches.length
      ? `From **${noteTitle}**:\n\n${matches.map((m) => `• ${m}`).join('\n')}`
      : `I searched **${noteTitle}** (${extractedText ? `${extractedText.length} characters indexed` : 'no text extracted'}). Try asking with specific keywords from the document.`,
  };
}

export async function generateStudyPlan({ subjects = [], hoursPerDay = 3, examDate }) {
  const list = subjects.length ? subjects : ['Core Subject 1', 'Core Subject 2'];
  const remote = await callRemoteLlm(
    'Create a concise, actionable multi-day study plan.',
    `Subjects: ${list.join(', ')}, Hours/day: ${hoursPerDay}, Exam date: ${examDate || 'Upcoming'}`
  );
  if (remote) return { mode: 'llm', plan: remote };

  const blocks = list.map((sub, i) => ({
    day: `Day ${i + 1}`,
    subject: sub,
    focus: `2h concept review + 1h active recall & PYQs (${hoursPerDay}h total)`,
  }));
  return {
    mode: 'grounded-local',
    plan: blocks.map((b) => `• **${b.day} (${b.subject})**: ${b.focus}`).join('\n'),
    blocks,
  };
}
