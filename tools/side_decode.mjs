import fs from 'fs';import {MeshoptDecoder as D} from '/tmp/ext/meshoptimizer/js/meshopt_decoder.mjs';
import {createRequire} from 'module';const sharp=createRequire(import.meta.url)('/usr/local/lib/node_modules_global/sharp');
await D.ready;
async function load(file,out){const d=fs.readFileSync(file),n=d.readUInt32LE(12),j=JSON.parse(d.slice(20,20+n)),bin=d.slice(28+n);
 const views=j.bufferViews.map(v=>{const e=v.extensions?.EXT_meshopt_compression;if(!e)return bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
  const t=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(t,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter);return Buffer.from(t.buffer)});
 const read=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],nc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],[sz,fn,max]={5120:[1,'readInt8',127],5121:[1,'readUInt8',255],5122:[2,'readInt16LE',32767],5123:[2,'readUInt16LE',65535],5125:[4,'readUInt32LE',1],5126:[4,'readFloatLE',1]}[a.componentType],st=v.byteStride||sz*nc,b=views[a.bufferView],o=new Float64Array(a.count*nc);
  for(let k=0;k<a.count;k++)for(let c=0;c<nc;c++){let x=b[fn]((a.byteOffset||0)+k*st+c*sz);if(a.normalized)x=Math.max(x/max,-1);o[k*nc+c]=x}return o};
 const root=j.nodes.find(x=>x.scale&&x.children),S=root?root.scale[0]:1;
 for(const nd of j.nodes){if(nd.mesh===undefined)continue;const name=nd.name,s=nd.scale||[1,1,1],t=nd.translation||[0,0,0];
  for(const p of j.meshes[nd.mesh].primitives){const pos=read(p.attributes.POSITION),ix=p.indices!==undefined?read(p.indices):Float64Array.from({length:pos.length/3},(_,i)=>i);
   const P=new Float32Array(pos.length);for(let i=0;i<pos.length;i++)P[i]=(pos[i]*s[i%3]+t[i%3])*S;
   fs.writeFileSync(`${out}_${name}.pos`,Buffer.from(P.buffer));fs.writeFileSync(`${out}_${name}.idx`,Buffer.from(Uint32Array.from(ix).buffer));
   if(p.attributes.TEXCOORD_0!==undefined&&name==='Terrain'){const u=read(p.attributes.TEXCOORD_0);const m=j.materials[p.material].pbrMetallicRoughness.baseColorTexture;const tr=m.extensions?.KHR_texture_transform||{};const sc=tr.scale||[1,1],of=tr.offset||[0,0];
     const U=Float32Array.from(u,(x,i)=>x*sc[i%2]+of[i%2]);fs.writeFileSync(`${out}_uv.bin`,Buffer.from(U.buffer));
     const tx=j.textures[m.index],src=tx.extensions?.EXT_texture_webp?.source??tx.source,iv=j.images[src].bufferView;await sharp(views[iv]).png().toFile(`${out}_tex.png`)}
   console.log(name,pos.length/3,ix.length/3,'x',[0,1,2].map(a=>{let mn=1e9,mx=-1e9;for(let i=a;i<P.length;i+=3){mn=Math.min(mn,P[i]);mx=Math.max(mx,P[i])}return mn.toFixed(0)+'..'+mx.toFixed(0)}).join(' '))}}}
const U='/mnt/user-data/uploads/';
await load(U+'40d241c5-chrea-algeria_2-compressed.glb','/tmp/maps/chrea');await load(U+'56a83079-beni-tamou-algeria_2-compressed.glb','/tmp/maps/beni');
