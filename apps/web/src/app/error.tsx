"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) { useEffect(() => { console.error(error); }, [error]); return <div className="container-shell py-24 text-center"><p className="eyebrow">Something unexpected happened</p><h1 className="mt-3 text-3xl font-black">Let us try that again.</h1><p className="mt-2 text-sm text-slate-500">Your items and account are safe. Please retry the page.</p><Button className="mt-6" onClick={reset}>Try again</Button></div>; }
