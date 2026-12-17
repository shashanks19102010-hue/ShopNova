"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
export default function ResetPasswordPage(){const params=useSearchParams();const router=useRouter();const [password,setPassword]=useState('');async function submit(e:React.FormEvent){e.preventDefault();try{await apiFetch('/auth/reset-password',{method:'POST',auth:false,body:JSON.stringify({token:params.get('token'),password})});toast.success('Password updated');router.push('/login');}catch(e){toast.error(e instanceof Error?e.message:'Unable to reset password');}}return <div className="container-shell flex min-h-[60vh] items-center justify-center py-12"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-7 shadow-card"><p className="eyebrow">Account recovery</p><h1 className="mt-2 text-2xl font-black">Choose a new password</h1><input required minLength={10} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="form-input mt-5" placeholder="At least 10 characters"/><Button className="mt-4 w-full">Save password</Button></form></div>}
