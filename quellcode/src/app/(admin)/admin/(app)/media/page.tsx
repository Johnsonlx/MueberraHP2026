import { MediaLibrary } from "@/components/admin/media";
import { listMedia, ui } from "@/server/admin-data";
import { may, requirePage } from "@/server/auth";
export default async function P() { const [{ staff, db }, { d }] = await Promise.all([requirePage(), ui()]); return <><header className="page-h"><h1>{d.media}</h1></header><MediaLibrary media={await listMedia(db)} canEdit={may(staff, "edit")} /></>; }
