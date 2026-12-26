import { z } from "zod";
import { generateAiContent } from "@/lib/gemini";

export const ATSAnalysisOutputSchema = z.object({
  overallScore: z.number().min(0).max(100),
  scoreCategory: z.string().min(1),
  summary: z.string().min(1),
  categoryScores: z.object({
    keywordMatch: z.number().min(0).max(100),
    skillsMatch: z.number().min(0).max(100),
    experienceRelevance: z.number().min(0).max(100),
    projectsRelevance: z.number().min(0).max(100),
    summaryQuality: z.number().min(0).max(100),
    formattingReadability: z.number().min(0).max(100),
  }),
  strengths: z.array(z.string()).default([]),
  missingKeywords: z
    .object({
      importantKeywords: z.array(z.string()).default([]),
      technicalSkills: z.array(z.string()).default([]),
      toolsAndTechnologies: z.array(z.string()).default([]),
      roleTerminology: z.array(z.string()).default([]),
    })
    .default({
      importantKeywords: [],
      technicalSkills: [],
      toolsAndTechnologies: [],
      roleTerminology: [],
    }),
  improvements: z.array(z.string()).default([]),
  recommendedSkills: z.array(z.string()).default([]),
  recommendedAdditions: z.array(z.string()).default([]),
  actionableSuggestions: z
    .array(
      z.object({
        problem: z.string(),
        whyItMatters: z.string(),
        suggestedImprovement: z.string(),
        priority: z.enum(["High", "Medium", "Low"]),
        section: z.string(),
      })
    )
    .default([]),
  jobDescriptionMatch: z
    .object({
      matchScore: z.number().min(0).max(100),
      matchedRequirements: z.array(z.string()).default([]),
      missingRequirements: z.array(z.string()).default([]),
      strongestAreas: z.array(z.string()).default([]),
    })
    .nullable()
    .optional(),
});

export type ATSAnalysisOutput = z.infer<typeof ATSAnalysisOutputSchema>;

const SkillsArraySchema = z.array(z.string().min(1));

export const ResumeRecommendationItemSchema = z.object({
  title: z.string().min(1),
  reason: z.string().min(1),
  priority: z.enum(["High", "Medium", "Low"]),
  section: z.string().min(1),
  actionLabel: z.string().min(1),
  step: z.number().min(1).max(6).default(1),
});

export const ResumeRecommendationsOutputSchema = z.object({
  recommendations: z.array(ResumeRecommendationItemSchema).min(1).max(6),
});

export type ResumeRecommendationItem = z.infer<
  typeof ResumeRecommendationItemSchema
>;

function extractJsonPayload(raw: string): unknown {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const startObj = cleaned.indexOf("{");
    const endObj = cleaned.lastIndexOf("}");
    if (startObj !== -1 && endObj > startObj) {
      return JSON.parse(cleaned.slice(startObj, endObj + 1));
    }
    const startArr = cleaned.indexOf("[");
    const endArr = cleaned.lastIndexOf("]");
    if (startArr !== -1 && endArr > startArr) {
      return JSON.parse(cleaned.slice(startArr, endArr + 1));
    }
    throw new Error("Malformed JSON returned by Gemini AI.");
  }
}

export async function analyzeResumeWithATS(params: {
  resumeText: string;
  targetJobRole: string;
  jobDescription?: string;
}): Promise<ATSAnalysisOutput> {
  const { resumeText, targetJobRole, jobDescription } = params;
  const currentDate = new Date().toISOString().slice(0, 10);

  const prompt = `You are an expert ATS (Applicant Tracking System) evaluator, technical recruiter, and career architect.

Today's date is ${currentDate} (YYYY-MM-DD). Use this exact date when evaluating every date in the resume. A date is in the future only when it is later than today's date. Do not call a past or current date future-dated. In particular, a range ending in "Present" is not future-dated just because its start month is later than a date from your training data. Mention a future-date problem only when the resume itself contains a date after ${currentDate}.

Evaluate the resume below for the target role: "${targetJobRole}".
${jobDescription ? `\nJob Description provided by the user:\n${jobDescription}\n` : ""}

Resume Content:
${resumeText}

Scoring Methodology (0-100):
- keywordMatch (25%): Alignment with role-specific keywords and terminology.
- skillsMatch (20%): Relevance and clarity of technical and domain skills.
- experienceRelevance (20%): Relevance of work experience, internships, or leadership.
- projectsRelevance (15%): Quality, tech stack clarity, and measurable impact of projects.
- summaryQuality (10%): Clarity and focus of the professional summary.
- formattingReadability (10%): Section completeness, structure, and action-oriented phrasing.

Strict Rules:
1. Be realistic and objective; never inflate scores or fabricate experience.
2. Do NOT encourage claiming skills the user does not possess. Distinguish between content missing from the resume and skills the user may want to learn.
3. Compute overallScore consistently with the categoryScores.
4. Provide scoreCategory as one of: "Excellent Match", "Strong Match", "Moderate Match", "Needs Improvement".
5. If jobDescription is provided, populate jobDescriptionMatch; otherwise set jobDescriptionMatch to null.
6. Return ONLY valid JSON matching the exact schema below. No markdown fences or extra commentary.
7. Keep every string concise, plain text, and readable. Do not include HTML entities (such as &#x20;), markdown formatting, or decorative arrow separators (such as --->). Include normal spaces between words.

Required JSON Schema:
{
  "overallScore": 78,
  "scoreCategory": "Strong Match",
  "summary": "2-3 sentence assessment explaining the score calculation and key takeaways.",
  "categoryScores": {
    "keywordMatch": 80,
    "skillsMatch": 82,
    "experienceRelevance": 72,
    "projectsRelevance": 85,
    "summaryQuality": 74,
    "formattingReadability": 78
  },
  "strengths": ["..."],
  "missingKeywords": {
    "importantKeywords": ["..."],
    "technicalSkills": ["..."],
    "toolsAndTechnologies": ["..."],
    "roleTerminology": ["..."]
  },
  "improvements": ["..."],
  "recommendedSkills": ["..."],
  "recommendedAdditions": ["..."],
  "actionableSuggestions": [
    {
      "problem": "...",
      "whyItMatters": "...",
      "suggestedImprovement": "...",
      "priority": "High",
      "section": "Work Experience"
    }
  ],
  "jobDescriptionMatch": ${
    jobDescription
      ? `{
    "matchScore": 75,
    "matchedRequirements": ["..."],
    "missingRequirements": ["..."],
    "strongestAreas": ["..."]
  }`
      : "null"
  }
}`;

  const raw = await generateAiContent(prompt);
  const parsed = extractJsonPayload(raw);
  return ATSAnalysisOutputSchema.parse(parsed);
}

export async function generateResumeSummary(params: {
  jobTitle: string;
  experienceLevel: string;
  skills?: string[];
}): Promise<string> {
  const { jobTitle, experienceLevel, skills = [] } = params;
  const prompt = `You are an expert professional resume writer and ATS specialist.
Write a concise, ATS-friendly professional resume summary (45-75 words) for:
- Target Job Title: ${jobTitle}
- Experience Level: ${experienceLevel}
${skills.length ? `- Demonstrated Skills: ${skills.join(", ")}` : ""}

Rules:
- Third-person-neutral style (no "I", "me", "my").
- Do not invent credentials, companies, or unprovided skills.
- Return ONLY the plain-text summary paragraph without headings, quotes, or markdown.`;

  return generateAiContent(prompt);
}

export async function recommendSkills(params: {
  jobTitle: string;
  experienceLevel: string;
}): Promise<string[]> {
  const { jobTitle, experienceLevel } = params;
  const prompt = `You are an expert technical recruiter and ATS specialist.
Suggest 10-14 relevant technical skills (languages, frameworks, databases, tools, methodologies) for:
- Target Job Title: ${jobTitle}
- Experience Level: ${experienceLevel}

Return ONLY a valid JSON array of strings, e.g. ["TypeScript", "React", "Next.js"]. No markdown or extra text.`;

  const raw = await generateAiContent(prompt);
  const parsed = extractJsonPayload(raw);
  return SkillsArraySchema.parse(parsed);
}

export async function generateProjectDescription(params: {
  jobTitle: string;
  experienceLevel: string;
  techStack: string[];
  projectTitle?: string;
}): Promise<string> {
  const { jobTitle, experienceLevel, techStack, projectTitle } = params;
  const prompt = `You are an expert technical resume writer.
Write a crisp, ATS-friendly project description (70-110 words) for:
${projectTitle ? `- Project Name: ${projectTitle}` : ""}
- Target Role: ${jobTitle}
- Experience Level: ${experienceLevel}
- Technologies Used: ${techStack.join(", ")}

Rules:
- Start with strong action verbs (Engineered, Architected, Built, Implemented).
- Highlight architecture, key features, and measurable/practical impact.
- No first-person pronouns, no headings, no markdown. Return plain text only.`;

  return generateAiContent(prompt);
}

export async function generateExperienceDescription(params: {
  jobRole: string;
  experienceLevel: string;
  techStack?: string[];
  yearsOfExperience?: number;
}): Promise<string> {
  const { jobRole, experienceLevel, techStack = [], yearsOfExperience } = params;
  const prompt = `You are an expert technical resume writer.
Write 3-4 concise, action-oriented resume bullet points (80-140 words total) for:
- Role: ${jobRole}
- Experience Level: ${experienceLevel}
${yearsOfExperience !== undefined ? `- Years of Experience: ${yearsOfExperience}` : ""}
${techStack.length ? `- Tech Stack: ${techStack.join(", ")}` : ""}

Rules:
- Use strong action verbs and realistic engineering outcomes.
- No first-person pronouns, no company names, no markdown headings. Return plain text only.`;

  return generateAiContent(prompt);
}

export async function improveResumeContent(content: string): Promise<string> {
  const prompt = `You are an expert resume editor and ATS specialist.
Improve the following resume content for clarity, impact, and ATS readability while preserving all factual details:

Content:
${content}

Rules:
- Do NOT invent new metrics, skills, or achievements not supported by the original text.
- Replace weak phrasing with strong action verbs.
- No first-person pronouns, no headings, no explanations. Return ONLY the improved plain text.`;

  return generateAiContent(prompt);
}

export async function generateResumeRecommendations(params: {
  resumeTitle: string;
  targetJobRole: string;
  resumeText: string;
}): Promise<ResumeRecommendationItem[]> {
  const { resumeTitle, targetJobRole, resumeText } = params;
  const currentDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const prompt = `You are an expert technical recruiter, career coach, and ATS specialist.
Review the user's actual resume below and generate 4 to 5 specific, personalized improvement recommendations.

Current Date: ${currentDate}
Resume Title: ${resumeTitle}
Target Job Role: ${targetJobRole}

Resume Content:
${resumeText || "(Resume is currently empty)"}

Step mapping for navigation:
- 1: Personal Information & Summary
- 2: Education & Certifications
- 3: Skills
- 4: Projects
- 5: Work Experience
- 6: Final Review

Rules:
1. Today's date is ${currentDate}. Any date on or before ${currentDate} is in the past or present — NEVER flag it as a "future date".
2. Base every recommendation strictly on what is present or missing in this specific resume.
2. Explain clearly WHY each change will improve their chances for "${targetJobRole}".
3. Do NOT fabricate skills or experience.
4. Return ONLY valid JSON matching the exact schema below. No markdown fences or extra text.

Required JSON Schema:
{
  "recommendations": [
    {
      "title": "Short actionable title",
      "reason": "Specific explanation grounded in the resume content and target role.",
      "priority": "High",
      "section": "Work Experience",
      "actionLabel": "Edit Experience",
      "step": 5
    }
  ]
}`;

  const raw = await generateAiContent(prompt);
  const parsed = extractJsonPayload(raw);
  const validated = ResumeRecommendationsOutputSchema.parse(parsed);
  return validated.recommendations;
}
