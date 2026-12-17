"use client";
import {create} from "zustand";import {setAccessToken} from "@/lib/api";type User={id:string;name:string;email:string;role:"USER"|"ADMIN"|"SELLER"};type AuthState={user:User|null;isAuthenticated:boolean;setSession:(user:User,token:string)=>void;clearSession:()=>void};
export const useAuthStore=create<AuthState>((set)=>({user:null,isAuthenticated:false,setSession:(user,token)=>{setAccessToken(token);set({user,isAuthenticated:true});},clearSession:()=>{setAccessToken(null);set({user:null,isAuthenticated:false});}}));
