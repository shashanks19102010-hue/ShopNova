import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() { return <div className="container-shell py-24 text-center"><p className="eyebrow">404 · Not quite here</p><h1 className="mt-3 text-4xl font-black tracking-tight">This page took a different turn.</h1><p className="mt-3 text-sm text-slate-500">Let us get you back to something good.</p><Link href="/"><Button className="mt-6">Back to home</Button></Link></div>; }
