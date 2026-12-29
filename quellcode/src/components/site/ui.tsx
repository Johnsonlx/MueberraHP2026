import type { ReactNode } from "react";
import type { Lang } from "@/config/languages";
import type { Doc } from "@/config/content";
import type { Media } from "@/lib/media";

export function Picture({ media, lang, sizes, eager, className }: { media: Media; lang: Lang; sizes: string; eager?: boolean; className?: string }) {
  return <img className={className} src={media.src} srcSet={media.srcSet} sizes={sizes} width={media.width} height={media.height} alt={media.alt[lang] ?? ""} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />;
}

/** Schalenform: oben gerade, unten rund. Ohne Bild erscheint die Schale in der Farbe des Themas. */
export function Bowl({ media, lang, tone = "nane", sizes = "(max-width: 800px) 60vw, 30vw", eager }: { media?: Media; lang: Lang; tone?: string; sizes?: string; eager?: boolean }) {
  return (
    <div className="bowl" data-tone={tone}>
      <span className="bowl-dots" aria-hidden="true"><i /><i /></span>
      <div className="bowl-body">{media && <Picture media={media} lang={lang} sizes={sizes} eager={eager} />}</div>
    </div>
  );
}

const safeHref = (u: unknown) => (typeof u === "string" && /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(u) ? u : undefined);

/** Gibt den gespeicherten Text als React-Elemente aus. Es wird nie HTML aus der Datenbank eingesetzt. */
export function RichText({ doc, media, lang }: { doc: unknown; media: Map<string, Media>; lang: Lang }): ReactNode {
  const walk = (n: Doc, i: number): ReactNode => {
    const kids = n.content?.map(walk);
    switch (n.type) {
      case "doc": return <div className="rich" key={i}>{kids}</div>;
      case "paragraph": return kids?.length ? <p key={i}>{kids}</p> : null;
      case "heading": return n.attrs?.level === 3 ? <h3 key={i}>{kids}</h3> : <h2 key={i}>{kids}</h2>;
      case "bulletList": return <ul key={i}>{kids}</ul>;
      case "orderedList": return <ol key={i}>{kids}</ol>;
      case "listItem": return <li key={i}>{kids}</li>;
      case "blockquote": return <blockquote key={i}>{kids}</blockquote>;
      case "horizontalRule": return <hr key={i} />;
      case "hardBreak": return <br key={i} />;
      case "image": {
        const m = media.get(String(n.attrs?.mediaId ?? ""));
        return m ? <figure key={i}><Picture media={m} lang={lang} sizes="(max-width: 800px) 100vw, 720px" /></figure> : null;
      }
      case "text": return (n.marks ?? []).reduce<ReactNode>((el, m) => {
        if (m.type === "bold") return <strong key={i}>{el}</strong>;
        if (m.type === "italic") return <em key={i}>{el}</em>;
        if (m.type === "underline") return <u key={i}>{el}</u>;
        const to = m.type === "link" ? safeHref(m.attrs?.href) : undefined;
        return to ? <a key={i} href={to} rel={to.startsWith("http") ? "noopener noreferrer" : undefined}>{el}</a> : el;
      }, (n.text ?? "") as ReactNode);
      default: return null;
    }
  };
  return doc && typeof doc === "object" ? walk(doc as Doc, 0) : null;
}
