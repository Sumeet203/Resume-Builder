import { redirect } from "next/navigation";

export default async function ResumeAIToolsRedirectPage({
  params,
}: {
  params: Promise<{ resumeId: string }>;
}) {
  const { resumeId } = await params;
  redirect(`/resume/ai-tools?resumeId=${resumeId}`);
}
