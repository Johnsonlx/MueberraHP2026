import { WelcomeForm } from "@/components/admin/auth-forms";
export default async function P({ searchParams }: { searchParams: Promise<{ token?: string }> }) { return <WelcomeForm token={String((await searchParams).token ?? "")} />; }
