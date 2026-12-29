import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/auth-forms";
import { currentStaff } from "@/server/auth";
export default async function P({ searchParams }: { searchParams: Promise<{ reason?: string }> }) { if (await currentStaff()) redirect("/admin"); return <LoginForm note={(await searchParams).reason === "inactive"} />; }
