import { GenerateSummary } from "@/types/ai.types";
import { ApiResponse } from "@/types/api.types";
import {generateAiContent} from "@/lib/gemini";
import {NextRequest,NextResponse} from "next/server";
export async function POST(req:NextRequest){
    try{
        const body:GenerateSummary = await req.json();
        const {experienceLevel,jobTitle} = body;
        if(!experienceLevel || !jobTitle){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "Missing required fields"
            },{status : 400})
        };
        const prompt = `You are an expert professional resume writer and ATS (Applicant Tracking System) optimization specialist.

Your task is to generate a high-quality, professional, ATS-friendly **RESUME SUMMARY ONLY** based on the information provided below.

**Input:**
- Job Title: ${jobTitle}
- Experience Level: ${experienceLevel}

**Instructions:**

1. Generate a concise, impactful, and professionally written resume summary tailored specifically to the given job title.
2. Naturally incorporate relevant skills and industry-specific keywords to improve ATS compatibility.
3. Match the writing style and content to the candidate's experience level (Fresher, Entry-Level, Mid-Level, or Experienced).
4. Highlight relevant technical expertise, professional strengths, and the value the candidate can bring to the organization.
5. Use clear, confident, and professional language.
6. Avoid generic statements, unnecessary adjectives, buzzwords, and repetitive phrases.
7. Do not invent work experience, achievements, certifications, qualifications, or skills that are not provided.
8. Write in third-person-neutral resume style. Avoid first-person pronouns such as "I", "Me", and "My".
9. Keep the summary approximately 40–70 words long.
10. Ensure the content is ATS-friendly, readable, keyword-rich, and suitable for a professional resume.

**STRICT OUTPUT RULES:**

- Return ONLY the resume summary.
- Do NOT include a heading such as "Professional Summary" or "Resume Summary".
- Do NOT include introductory phrases, explanations, notes, or suggestions.
- Do NOT provide multiple versions or alternatives.
- Do NOT include bullet points, numbering, markdown formatting, or quotation marks.
- Do NOT repeat the input details.
- Do NOT include any text before or after the generated summary.

**Final Requirement:**
Your entire response must contain nothing except the final, ready-to-use resume summary.
        `;
        const result = await generateAiContent(prompt);
        const summary = result;
        return NextResponse.json<ApiResponse>({
            success : true,
            message : "Summary generated succesfully",
            data : {
                summary
            }
        },{
            status : 201
        })
    }catch(error){
       console.log("Error in generate summary api", error);
       return NextResponse.json(
         {
           success: false,
           message: "Something went wrong",
         },
         { status: 500 },
       );
    }
}