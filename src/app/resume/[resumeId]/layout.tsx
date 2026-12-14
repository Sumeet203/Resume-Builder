import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/getCurrentUser";

export default async function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    await getCurrentUser();
  } catch {
    redirect("/auth/login");
  }

  return <div className="min-h-screen bg-surface text-on-surface">{children}</div>;
}
