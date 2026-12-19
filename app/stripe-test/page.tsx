"use client";
import {useEffect,useRef,useState} from "react";
import Script from "next/script";
type Form = {mount:(selector:string)=>void;destroy?:()=>void;on:(name:string,cb:(event:unknown)=>void)=>void};
type Checkout = {createForm:(options:{layout:string})=>Form;loadActions:()=>Promise<{type:string;actions?:{confirm:(options:{formConfirmEvent:unknown})=>Promise<unknown>}}>};
type StripeWindow = Window & {Stripe?:(key:string)=>{initCheckoutFormSdk:(options:unknown)=>Checkout}};
export default function StripeTest(){
 const [ready,setReady]=useState(false);
 const [error,setError]=useState("");
 const [started,setStarted]=useState(false);
 const formRef=useRef<Form|null>(null);
 useEffect(()=>()=>{formRef.current?.destroy?.()},[]);
 async function start(){
  setStarted(true);setError("");
  try{
   const key=process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
   const Stripe=(window as StripeWindow).Stripe;
   if(!key?.startsWith("pk_test_")||!Stripe)throw new Error("Test key or Stripe.js unavailable.");
   const response=await fetch("/api/create-checkout-session",{method:"POST"});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error);
   const checkout=Stripe(key).initCheckoutFormSdk({clientSecret:Promise.resolve(data.client_secret),appearance:{theme:"stripe",labels:"auto",inputs:"spaced",variables:{borderRadius:"4px",colorBackground:"#ffffff",colorDanger:"#df1b41",colorPrimary:"#0570de",colorSuccess:"#00c853",colorText:"#30313d",fontFamily:"default",fontSizeBase:"16px",spacingUnit:"4px"}}});
   const form=checkout.createForm({layout:"expanded"});formRef.current=form;form.mount("#checkout-form");
   const result=await checkout.loadActions();
   if(result.type!=="success"||!result.actions)throw new Error("Checkout initialization failed.");
   const actions=result.actions;
   form.on("confirm",async event=>{try{await actions.confirm({formConfirmEvent:event})}catch{setError("Payment confirmation failed. Please try again.")}});
  }catch(e){formRef.current?.destroy?.();setError(e instanceof Error?e.message:"Checkout failed.");setStarted(false)}
 }
 return <main style={{maxWidth:600,margin:"40px auto",padding:24}}><Script src="https://js.stripe.com/dahlia/stripe.js" strategy="afterInteractive" onReady={()=>setReady(true)} onError={()=>setError("Stripe.js failed to load.")}/><h1>Sandbox checkout</h1><p>Test product only. No real charges or fulfillment.</p><button disabled={!ready||started} onClick={start}>Start test checkout</button><div id="checkout-form"/>{error&&<p role="alert">{error}</p>}</main>
}
