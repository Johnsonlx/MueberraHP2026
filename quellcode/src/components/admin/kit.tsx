"use client";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import type { AdminDict, AdminKey } from "@/i18n/admin";
import type { Lang } from "@/config/languages";
import type { Media } from "@/lib/media";
import type { Result } from "@/actions/admin";

interface Kit { d: AdminDict; lang: Lang; toast: (msg: string, bad?: boolean) => void; confirm: (text: string, action: string) => Promise<boolean>; report: (r: Result, okMsg?: AdminKey) => boolean }
const Ctx = createContext<Kit | null>(null);
export const useKit = () => useContext(Ctx)!;

export function KitProvider({ d, lang, children }: { d: AdminDict; lang: Lang; children: ReactNode }) {
  const [note, setNote] = useState<{ msg: string; bad?: boolean; n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ask, setAsk] = useState<{ text: string; action: string; done: (v: boolean) => void } | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const toast = useCallback((msg: string, bad?: boolean) => { setNote({ msg, bad, n: Date.now() }); clearTimeout(timer.current); timer.current = setTimeout(() => setNote(null), bad ? 9000 : 4500); }, []);
  const confirm = useCallback((text: string, action: string) => new Promise<boolean>((done) => { setAsk({ text, action, done }); requestAnimationFrame(() => dlg.current?.showModal()); }), []);
  const report = useCallback((r: Result, okMsg?: AdminKey) => {
    if (r.ok) { if (okMsg) toast(d[okMsg]); return true; }
    toast(d[r.error].includes("{l}") ? d[r.error].replace("{l}", r.detail ?? "") : r.detail ? `${r.detail}: ${d[r.error]}` : d[r.error], true); return false;
  }, [d, toast]);
  const end = (v: boolean) => { ask?.done(v); dlg.current?.close(); setAsk(null); };
  return (
    <Ctx.Provider value={{ d, lang, toast, confirm, report }}>
      {children}
      <div className="toast-area" role="status" aria-live="polite">{note && <div key={note.n} className="toast" data-bad={!!note.bad}><span>{note.msg}</span><button type="button" onClick={() => setNote(null)} aria-label="OK">×</button></div>}</div>
      <dialog ref={dlg} className="dlg small" onCancel={(e) => { e.preventDefault(); end(false); }} aria-labelledby="ask-t">
        {ask && <><h2 id="ask-t">{d.confirmTitle}</h2><p>{ask.text}</p><div className="row"><button type="button" className="b ghost" autoFocus onClick={() => end(false)}>{d.cancel}</button><button type="button" className="b danger" onClick={() => end(true)}>{ask.action}</button></div></>}
      </dialog>
    </Ctx.Provider>
  );
}

export interface AdminMedia extends Media { filename: string; folder: string; bytes: number }
export const FOLDERS = [["general", "fGeneral"], ["food", "fFood"], ["movement", "fMovement"], ["portrait", "fPortrait"], ["social", "fSocial"]] as const;

/** Verkleinert große Fotos schon im Browser. So klappen Uploads vom Handy auch bei langsamer Verbindung. */
export async function shrink(file: File): Promise<File> {
  if (file.size < 1_500_000 && /^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    let blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.88));
    if (blob?.type !== "image/webp") blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.9)); // Safari kann kein WebP schreiben
    return blob ? new File([blob], file.name, { type: blob.type }) : file;
  } catch { return file; }
}

export function CopyBox({ text }: { text: string }) {
  const { d, toast } = useKit();
  return <div className="copybox"><input readOnly value={text} onFocus={(e) => e.target.select()} aria-label={d.link} /><button type="button" className="b" onClick={() => navigator.clipboard.writeText(text).then(() => toast(d.copied))}>{d.copy}</button></div>;
}
