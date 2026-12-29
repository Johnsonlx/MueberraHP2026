import { Mark } from "@/components/site/brand";
import { LangSelect } from "@/components/admin/auth-forms";
export default function L({ children }: { children: React.ReactNode }) { return <main className="auth-page"><div className="auth-art"><Mark /></div><div className="auth-side"><LangSelect />{children}</div></main>; }
