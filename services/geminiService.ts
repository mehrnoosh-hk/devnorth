import { GoogleGenAI, Type } from "@google/genai";
import { Skill, EvaluationFeedback } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateInterviewGuide = async (
  roleTitle: string,
  skill: Skill
): Promise<{ questions: string[]; criteria: string[] }> => {
  try {
    const qCount = skill.questionCount || 1;
    const prompt = `
      I am hiring for a ${roleTitle}.
      I need to evaluate the candidate on the following skill: "${skill.name}".
      Skill Description: ${skill.description}
      ${skill.customPrompt ? `Additional Instructions for question generation: ${skill.customPrompt}` : ''}

      Please provide:
      1. ${qCount} specific behavioral or situational interview question(s) to assess this skill at a Senior/Staff level.
      2. 3 bullet points describing "What Good Looks Like" (positive indicators) for the answer.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert Engineering Manager. You specialize in behavioral interviewing for Senior, Staff, and Principal engineers. You are technical, objective, and look for depth in system architecture, team leadership, and business impact.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            criteria: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["questions", "criteria"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Error generating guide:", error);
    return {
      questions: ["Error generating questions. Please try again."],
      criteria: ["Error generating criteria."]
    };
  }
};

export const evaluateFullSession = async (
  roleTitle: string,
  skillName: string,
  questions: string[],
  answers: string[],
  criteria: string[]
): Promise<EvaluationFeedback[]> => {
  const sessionData = questions.map((q, i) => ({
    question: q,
    answer: answers[i] || "No answer provided."
  }));

  const prompt = `
    Role: ${roleTitle}
    Skill Area: ${skillName}
    Success Criteria for this skill: ${criteria.join(", ")}

    Please evaluate the following interview session consisting of ${questions.length} questions.
    
    Session Data:
    ${JSON.stringify(sessionData, null, 2)}

    For each question-answer pair, provide:
    1. A score from 1 to 5.
    2. Specific strengths.
    3. Areas for improvement/growth.
    4. An 'aiOriginScore' from 0 to 100.
       - 0-30: High confidence the answer is human-written (contains specific idiosyncratic details, colloquialisms, or non-linear thought).
       - 70-100: High confidence the answer is AI-generated (highly structured, overly formal, lacks specific personal anecdotes, or uses generic 'textbook' examples).
    5. An 'aiOriginReason': A concise (1-2 sentences) explanation of why you gave this origin score, highlighting specific linguistic cues (e.g., "Highly conversational phrasing and specific anecdotal detail suggest human origin" or "Overly structured bullet points and generic advice suggest AI generation").
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are a highly senior technical interviewer. Provide critical, constructive, and detailed feedback for each answer. Ensure scores are consistent with seniority expectations. You also act as a forensic linguist to detect if answers were likely pasted from an LLM.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            strengths: { type: Type.STRING },
            improvements: { type: Type.STRING },
            aiOriginScore: { type: Type.NUMBER, description: "Likelihood score that the text is AI-generated (0-100)" },
            aiOriginReason: { type: Type.STRING, description: "Reasoning for the AI/Human probability score" }
          },
          required: ["score", "strengths", "improvements", "aiOriginScore", "aiOriginReason"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

export const generateSessionSummaryReport = async (
  roleTitle: string,
  skillName: string,
  feedbacks: EvaluationFeedback[]
): Promise<string> => {
  const avgScore = feedbacks.reduce((a, b) => a + b.score, 0) / feedbacks.length;
  const avgAiOrigin = feedbacks.reduce((a, b) => a + b.aiOriginScore, 0) / feedbacks.length;
  
  const prompt = `
    Role: ${roleTitle}
    Skill Evaluated: ${skillName}
    Average Score: ${avgScore.toFixed(1)}/5
    Average AI Origin Likelihood: ${avgAiOrigin.toFixed(0)}%

    Based on the scores and feedback provided for the individual answers, write a professional summary report (approx 150 words).
    Highlight the overall seniority level displayed, key technical or leadership gaps, and a final "Readiness Verdict".
    If the AI origin likelihood is high (e.g. > 60%), include a subtle note about the 'consistency and structure' of the responses potentially indicating non-organic input.
    Use professional, encouraging, yet direct language.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "You are an executive engineering coach. Your goal is to provide a concise, high-level summary of a candidate's readiness for a Senior/Tech Lead role based on their interview performance.",
    }
  });

  return response.text || "No summary available.";
};