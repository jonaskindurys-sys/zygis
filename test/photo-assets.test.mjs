import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import worker from "../dist/server/index.js";
test("tikros fotografijos pateikiamos iš aplikacijos domeno",async()=>{
 for(const name of ["vilnius-dusk.jpg","vilnius-night.jpg"]){
  const res=await worker.fetch(new Request("https://test.example/photos/"+name),{});
  assert.equal(res.status,200);assert.equal(res.headers.get("content-type"),"image/jpeg");
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),await readFile(new URL("../web/photos/"+name,import.meta.url)));
 }
});
