import test from "node:test";
import assert from "node:assert/strict";
import worker from "../dist/server/index.js";
const origin="https://test.example";
const env={DB:{},ADMIN_EMAIL:"old@example.test",GOOGLE_ADMIN_EMAIL:"organizer@gmail.com",GOOGLE_CLIENT_ID:"1234567-test.apps.googleusercontent.com",GOOGLE_SESSION_SECRET:"test-only-secret-no-production-use-0123456789-abcdef"};
async function req(path,method="GET",data,cookie){const h={};if(method!=="GET"){h["Content-Type"]="application/json";h.Origin=origin;}if(cookie)h.Cookie=cookie;const res=await worker.fetch(new Request(origin+path,{method,headers:h,body:data?JSON.stringify(data):undefined}),env);return{status:res.status,json:await res.json(),cookies:res.headers.getSetCookie().map(s=>s.split(";")[0])};}
const b64=x=>Buffer.from(x).toString("base64url");
test("Google tapatybė tikrinama serverio parašu, nonce, auditorija, el. paštu ir sesija",async()=>{
 const keypair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
 const jwk=await crypto.subtle.exportKey("jwk",keypair.publicKey);jwk.kid="test-key";jwk.alg="RS256";
 const oldFetch=globalThis.fetch;globalThis.fetch=async url=>{assert.equal(url,"https://www.googleapis.com/oauth2/v3/certs");return new Response(JSON.stringify({keys:[jwk]}),{status:200,headers:{"cache-control":"max-age=300"}});};
 async function jwt(nonce,extra={}){const epoch=Math.floor(Date.now()/1000),header=b64(JSON.stringify({alg:"RS256",kid:"test-key"})),payload=b64(JSON.stringify({iss:"https://accounts.google.com",aud:env.GOOGLE_CLIENT_ID,exp:epoch+300,iat:epoch,nonce,sub:"google-user-id",email:env.GOOGLE_ADMIN_EMAIL,email_verified:true,...extra}));const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",keypair.privateKey,new TextEncoder().encode(header+"."+payload));return header+"."+payload+"."+b64(sig);}
 try{
  assert.equal((await req("/api/organizer")).json.authorized,false);
  const c=await req("/api/google/config");assert.equal(c.json.ready,true);const challenge=c.cookies[0];assert.ok(challenge.startsWith("__Host-zygio-google-challenge="));
  const okToken=await jwt(c.json.nonce);
  assert.equal((await req("/api/google/login","POST",{credential:okToken})).status,401);
  assert.equal((await req("/api/google/login","POST",{credential:await jwt("incorrect")},challenge)).status,401);
  assert.equal((await req("/api/google/login","POST",{credential:await jwt(c.json.nonce,{email:"other@gmail.com"})},challenge)).status,403);
  assert.equal((await req("/api/google/login","POST",{credential:await jwt(c.json.nonce,{aud:"wrong-client"})},challenge)).status,401);
  assert.equal((await req("/api/google/login","POST",{credential:await jwt(c.json.nonce,{email_verified:false})},challenge)).status,401);
  const bad=okToken.split(".");bad[2]=b64(new Uint8Array(256));assert.equal((await req("/api/google/login","POST",{credential:bad.join(".")},challenge)).status,401);
  const login=await req("/api/google/login","POST",{credential:okToken},challenge);assert.equal(login.status,200);const session=login.cookies.find(c=>c.startsWith("__Host-zygio-google-session="));assert.ok(session);
  const access=await req("/api/organizer","GET",undefined,session);assert.equal(access.json.authorized,true);assert.equal(access.json.authProvider,"google");
  const parts=session.split(".");parts[parts.length-1]=b64(new Uint8Array(32));assert.equal((await req("/api/organizer","GET",undefined,parts.join("."))).json.authorized,false);
  const denied=await req("/api/google/logout","POST",{},session);assert.equal(denied.status,200);assert.ok(denied.cookies.includes("__Host-zygio-google-session="));
  env.GOOGLE_ADMIN_EMAIL="different@gmail.com";assert.equal((await req("/api/organizer","GET",undefined,session)).json.authorized,false);
 }finally{globalThis.fetch=oldFetch;}
});
