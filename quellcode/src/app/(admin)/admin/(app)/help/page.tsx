import { HELP } from "@/i18n/help";
import { ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() { await requirePage(); const { d, lang } = await ui(); return <><header className="page-h"><h1>{d.help}</h1></header><div className="help">{HELP[lang].map(([q, steps]) => <details key={q} className="panel"><summary>{q}</summary><ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol></details>)}</div></>; }
