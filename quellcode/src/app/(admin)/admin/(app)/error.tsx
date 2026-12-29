"use client";
import { useKit } from "@/components/admin/kit";
export default function E({ reset }: { reset: () => void }) { const { d } = useKit(); return <div className="panel"><p>{d.eServer}</p><button className="b" onClick={reset}>↻</button></div>; }
