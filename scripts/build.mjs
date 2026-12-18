import {readFile,mkdir,writeFile,cp,rm} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist/server",{recursive:true});
await mkdir("dist/.openai",{recursive:true});
const files={HTML:"web/index.html",CSS:"web/style.css",CLIENT:"web/app.js",SW:"web/sw.js",SEED:"worker/initial-route.json"};
const prelude=await Promise.all(Object.entries(files).map(async ([name,path])=>"const "+name+" = "+(name==="SEED"?await readFile(path,"utf8"):JSON.stringify(await readFile(path,"utf8")))+";"));
await writeFile("dist/server/index.js",prelude.join("\n")+"\n"+await readFile("worker/index.js","utf8"));
await cp(".openai/hosting.json","dist/.openai/hosting.json");
await cp("drizzle","dist/drizzle",{recursive:true});
