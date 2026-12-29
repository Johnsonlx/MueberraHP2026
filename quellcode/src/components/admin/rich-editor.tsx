"use client";
import Image from "@tiptap/extension-image";
import { EditorContent, useEditor, useEditorState, type Editor as Tiptap } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import type { Doc } from "@/config/content";
import { useKit, type AdminMedia } from "./kit";
import { MediaPicker } from "./media";

const MediaImage = Image.extend({ addAttributes() { return { ...this.parent?.(), mediaId: { default: null } }; } });
const withSrc = (n: Doc, media: AdminMedia[]): Doc => n.type === "image" ? { ...n, attrs: { ...n.attrs, src: media.find((m) => m.id === n.attrs?.mediaId)?.src ?? "/brand/icon.svg" } } : { ...n, ...(n.content ? { content: n.content.map((c) => withSrc(c, media)) } : {}) };

export function RichEditor({ value, onChange, media, lang, labelledBy }: { value: unknown; onChange: (v: Doc) => void; media: AdminMedia[]; lang: string; labelledBy: string }) {
  const emit = useRef(onChange); emit.current = onChange;
  const ed = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, strike: false, link: { openOnClick: false, protocols: ["http", "https", "mailto", "tel"] } }), MediaImage],
    content: value ? withSrc(value as Doc, media) : "",
    editorProps: { attributes: { class: "rich-area", lang, "aria-labelledby": labelledBy, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => emit.current(JSON.parse(JSON.stringify(editor.getJSON())) as Doc),
  });
  return <div className="rich-box">{ed && <Body ed={ed} media={media} />}</div>;
}
function Body({ ed, media }: { ed: Tiptap; media: AdminMedia[] }) {
  const { d } = useKit(); const [pick, setPick] = useState(false); const [url, setUrl] = useState<string | null>(null); const link = useRef<HTMLInputElement>(null);
  const on = useEditorState({ editor: ed, selector: ({ editor: e }) => ({ b: e.isActive("bold"), i: e.isActive("italic"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), q: e.isActive("blockquote"), a: e.isActive("link") }) });
  useEffect(() => { if (url !== null) link.current?.focus(); }, [url === null]); // eslint-disable-line react-hooks/exhaustive-deps
  const B = (label: string, act: () => void, active?: boolean) => <button type="button" aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={act}>{label}</button>;
  const c = () => ed.chain().focus();
  const apply = () => { const u = (url ?? "").trim(); if (!u) c().extendMarkRange("link").unsetLink().run(); else c().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|tel:|\/|#)/.test(u) ? u : `https://${u}` }).run(); setUrl(null); };
  return (
    <>
      <div className="rich-bar" role="toolbar" aria-label={d.edit}>
        {B(d.h2, () => c().toggleHeading({ level: 2 }).run(), on.h2)}{B(d.h3, () => c().toggleHeading({ level: 3 }).run(), on.h3)}{B(d.bold, () => c().toggleBold().run(), on.b)}{B(d.italic, () => c().toggleItalic().run(), on.i)}{B(d.ul, () => c().toggleBulletList().run(), on.ul)}{B(d.ol, () => c().toggleOrderedList().run(), on.ol)}{B(d.quote, () => c().toggleBlockquote().run(), on.q)}{B(d.link, () => setUrl(ed.getAttributes("link").href ?? ""), on.a)}{B(d.image, () => setPick(true))}{B(d.undo, () => c().undo().run())}{B(d.redo, () => c().redo().run())}
      </div>
      {url !== null && <div className="rich-link"><label>{d.linkAsk}<input ref={link} value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } if (e.key === "Escape") setUrl(null); }} /></label><button type="button" className="b" onClick={apply}>{d.apply}</button></div>}
      <EditorContent editor={ed} />
      {pick && <MediaPicker media={media} onClose={() => setPick(false)} onPick={(id) => { setPick(false); const m = media.find((x) => x.id === id); c().insertContent({ type: "image", attrs: { mediaId: id, src: m?.src ?? "/brand/icon.svg" } }).run(); }} />}
    </>
  );
}
