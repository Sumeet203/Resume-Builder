import { GenerateSkills } from "@/types/ai.types";
import { ApiResponse } from "@/types/api.types";
import {generateAiContent} from "@/lib/gemini";
import {NextRequest,NextResponse} from "next/server";
export async function POST(req:NextRequest){
    try{
        const body:GenerateSkills = await req.json();
        const {experienceLevel,jobTitle} = body;
        if(!experienceLevel || !jobTitle){
            return NextResponse.json<ApiResponse>({
                success : false,
                message : "Missing required fields"
            },{status : 400})
        };
        const prompt = `You are an expert technical resume writer and ATS optimization specialist.

Your task is to generate a relevant, professional, and ATS-friendly list of **TECHNICAL SKILLS ONLY** based on the candidate's information.

**Input:**
- Job Title: ${jobTitle}
- Experience Level: ${experienceLevel}

**Instructions:**

1. Generate technical skills relevant to the given job title.
2. Prioritize programming languages, frameworks, libraries, databases, developer tools, platforms, technologies, and technical methodologies.
3. Include relevant industry-standard technical keywords that improve ATS compatibility.
4. Consider the candidate's experience level when selecting skills.
5. If existing skills are provided, organize and refine them rather than unnecessarily repeating them.
6. Include additional relevant technical skills only when they are reasonably associated with the candidate's stated expertise.
7. Do not assume proficiency in technologies that are not supported by the provided information.
8. Avoid duplicate, irrelevant, outdated, or overly generic skills.
9. Do not include soft skills, personality traits, communication skills, leadership qualities, or interpersonal abilities.
10. Keep the output concise and relevant, ideally 8–15 skills.

**STRICT OUTPUT RULES:**

- Return ONLY technical skills.
- Do NOT generate a heading such as "Technical Skills".
- Do NOT include explanations, descriptions, or introductory text.
- Do NOT include bullet points or numbering.
- Do NOT include proficiency levels or experience durations.
- Do NOT include soft skills or non-technical abilities.
- Separate each skill using a comma.
- Do NOT invent skills or claim expertise without supporting information.

Example Output:
[
"Javascript",
"Typescript",
"Next.js",
"Node.js",
"Express.js",
"MongoDB",
"Docker"
]

**Final Requirement:**
Return only the json array`;
        const result = await generateAiContent(prompt);
        const skills = result;
        return NextResponse.json<ApiResponse>({
            success : true,
            message : "Skills generated succesfully",
            data : {
                skills
            }
        },{
            status : 201
        })
    }catch(error){
    console.log("Error in generate skills api", error);
       return NextResponse.json(
         {
           success: false,
           message: "Something went wrong",
         },
         { status: 500 },
       );
    }
}