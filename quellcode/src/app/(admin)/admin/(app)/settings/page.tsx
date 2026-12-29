import { SettingsForm } from "@/components/admin/forms";
import { listMedia, ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() { const [{ db }, { d }] = await Promise.all([requirePage("configure"), ui()]); const [{ data }, media] = await Promise.all([db.from("settings").select("key,data"), listMedia(db)]); return <><header className="page-h"><h1>{d.settings}</h1></header><SettingsForm media={media} initial={Object.assign({}, ...(data ?? []).map((r) => r.data))} /></>; }
