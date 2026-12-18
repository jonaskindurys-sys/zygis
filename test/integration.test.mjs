import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import worker,{distance,splitRoute} from "../dist/server/index.js";
const seed=JSON.parse(readFileSync(new URL("../worker/initial-route.json",import.meta.url)));
const points=seed.length>1?seed:[[55.0,24.0],[55.005,24.0],[55.005,24.01],[55.0,24.0]];
const route=splitRoute(points);
const sql=new DatabaseSync(":memory:");sql.exec(readFileSync(new URL("../drizzle/0000_initial.sql",import.meta.url),"utf8"));
function statement(q,a=[]){return {bind(...args){return statement(q,args)},first(){return Promise.resolve(sql.prepare(q).get(...a)||null)},all(){return Promise.resolve({results:sql.prepare(q).all(...a)})},run(){return Promise.resolve(sql.prepare(q).run(...a));}}}
const DB={prepare:q=>statement(q),async batch(stmts){sql.exec("BEGIN");try{for(const s of stmts)await s.run();sql.exec("COMMIT");}catch(e){sql.exec("ROLLBACK");throw e;}}};
const env={DB,ADMIN_EMAIL:"organizer@example.test"};
const admin={"oai-authenticated-user-id":"admin-test","oai-authenticated-user-email":"organizer@example.test"};
const base="https://test.example";
async function request(path,method="GET",body=null,headers={}){const res=await worker.fetch(new Request(base+path,{method,headers:{"Content-Type":"application/json",...headers},body:body===null?undefined:JSON.stringify(body)}),env);return {status:res.status,data:await res.json(),cookie:res.headers.get("set-cookie")?.split(";")[0]};}
const position=p=>({lat:p[0],lon:p[1],accuracy:4,fixedAt:Date.now()});
test("keturios vienodo ilgio dalys, kontroliniai taškai sutampa su atkarpų galais",()=>{const lengths=route.parts.map(part=>part.slice(1).reduce((s,p,i)=>s+distance(part[i],p),0));for(const l of lengths)assert.ok(Math.abs(l-route.total/4)<.01);for(let i=0;i<3;i++)assert.deepEqual(route.parts[i].at(-1),route.parts[i+1][0]);});
test("serverinė žygio eiga, privatumas, GPS, klaidos, atnaujinimas, pagalba ir rezultatai",async()=>{
 assert.equal((await request("/api/admin/hikes")).status,403);
 assert.equal((await request("/api/admin/hikes","GET",null,admin)).status,200);
 const tasks=[{question:"Kiek yra 2 + 2?",answer:"4"},{question:"Kiek yra 2 × 2?",answer:"4"},{question:"Kiek yra 9 − 3?",answer:"6"},{question:"Kiek yra 12 ÷ 3?",answer:"4"}];
 const created=await request("/api/admin/hikes","POST",{title:"Testas",points,tasks,radius:50,phone:"+37060000000",recipient:"Testas",channel:"inbox",destination:"",publish:true},admin);
 assert.equal(created.status,201);const slug=created.data.id,url="/api/hike/"+slug;const before=await request(url);assert.equal(before.data.participant,null);assert.ok(!("route" in before.data));
 assert.equal((await request(url+"/start","POST",{name:"Bandymas",position:position([54,24])})).status,400);
 const started=await request(url+"/start","POST",{name:"Bandymas",position:position(route.start)});
 assert.equal(started.status,201);assert.equal(started.data.participant.segments.length,1);assert.equal(started.data.participant.question,null);
 const h={Cookie:started.cookie}; const startTime=started.data.participant.startedAt;
 assert.equal((await request(url+"/answer","POST",{stage:0,answer:"4"},h)).status,403);
 const wrongPlace=await request(url+"/position","POST",{stage:0,position:position([54,24])},h);assert.equal(wrongPlace.data.participant.arrived,false);
 const help=await request(url+"/help","POST",{position:position(route.start)},h);assert.equal(help.data.delivered,true);
 const helpList=await request("/api/admin/hikes/"+slug+"/help","GET",null,admin);assert.equal(helpList.data.requests.length,1);
 for(let i=0;i<4;i++){const a=await request(url+"/position","POST",{stage:i,position:position(route.checkpoints[i])},h);assert.equal(a.data.participant.question,tasks[i].question);assert.ok(!JSON.stringify(a.data).includes("answer"));const wrong=await request(url+"/answer","POST",{stage:i,answer:"999"},h);assert.equal(wrong.data.message,"Pabandyk dar kartą");const correct=await request(url+"/answer","POST",{stage:i,answer:tasks[i].answer},h);assert.equal(correct.data.participant.stage,i+1);assert.equal(correct.data.participant.startedAt,startTime);assert.equal(correct.data.participant.segments.length,Math.min(i+2,4));const ref=await request(url,"GET",null,h);assert.equal(ref.data.participant.stage,i+1);}
 const fin=await request(url,"GET",null,h);assert.ok(fin.data.participant.finishedAt>=startTime);assert.equal(fin.data.participant.rank,1);assert.equal(fin.data.results.length,1);
 assert.equal((await request("/api/admin/hikes/"+slug,"PUT",{title:"Pakeisti"},admin)).status,409);
});
