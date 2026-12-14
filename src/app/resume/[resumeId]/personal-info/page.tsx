import { redirect } from "next/navigation";

export default async function PersonalInfoRedirectPage({
  params,
}: {
  params: Promise<{ resumeId: string }>;
}) {
  const { resumeId } = await params;
  redirect(`/resume/${resumeId}`);
}
