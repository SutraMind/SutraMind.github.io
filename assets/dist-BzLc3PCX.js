var e=`chunks`;function t(e){let t=3735928559^e.length,n=1103547991^e.length;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);t=Math.imul(t^i,2654435761),n=Math.imul(n^i,1597334677)}return t=Math.imul(t^t>>>16,2246822507)^Math.imul(n^n>>>13,3266489909),n=Math.imul(n^n>>>16,2246822507)^Math.imul(t^t>>>13,3266489909),(n>>>0).toString(16).padStart(8,`0`)+(t>>>0).toString(16).padStart(8,`0`)}function n(){return new Promise((t,n)=>{let r=indexedDB.open(`hachiue-model-cache-v1`,1);r.onupgradeneeded=()=>{let t=r.result;t.objectStoreNames.contains(e)||t.createObjectStore(e)},r.onsuccess=()=>t(r.result),r.onerror=()=>n(r.error)})}async function r(t,r){if(typeof indexedDB>`u`)return;let i=r??await n();return new Promise((n,a)=>{let o=i.transaction(e,`readonly`).objectStore(e).get(t);o.onsuccess=()=>{r||i.close(),n(o.result)},o.onerror=()=>{r||i.close(),a(o.error)}})}async function i(t,r){if(typeof indexedDB>`u`)return!1;let i=r??await n();return new Promise((n,a)=>{let o=i.transaction(e,`readonly`).objectStore(e).count(t);o.onsuccess=()=>{r||i.close(),n(o.result>0)},o.onerror=()=>{r||i.close(),a(o.error)}})}async function a(t,r,i){if(typeof indexedDB>`u`)return;let a=i??await n();return new Promise((n,o)=>{let s=a.transaction(e,`readwrite`);s.objectStore(e).put(r,t),s.oncomplete=()=>{i||a.close(),n()},s.onerror=()=>{i||a.close(),o(s.error)}})}async function o(){if(typeof indexedDB>`u`)return;let t=await n();return new Promise((n,r)=>{let i=t.transaction(e,`readwrite`);i.objectStore(e).clear(),i.oncomplete=()=>{t.close(),n()},i.onerror=()=>{t.close(),r(i.error)}})}async function s(){try{if(typeof navigator<`u`&&navigator.storage?.getDirectory)return await navigator.storage.getDirectory()}catch{}return null}async function c(e,i,a){let o=t(e),c=await s();if(c)try{let e=await(await(await c.getFileHandle(`${o}.meta.json`)).getFile()).text();if(e){let t=JSON.parse(e),n=Math.min(a,t.totalSize-1);if(n>=i){let e=Math.floor(i/t.chunkBytes),r=Math.floor(n/t.chunkBytes),a=new Set(t.completedChunks),s=!0;for(let t=e;t<=r;t++)if(!a.has(t)){s=!1;break}if(s){let e=await(await c.getFileHandle(`${o}.gguf.bin`)).getFile();if(e.size>n){let t=e.slice(i,n+1);return new Uint8Array(await t.arrayBuffer())}}}}}catch{}try{let e=typeof indexedDB<`u`?await n():null;if(!e)return null;try{let t=await r(`meta:${o}`,e);if(!t||t.completedChunks.length===0)return null;let n=Math.min(a,t.totalSize-1);if(n<i)return null;let s=Math.floor(i/t.chunkBytes),c=Math.floor(n/t.chunkBytes),l=new Set(t.completedChunks);for(let e=s;e<=c;e++)if(!l.has(e))return null;let u=new Uint8Array(n-i+1),d=0;for(let a=s;a<=c;a++){let s=await r(`chunk:${o}:${a}`,e);if(!s)return null;let c=a*t.chunkBytes,l=Math.max(0,i-c),f=Math.min(s.byteLength,n+1-c),p=s.subarray(l,f);u.set(p,d),d+=p.byteLength}return u}finally{e.close()}}catch{return null}}async function l(e,n){let i=t(e),a=await s();if(a)try{let e=await(await a.getFileHandle(`${i}.meta.json`)).getFile(),t=JSON.parse(await e.text());if(n&&t.totalSize!==n)return 0;let r=Math.ceil(t.totalSize/t.chunkBytes);return t.completedChunks.length===r?t.totalSize:0}catch{}try{let e=await r(`meta:${i}`);if(!e||n&&e.totalSize!==n)return 0;let t=Math.ceil(e.totalSize/e.chunkBytes);return e.completedChunks.length===t?e.totalSize:0}catch{return 0}}async function u(){let e=await s();if(e)try{for await(let t of e.keys())typeof t==`string`&&(t.endsWith(`.gguf.bin`)||t.endsWith(`.meta.json`))&&await e.removeEntry(t).catch(()=>{})}catch{}await o().catch(()=>{})}async function d(e,o,c,l,u={}){let d=u.chunkBytes??16777216,f=u.useCache??!0,p=u.fetchRange??ne,m=t(e);f&&typeof navigator<`u`&&navigator.storage?.persist?.().catch(()=>{});let g=Math.floor(o/d),_=Math.ceil(c/d),v=null,y=null,b=null,x={url:e,totalSize:c,chunkBytes:d,completedChunks:[],updatedAt:Date.now()};if(f){v=await s();let e=null;if(v)try{let t=await(await(await v.getFileHandle(`${m}.meta.json`)).getFile()).text();if(t){let n=JSON.parse(t);n.totalSize===c&&n.chunkBytes===d&&(e=n)}}catch{}let t=null;try{if(typeof indexedDB<`u`){b=await n();let e=await r(`meta:${m}`,b);e&&e.totalSize===c&&e.chunkBytes===d&&(t=e)}}catch{}if(t&&(!e||t.completedChunks.length>e.completedChunks.length))x=t,v=null;else if(v)try{let n=await v.getFileHandle(`${m}.gguf.bin`,{create:!0});typeof n.createWritable==`function`?(y=await n.getFile(),e&&(x=e)):(v=null,t&&(x=t))}catch{v=null,t&&(x=t)}}let S=new Set(x.completedChunks),C=!1,w=async()=>{if(C){if(C=!1,x.completedChunks=Array.from(S),x.updatedAt=Date.now(),v)try{let e=await(await v.getFileHandle(`${m}.meta.json`,{create:!0})).createWritable();await e.write(JSON.stringify(x)),await e.close();return}catch{}await a(`meta:${m}`,x,b).catch(()=>{})}},ee=0,te=c-o,re=(e,t)=>{e>ee&&(ee=e),u.onProgress?.({phase:`weights`,loadedBytes:Math.min(ee,te),totalBytes:te,cached:t})},T=async t=>{if(u.signal?.aborted)throw new DOMException(`Model loading aborted`,`AbortError`);let n=t*d,a=Math.min(c,n+d),s=a-n,g=null,_=!1;if(f&&S.has(t)){if(v&&y&&y.size>=a)if(!l)g=new Uint8Array,_=!0;else try{let e=y.slice(n,a);g=new Uint8Array(await e.arrayBuffer()),_=!0}catch{g=null}if(!g)try{if(!l)await i(`chunk:${m}:${t}`,b)&&(g=new Uint8Array,_=!0);else{let e=await r(`chunk:${m}:${t}`,b);e&&e.byteLength===s&&(g=e,_=!0)}}catch{g=null}}let x=t===0?h(e):null;if(!g){let r=Math.max(0,n-o);if(x&&x.byteLength>0&&x.byteLength<=s)if(x.byteLength===s)g=x;else{let t=x.byteLength,n=await p(e,t,a-1,u.signal,e=>{let n=Math.max(0,t+e-o);n>r&&re(n,!1)}),i=new Uint8Array(s);i.set(x,0),i.set(n,t),g=i}else g=await p(e,n,a-1,u.signal,e=>{let t=Math.max(0,n+e-o);t>r&&re(t,!1)});if(g.byteLength!==s)throw Error(`hachiue: chunk ${t} returned ${g.byteLength} bytes, expected ${s}`)}return{ci:t,chunkStart:n,chunkEndExclusive:a,data:g,fromCache:_}},E=async(e,t,r)=>{if(f){if(v){let n=null;try{n=await(await v.getFileHandle(`${m}.gguf.bin`,{create:!0})).createWritable({keepExistingData:!0}),await n.write({type:`write`,position:t,data:r}),await n.close(),n=null,S.add(e),C=!0,(!(e&3)||e===_-1)&&await w();return}catch{n&&await n.close().catch(()=>{}),await v.removeEntry(`${m}.gguf.bin`).catch(()=>{}),await v.removeEntry(`${m}.meta.json`).catch(()=>{}),v=null}}if(!v)try{!b&&typeof indexedDB<`u`&&(b=await n()),await a(`chunk:${m}:${e}`,r,b),S.add(e),C=!0,(!(e&3)||e===_-1)&&await w()}catch{}}};try{let e=g<_?T(g):null;for(let t=g;t<_;t++){let n=await e;e=t+1<_?T(t+1):null,e?.catch(()=>{});let r=Math.max(0,o-n.chunkStart),i=l&&r>0?n.data.subarray(r):n.data;await Promise.all([n.fromCache?Promise.resolve():E(t,n.chunkStart,n.data),l?l(i,n.chunkStart+r):n.fromCache?Promise.resolve():new Promise(e=>setTimeout(e,0))]),n.data=null,re(n.chunkEndExclusive-o,n.fromCache)}}finally{await w().catch(()=>{}),b&&b.close()}}async function f(e,t={}){let n=await re(e,t);return await d(e,0,n.totalFileSize,null,{...t,useCache:!0}),n}var p;(function(e){e[e.F32=0]=`F32`,e[e.F16=1]=`F16`,e[e.Q4_0=2]=`Q4_0`,e[e.Q4_1=3]=`Q4_1`,e[e.Q8_0=8]=`Q8_0`,e[e.Q4_K=12]=`Q4_K`,e[e.Q6_K=14]=`Q6_K`,e[e.Q1_0=41]=`Q1_0`,e[e.Q2_0=42]=`Q2_0`,e[e.PQ2_0=142]=`PQ2_0`,e[e.PTQ1_0=143]=`PTQ1_0`})(p||={});var m=null;function h(e){if(m&&m.url===e){let e=m.bytes;return m=null,e}return null}var g=1179993927,_=32,v=2097152,y=33554432,b=class extends Error{constructor(){super(`GGUF header buffer truncated`)}};function x(e){switch(e){case p.F32:return[1,4];case p.F16:return[1,2];case p.Q4_0:return[32,18];case p.Q4_1:return[32,20];case p.Q8_0:return[32,34];case p.Q4_K:return[256,144];case p.Q6_K:return[256,210];case p.Q1_0:return[128,18];case p.Q2_0:return[64,18];case p.PQ2_0:return[128,34];case p.PTQ1_0:return[128,28];default:throw Error(`hachiue: unsupported GGML tensor type ${e}`)}}function S(e,t){let[n,r]=x(t),i=e.reduce((e,t)=>e*t,1);if(i%n!==0)throw Error(`hachiue: tensor elements (${i}) not divisible by block size (${n})`);return i/n*r}function C(e){let t=e&32768?-1:1,n=e>>10&31,r=e&1023;return n===0?t*r*2**-24:n===31?r?NaN:t*(1/0):t*(1024+r)*2**(n-25)}function w(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=new TextDecoder,r=0,i=t=>{if(r+t>e.byteLength)throw new b},a=()=>(i(1),t.getUint8(r++)),o=()=>(i(1),t.getInt8(r++)),s=()=>{i(2);let e=t.getUint16(r,!0);return r+=2,e},c=()=>{i(2);let e=t.getInt16(r,!0);return r+=2,e},l=()=>{i(4);let e=t.getUint32(r,!0);return r+=4,e},u=()=>{i(4);let e=t.getInt32(r,!0);return r+=4,e},d=()=>{i(4);let e=t.getFloat32(r,!0);return r+=4,e},f=()=>{i(8);let e=t.getFloat64(r,!0);return r+=8,e},p=()=>{i(8);let e=t.getUint32(r,!0),n=t.getUint32(r+4,!0);return r+=8,n*4294967296+e},m=()=>{i(8);let e=t.getUint32(r,!0),n=t.getInt32(r+4,!0);return r+=8,n*4294967296+e},h=()=>{let t=p();i(t);let a=n.decode(e.subarray(r,r+t));return r+=t,a},v=e=>{switch(e){case 0:return a();case 1:return o();case 2:return s();case 3:return c();case 4:return l();case 5:return u();case 6:return d();case 7:return a()!==0;case 8:return h();case 9:{let e=l(),t=p(),n=Array(t);for(let r=0;r<t;r++)n[r]=v(e);return n}case 10:return p();case 11:return m();case 12:return f();default:throw Error(`hachiue: unknown GGUF metadata value type ${e}`)}};if(l()!==g)throw Error(`hachiue: invalid GGUF magic header`);let y=l();if(y!==2&&y!==3)throw Error(`hachiue: unsupported GGUF version ${y}`);let x=p(),C=p(),w={};for(let e=0;e<C;e++){let e=h();w[e]=v(l())}let ne=[];for(let e=0;e<x;e++){let e=h(),t=l(),n=[];for(let e=0;e<t;e++)n.push(p());let r=l(),i=p();ne.push({name:e,dims:n,type:r,relOffset:i})}let re=Number(w[`general.alignment`]??_),T=Math.ceil(r/re)*re,E={},ie=T;for(let e of ne){let t=S(e.dims,e.type),n=T+e.relOffset;E[e.name]={name:e.name,dims:e.dims,type:e.type,relOffset:e.relOffset,absOffset:n,byteLength:t},n+t>ie&&(ie=n+t)}let ae=ee(w,E),D=te(w);return{version:y,tensorCount:x,kvCount:C,dataStartOffset:T,totalFileSize:ie,meta:w,tensors:E,arch:ae,tokenizer:D}}function ee(e,t){let n=String(e[`general.architecture`]??``);if(n!==`qwen3`&&n!==`qwen35`&&n!==`plamo3`)throw Error(`hachiue: unsupported model architecture "${n}" (expected "qwen3", "qwen35", or "plamo3")`);let r=t=>e[`${n}.${t}`],i=e=>{let t=r(e);if(t===void 0)throw Error(`hachiue: missing required GGUF metadata ${n}.${e}`);return Number(t)},a=i(`block_count`),o=i(`embedding_length`),s=i(`feed_forward_length`),c=i(`attention.head_count`),l=i(`attention.head_count_kv`),u=Number(r(`attention.key_length`)??o/c),d=i(`attention.layer_norm_rms_epsilon`),f=i(`context_length`),p=t[`token_embd.weight`];if(!p)throw Error(`hachiue: missing token_embd.weight tensor`);let m=p.dims[1],h=!(`output.weight`in t),g=Number(e[`tokenizer.ggml.eos_token_id`]??151645),_=e[`tokenizer.ggml.eom_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.eom_token_id`]),v=e[`tokenizer.ggml.eot_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.eot_token_id`]),y=e[`tokenizer.ggml.bos_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.bos_token_id`]),b=e[`tokenizer.ggml.padding_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.padding_token_id`]),x=Number(r(`rope.freq_base`)??1e6),S=r(`rope.freq_base_swa`)===void 0?void 0:Number(r(`rope.freq_base_swa`)),C=String(r(`rope.scaling.type`)??`none`),w=Number(r(`rope.dimension_count`)??u),ee={theta:x,localTheta:S,type:C===`yarn`?`yarn`:n===`qwen35`?`mrope`:`normal`,factor:Number(r(`rope.scaling.factor`)??1),originalMaxPositions:Number(r(`rope.scaling.original_context_length`)??f),rotaryDim:w,yarnBetaFast:r(`rope.scaling.yarn_beta_fast`)===void 0?void 0:Number(r(`rope.scaling.yarn_beta_fast`)),yarnBetaSlow:r(`rope.scaling.yarn_beta_slow`)===void 0?void 0:Number(r(`rope.scaling.yarn_beta_slow`)),yarnTruncate:r(`rope.scaling.yarn_truncate`)===void 0?void 0:!!r(`rope.scaling.yarn_truncate`)},te;if(n===`plamo3`&&r(`attention.sliding_window`)!==void 0){let e=Number(r(`attention.sliding_window`)),t=Number(r(`attention.sliding_window_pattern`)??8),n=[];for(let e=0;e<a;e++)n.push((e+1)%t===0?`full`:`swa`);te={windowSize:e,pattern:t,layerTypes:n}}let ne;if(n===`qwen35`){let e=i(`full_attention_interval`),t=i(`ssm.group_count`),n=i(`ssm.time_step_rank`),r=i(`ssm.state_size`),o=i(`ssm.conv_kernel`),s=[];for(let t=0;t<a;t++)s.push(t%e===e-1?`full`:`linear`);ne={layerTypes:s,linearKeyHeads:t,linearValueHeads:n,linearHeadDim:r,convKernel:o}}let re;if(e[`prism.hadamard.version`]!==void 0){let t=Number(e[`prism.hadamard.version`]),n=Number(e[`prism.hadamard.block_size`]??512),r=!!(e[`prism.hadamard.tied_output`]??!1),i=!!(e[`prism.hadamard.gdn_v_grouped`]??!1),a=String(e[`prism.hadamard.sign_mode`]??`identity`),o=e[`prism.hadamard.weight_names`]??[],s=e[`prism.hadamard.inverse_weight_names`]??[],c=new Map;if(a===`explicit`){let t=e[`prism.hadamard.sign_widths`]??[],n=e[`prism.hadamard.sign_values`]??[],r=0;for(let e of t){let t=new Int8Array(e);for(let i=0;i<e;i++)t[i]=n[r+i];c.set(e,t),r+=e}}let l=new Set(o);r&&s.includes(`token_embd.weight`)&&l.add(`output.weight`),re={version:t,blockSize:n,tiedOutput:r,gdnVGrouped:i,signMode:a,signsByWidth:c,foldedWeights:l,inverseWeights:new Set(s)}}return{archName:n,modelName:String(e[`general.name`]??n),sizeLabel:String(e[`general.size_label`]??``),layers:a,hidden:o,intermediate:s,heads:c,kvHeads:l,headDim:u,rmsEps:d,maxPositions:f,vocab:m,eosTokenId:g,eomTokenId:_,eotTokenId:v,bosTokenId:y,padTokenId:b,tieWordEmbeddings:h,rope:ee,hybrid:ne,swa:te,hadamard:re}}function te(e){let t=e[`tokenizer.ggml.tokens`];if(!t)return;let n=String(e[`tokenizer.ggml.model`]??`gpt2`),r=e[`tokenizer.ggml.merges`]??[],i=e[`tokenizer.ggml.scores`];if(!(n!==`plamo3`&&r.length===0&&!i))return{model:n,tokens:t,scores:i,tokenTypes:e[`tokenizer.ggml.token_type`],merges:r,eosTokenId:Number(e[`tokenizer.ggml.eos_token_id`]??151645),eomTokenId:e[`tokenizer.ggml.eom_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.eom_token_id`]),eotTokenId:e[`tokenizer.ggml.eot_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.eot_token_id`]),bosTokenId:e[`tokenizer.ggml.bos_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.bos_token_id`]),padTokenId:e[`tokenizer.ggml.padding_token_id`]===void 0?void 0:Number(e[`tokenizer.ggml.padding_token_id`]),addBosToken:!!(e[`tokenizer.ggml.add_bos_token`]??!1),chatTemplate:e[`tokenizer.chat_template`],breakAroundConsecutiveSpacesThreshold:e[`tokenizer.ggml.break_around_consecutive_spaces_threshold`]===void 0?void 0:Number(e[`tokenizer.ggml.break_around_consecutive_spaces_threshold`]),breakAroundRepeatedCharsThreshold:e[`tokenizer.ggml.break_around_repeated_chars_threshold`]===void 0?void 0:Number(e[`tokenizer.ggml.break_around_repeated_chars_threshold`])}}async function ne(e,t,n,r,i){let a=n-t+1,o=await fetch(e,{headers:{Range:`bytes=${t}-${n}`},signal:r});if(o.status===206){if(o.body&&i){let e=o.body.getReader(),t=new Uint8Array(a),n=0,r=0;try{for(;n<a;){let{done:o,value:s}=await e.read();if(o)break;let c=Math.min(s.byteLength,a-n);t.set(s.subarray(0,c),n),n+=c,(n-r>=524288||n===a)&&(r=n,i(n))}}finally{e.releaseLock()}return n===a?t:t.subarray(0,n)}let e=await o.arrayBuffer();return i?.(e.byteLength),new Uint8Array(e)}if(o.ok&&o.body){let e=o.body.getReader(),n=new Uint8Array(a),r=0,i=0;try{for(;i<a;){let{done:o,value:s}=await e.read();if(o)break;if(r+s.byteLength>t){let e=Math.max(0,t-r),o=Math.min(s.byteLength,e+(a-i));n.set(s.subarray(e,o),i),i+=o-e}r+=s.byteLength}}finally{await e.cancel().catch(()=>{})}return n.subarray(0,i)}throw Error(`hachiue: HTTP Range fetch failed (${o.status} ${o.statusText}) for ${e}`)}async function re(e,t={}){let n=t.fetchRange??ne,r=t.useCache??!0;t.onProgress?.({phase:`header`,message:`Fetching GGUF header...`});let i=async(i,a)=>{if(r&&!t.fetchRange){let t=await c(e,i,a);if(t)return t}return n(e,i,a,t.signal)},a=v,o=!1,s=null;r&&!t.fetchRange&&(s=await c(e,0,a-1)),s||(s=await n(e,0,a-1,t.signal),o=!0);let l=new Uint8Array(s);for(;;)try{let t=w(l);return o&&r&&(m={url:e,bytes:l}),t}catch(t){if(!(t instanceof b))throw t;if(l.byteLength<a)throw Error(`hachiue: GGUF file at ${e} is truncated inside the header (${l.byteLength} bytes)`);if(a>=y)throw Error(`hachiue: GGUF header exceeds ${y} bytes`);let n=Math.min(a*2,y),r=await i(l.byteLength,n-1),o=new Uint8Array(l.byteLength+r.byteLength);o.set(l,0),o.set(r,l.byteLength),l=o,a=n}}var T={embed_gather:`
struct Params { H: u32, mode: u32, S: u32, rowOffset: u32, rowCount: u32, _p0: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> tokens: array<u32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

fn readSByte(byteIdx: u32) -> i32 {
  let b = readByte(byteIdx);
  return select(i32(b), i32(b) - 256, b >= 128u);
}

fn readFp16AtByte(byteIdx: u32) -> f32 {
  let u16val = readByte(byteIdx) | (readByte(byteIdx + 1u) << 8u);
  return unpack2x16float(u16val).x;
}

fn readScale(scaleIdx: u32) -> f32 {
  let pair = unpack2x16float(scales16[scaleIdx >> 1u]);
  return select(pair.x, pair.y, (scaleIdx & 1u) != 0u);
}

fn ptqTrit(blockBaseByte: u32, idxInBlock: u32) -> f32 {
  let pow3 = array<u32, 5>(1u, 3u, 9u, 27u, 81u);
  var b: u32 = 0u;
  var p3: u32 = 1u;
  if (idxInBlock < 80u) {
    let n = idxInBlock / 16u;
    let m = idxInBlock % 16u;
    b = readByte(blockBaseByte + m);
    p3 = pow3[n];
  } else if (idxInBlock < 120u) {
    let rem = idxInBlock - 80u;
    let n = rem / 8u;
    let m = rem % 8u;
    b = readByte(blockBaseByte + 16u + m);
    p3 = pow3[n];
  } else {
    let rem = idxInBlock - 120u;
    let n = rem / 2u;
    let h = rem % 2u;
    b = readByte(blockBaseByte + 24u + h);
    p3 = pow3[n];
  }
  let q = (b * p3) & 0xffu;
  let xi = (q * 3u) >> 8u;
  return f32(i32(xi) - 1);
}

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let s = wg.y;
  if (s >= p.S) { return; }
  let rawTok = tokens[s];
  if (rawTok < p.rowOffset || rawTok >= p.rowOffset + p.rowCount) { return; }
  let tok = rawTok - p.rowOffset;

  for (var k = lid.x; k < p.H; k = k + 256u) {
    var val = 0.0;
    if (p.mode <= 2u) {
      let nb = p.H >> 7u;
      let blk = k >> 7u;
      let inBlk = k & 127u;
      let scale = readScale((tok * nb) + blk);
      if (p.mode == 0u) {
        let wordIdx = (tok * nb + blk) * 4u + (inBlk >> 5u);
        let bit = (quants[wordIdx] >> (inBlk & 31u)) & 1u;
        val = select(-scale, scale, bit != 0u);
      } else if (p.mode == 1u) {
        let wordIdx = (tok * nb + blk) * 8u + (inBlk >> 4u);
        let shift = (inBlk & 15u) * 2u;
        let q = (quants[wordIdx] >> shift) & 3u;
        val = f32(i32(q) - 1) * scale;
      } else {
        let baseByte = (tok * nb + blk) * 26u;
        val = ptqTrit(baseByte, inBlk) * scale;
      }
    } else if (p.mode == 3u) {
      // Q4_0: 32 elems per 18-byte block
      let nb = p.H >> 5u;
      let blk = k >> 5u;
      let inBlk = k & 31u;
      let baseByte = (tok * nb + blk) * 18u;
      let d = readFp16AtByte(baseByte);
      let qByte = readByte(baseByte + 2u + (inBlk & 15u));
      let nib = select(qByte & 15u, qByte >> 4u, inBlk >= 16u);
      val = (f32(nib) - 8.0) * d;
    } else if (p.mode == 4u) {
      // Q4_1: 32 elems per 20-byte block
      let nb = p.H >> 5u;
      let blk = k >> 5u;
      let inBlk = k & 31u;
      let baseByte = (tok * nb + blk) * 20u;
      let d = readFp16AtByte(baseByte);
      let m = readFp16AtByte(baseByte + 2u);
      let qByte = readByte(baseByte + 4u + (inBlk & 15u));
      let nib = select(qByte & 15u, qByte >> 4u, inBlk >= 16u);
      val = f32(nib) * d + m;
    } else if (p.mode == 5u) {
      // Q4_K: 256 elems per 144-byte block
      let nb = p.H >> 8u;
      let blk = k >> 8u;
      let inBlk = k & 255u;
      let baseByte = (tok * nb + blk) * 144u;
      let d = readFp16AtByte(baseByte);
      let dmin = readFp16AtByte(baseByte + 2u);
      let sub = inBlk >> 5u; // 0..7
      let l = inBlk & 31u;
      var sc: u32 = 0u;
      var mn: u32 = 0u;
      if (sub < 4u) {
        sc = readByte(baseByte + 4u + sub) & 63u;
        mn = readByte(baseByte + 8u + sub) & 63u;
      } else {
        sc = (readByte(baseByte + 8u + sub) & 15u) | ((readByte(baseByte + sub) >> 6u) << 4u);
        mn = (readByte(baseByte + 8u + sub) >> 4u) | ((readByte(baseByte + 4u + sub) >> 6u) << 4u);
      }
      let qByte = readByte(baseByte + 16u + (sub >> 1u) * 32u + l);
      let nib = select(qByte & 15u, qByte >> 4u, (sub & 1u) != 0u);
      val = d * f32(sc) * f32(nib) - dmin * f32(mn);
    } else {
      // Q6_K: 256 elems per 210-byte block
      let nb = p.H >> 8u;
      let blk = k >> 8u;
      let inBlk = k & 255u;
      let baseByte = (tok * nb + blk) * 210u;
      let d = readFp16AtByte(baseByte + 208u);
      let n = inBlk >> 7u; // 0..1
      let rem = inBlk & 127u;
      let qGroup = rem >> 5u; // 0..3
      let l = rem & 31u;
      let qlByte = readByte(baseByte + n * 64u + (qGroup & 1u) * 32u + l);
      let qhByte = readByte(baseByte + 128u + n * 32u + l);
      let qlNib = select(qlByte & 15u, qlByte >> 4u, qGroup >= 2u);
      let qhBits = (qhByte >> (qGroup * 2u)) & 3u;
      let q = i32(qlNib | (qhBits << 4u)) - 32;
      let sc = readSByte(baseByte + 192u + n * 8u + qGroup * 2u + (l >> 4u));
      val = d * f32(sc) * f32(q);
    }
    out[s * p.H + k] = val;
  }
}
`,hadamard_512:`
struct Params { totalRows: u32, width: u32, mode: u32, hasSigns: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read> signs: array<f32>;
@group(0) @binding(3) var<storage, read_write> dst: array<f32>;

var<workgroup> sh: array<f32, 512>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let blocksPerRow = p.width >> 9u; // width / 512
  let blockIdx = wg.x;
  let row = blockIdx / blocksPerRow;
  if (row >= p.totalRows) { return; }
  let blkInRow = blockIdx % blocksPerRow;
  let colBase = blkInRow * 512u;
  let globalBase = row * p.width + colBase;

  let tid = lid.x;
  let i0 = tid;
  let i1 = tid + 256u;

  var v0 = src[globalBase + i0];
  var v1 = src[globalBase + i1];

  if (p.mode == 0u && p.hasSigns != 0u) {
    v0 = v0 * signs[colBase + i0];
    v1 = v1 * signs[colBase + i1];
  }

  sh[i0] = v0;
  sh[i1] = v1;
  workgroupBarrier();

  // 9 stages of butterfly for N = 512 (h = 1, 2, 4, 8, 16, 32, 64, 128, 256)
  for (var s = 0u; s < 9u; s = s + 1u) {
    let h = 1u << s;
    let idx0 = ((tid >> s) << (s + 1u)) | (tid & (h - 1u));
    let idx1 = idx0 + h;
    let a = sh[idx0];
    let b = sh[idx1];
    workgroupBarrier();
    sh[idx0] = a + b;
    sh[idx1] = a - b;
    workgroupBarrier();
  }

  // Normalization factor: 1 / sqrt(512) = 0.04419417382415922
  let norm = 0.04419417382415922;
  var out0 = sh[i0] * norm;
  var out1 = sh[i1] * norm;

  if (p.mode == 1u && p.hasSigns != 0u) {
    out0 = out0 * signs[colBase + i0];
    out1 = out1 * signs[colBase + i1];
  }

  dst[globalBase + i0] = out0;
  dst[globalBase + i1] = out1;
}
`,gemv_f32:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params { M: u32, N: u32, K: u32, gridX: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> w: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let Kvec = p.K >> 2u;
  let xBase = m * Kvec;

  var acc = vec4<f32>(0.0);
  for (var kv = tid; kv < Kvec; kv = kv + WG) {
    let xv = x[xBase + kv];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        acc[r] = acc[r] + dot(xv, w[n * Kvec + kv]);
      }
    }
  }
  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }
  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        y[m * p.N + n] = totals[r];
      }
    }
  }
}
`,permute_gdn:`
struct Params { S: u32, hd: u32, nk: u32, rep: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let width = p.hd * p.nk * p.rep;
  let total = p.S * width;
  let idx = wg.x * 256u + lid.x;
  if (idx >= total) { return; }
  let s = idx / width;
  let rem = idx % width;
  let d = rem % p.hd;
  let tmp = rem / p.hd;
  let r = tmp % p.rep;
  let k = tmp / p.rep;
  let srcIdx = s * width + (r * p.nk + k) * p.hd + d;
  dst[idx] = src[srcIdx];
}
`,rmsnorm:`
struct Params { rows: u32, D: u32, eps: f32, addUnitOffset: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> gamma: array<f32>;
@group(0) @binding(3) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<f32, 256>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let row = wg.x;
  if (row >= p.rows) { return; }
  let tid = lid.x;
  let base = row * p.D;
  var sumSq = 0.0;
  for (var i = tid; i < p.D; i = i + 256u) {
    let v = x[base + i];
    sumSq = sumSq + v * v;
  }
  sdata[tid] = sumSq;
  workgroupBarrier();
  for (var s = 128u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }
  let inv = inverseSqrt(sdata[0] / f32(p.D) + p.eps);
  for (var i = tid; i < p.D; i = i + 256u) {
    let g = select(gamma[i], 1.0 + gamma[i], p.addUnitOffset != 0u);
    y[base + i] = x[base + i] * inv * g;
  }
}
`,gemv_q1_0:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readScale(scaleIdx: u32) -> f32 {
  let pair = unpack2x16float(scales16[scaleIdx >> 1u]);
  return select(pair.x, pair.y, (scaleIdx & 1u) != 0u);
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let numUnits = p.nb * 4u; // each unit is 32 weights (1 u32 in Q1_0)
  let xRowBase = m * (p.K >> 2u);

  var acc = vec4<f32>(0.0);

  for (var u = tid; u < numUnits; u = u + WG) {
    let blk = u >> 2u;
    let sub = u & 3u;
    let xVecBase = xRowBase + u * 8u;

    // Load 32 activations (8 x vec4<f32>) into registers once for all 4 output rows
    let x0 = x[xVecBase + 0u];
    let x1 = x[xVecBase + 1u];
    let x2 = x[xVecBase + 2u];
    let x3 = x[xVecBase + 3u];
    let x4 = x[xVecBase + 4u];
    let x5 = x[xVecBase + 5u];
    let x6 = x[xVecBase + 6u];
    let x7 = x[xVecBase + 7u];

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let word = quants[(n * p.nb + blk) * 4u + sub];
        let scale = readScale(n * p.nb + blk);
        var subSum = 0.0;
        subSum += dot(x0, vec4<f32>(select(-1.0, 1.0, (word & (1u << 0u)) != 0u), select(-1.0, 1.0, (word & (1u << 1u)) != 0u), select(-1.0, 1.0, (word & (1u << 2u)) != 0u), select(-1.0, 1.0, (word & (1u << 3u)) != 0u)));
        subSum += dot(x1, vec4<f32>(select(-1.0, 1.0, (word & (1u << 4u)) != 0u), select(-1.0, 1.0, (word & (1u << 5u)) != 0u), select(-1.0, 1.0, (word & (1u << 6u)) != 0u), select(-1.0, 1.0, (word & (1u << 7u)) != 0u)));
        subSum += dot(x2, vec4<f32>(select(-1.0, 1.0, (word & (1u << 8u)) != 0u), select(-1.0, 1.0, (word & (1u << 9u)) != 0u), select(-1.0, 1.0, (word & (1u << 10u)) != 0u), select(-1.0, 1.0, (word & (1u << 11u)) != 0u)));
        subSum += dot(x3, vec4<f32>(select(-1.0, 1.0, (word & (1u << 12u)) != 0u), select(-1.0, 1.0, (word & (1u << 13u)) != 0u), select(-1.0, 1.0, (word & (1u << 14u)) != 0u), select(-1.0, 1.0, (word & (1u << 15u)) != 0u)));
        subSum += dot(x4, vec4<f32>(select(-1.0, 1.0, (word & (1u << 16u)) != 0u), select(-1.0, 1.0, (word & (1u << 17u)) != 0u), select(-1.0, 1.0, (word & (1u << 18u)) != 0u), select(-1.0, 1.0, (word & (1u << 19u)) != 0u)));
        subSum += dot(x5, vec4<f32>(select(-1.0, 1.0, (word & (1u << 20u)) != 0u), select(-1.0, 1.0, (word & (1u << 21u)) != 0u), select(-1.0, 1.0, (word & (1u << 22u)) != 0u), select(-1.0, 1.0, (word & (1u << 23u)) != 0u)));
        subSum += dot(x6, vec4<f32>(select(-1.0, 1.0, (word & (1u << 24u)) != 0u), select(-1.0, 1.0, (word & (1u << 25u)) != 0u), select(-1.0, 1.0, (word & (1u << 26u)) != 0u), select(-1.0, 1.0, (word & (1u << 27u)) != 0u)));
        subSum += dot(x7, vec4<f32>(select(-1.0, 1.0, (word & (1u << 28u)) != 0u), select(-1.0, 1.0, (word & (1u << 29u)) != 0u), select(-1.0, 1.0, (word & (1u << 30u)) != 0u), select(-1.0, 1.0, (word & (1u << 31u)) != 0u)));
        acc[r] = acc[r] + subSum * scale;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_pq2_0:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readScale(scaleIdx: u32) -> f32 {
  let pair = unpack2x16float(scales16[scaleIdx >> 1u]);
  return select(pair.x, pair.y, (scaleIdx & 1u) != 0u);
}

fn decode4x2bit(byteVal: u32) -> vec4<f32> {
  return vec4<f32>(
    f32(i32(byteVal & 3u) - 1),
    f32(i32((byteVal >> 2u) & 3u) - 1),
    f32(i32((byteVal >> 4u) & 3u) - 1),
    f32(i32((byteVal >> 6u) & 3u) - 1)
  );
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let numUnits = p.nb * 8u; // each unit is 16 weights (1 u32 in PQ2_0)
  let xRowBase = m * (p.K >> 2u);

  var acc = vec4<f32>(0.0);

  for (var u = tid; u < numUnits; u = u + WG) {
    let blk = u >> 3u;
    let sub = u & 7u;
    let xVecBase = xRowBase + u * 4u;

    let x0 = x[xVecBase + 0u];
    let x1 = x[xVecBase + 1u];
    let x2 = x[xVecBase + 2u];
    let x3 = x[xVecBase + 3u];

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let word = quants[(n * p.nb + blk) * 8u + sub];
        let scale = readScale(n * p.nb + blk);
        var subSum = 0.0;
        subSum += dot(x0, decode4x2bit(word & 0xffu));
        subSum += dot(x1, decode4x2bit((word >> 8u) & 0xffu));
        subSum += dot(x2, decode4x2bit((word >> 16u) & 0xffu));
        subSum += dot(x3, decode4x2bit((word >> 24u) & 0xffu));
        acc[r] = acc[r] + subSum * scale;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_ptq1_0:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

fn readScale(scaleIdx: u32) -> f32 {
  let pair = unpack2x16float(scales16[scaleIdx >> 1u]);
  return select(pair.x, pair.y, (scaleIdx & 1u) != 0u);
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let numUnits = p.nb * 16u; // 16 threads cover one 128-weight PTQ1_0 block
  let xRowBase = m * p.K;
  let pow3 = array<u32, 5>(1u, 3u, 9u, 27u, 81u);

  var acc = vec4<f32>(0.0);

  for (var u = tid; u < numUnits; u = u + WG) {
    let blk = u >> 4u;
    let sub = u & 15u;
    let xBlkBase = xRowBase + blk * 128u;

    // Preload activations for this thread's assigned trits
    let xa0 = x[xBlkBase + sub + 0u];
    let xa1 = x[xBlkBase + sub + 16u];
    let xa2 = x[xBlkBase + sub + 32u];
    let xa3 = x[xBlkBase + sub + 48u];
    let xa4 = x[xBlkBase + sub + 64u];

    var xb0 = 0.0; var xb1 = 0.0; var xb2 = 0.0; var xb3 = 0.0; var xb4 = 0.0;
    if (sub < 8u) {
      xb0 = x[xBlkBase + 80u + sub + 0u];
      xb1 = x[xBlkBase + 80u + sub + 8u];
      xb2 = x[xBlkBase + 80u + sub + 16u];
      xb3 = x[xBlkBase + 80u + sub + 24u];
      xb4 = x[xBlkBase + 80u + sub + 32u];
    }
    var xc0 = 0.0; var xc1 = 0.0; var xc2 = 0.0; var xc3 = 0.0;
    if (sub < 2u) {
      xc0 = x[xBlkBase + 120u + sub + 0u];
      xc1 = x[xBlkBase + 120u + sub + 2u];
      xc2 = x[xBlkBase + 120u + sub + 4u];
      xc3 = x[xBlkBase + 120u + sub + 6u];
    }

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let baseByte = (n * p.nb + blk) * 26u;
        let scale = readScale(n * p.nb + blk);
        var subSum = 0.0;

        let ba = readByte(baseByte + sub);
        subSum += xa0 * f32(i32((((ba * 1u) & 0xffu) * 3u) >> 8u) - 1);
        subSum += xa1 * f32(i32((((ba * 3u) & 0xffu) * 3u) >> 8u) - 1);
        subSum += xa2 * f32(i32((((ba * 9u) & 0xffu) * 3u) >> 8u) - 1);
        subSum += xa3 * f32(i32((((ba * 27u) & 0xffu) * 3u) >> 8u) - 1);
        subSum += xa4 * f32(i32((((ba * 81u) & 0xffu) * 3u) >> 8u) - 1);

        if (sub < 8u) {
          let bb = readByte(baseByte + 16u + sub);
          subSum += xb0 * f32(i32((((bb * 1u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xb1 * f32(i32((((bb * 3u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xb2 * f32(i32((((bb * 9u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xb3 * f32(i32((((bb * 27u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xb4 * f32(i32((((bb * 81u) & 0xffu) * 3u) >> 8u) - 1);
        }
        if (sub < 2u) {
          let bc = readByte(baseByte + 24u + sub);
          subSum += xc0 * f32(i32((((bc * 1u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xc1 * f32(i32((((bc * 3u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xc2 * f32(i32((((bc * 9u) & 0xffu) * 3u) >> 8u) - 1);
          subSum += xc3 * f32(i32((((bc * 27u) & 0xffu) * 3u) >> 8u) - 1);
        }

        acc[r] = acc[r] + subSum * scale;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_q4_0:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

fn readFp16AtByte(byteIdx: u32) -> f32 {
  let u16val = readByte(byteIdx) | (readByte(byteIdx + 1u) << 8u);
  return unpack2x16float(u16val).x;
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let xRowBase = m * p.K;

  var acc = vec4<f32>(0.0);

  for (var blk = tid; blk < p.nb; blk = blk + WG) {
    let xBlkBase = xRowBase + blk * 32u;
    var xSum = 0.0;
    for (var j = 0u; j < 32u; j = j + 1u) {
      xSum = xSum + x[xBlkBase + j];
    }

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let baseByte = (n * p.nb + blk) * 18u + (scales16[0] & 0u);
        let d = readFp16AtByte(baseByte);
        var qDot = 0.0;
        for (var j = 0u; j < 16u; j = j + 1u) {
          let qb = readByte(baseByte + 2u + j);
          qDot = qDot + x[xBlkBase + j] * f32(qb & 15u) + x[xBlkBase + 16u + j] * f32(qb >> 4u);
        }
        acc[r] = acc[r] + (qDot - 8.0 * xSum) * d;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_q4_1:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let xRowBase = m * p.K;

  var acc = vec4<f32>(0.0);

  for (var blk = tid; blk < p.nb; blk = blk + WG) {
    let xBlkBase = xRowBase + blk * 32u;
    var xSum = 0.0;
    for (var j = 0u; j < 32u; j = j + 1u) {
      xSum = xSum + x[xBlkBase + j];
    }

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let wordBase = (n * p.nb + blk) * 5u + (scales16[0] & 0u);
        let dm = unpack2x16float(quants[wordBase]);
        let d = dm.x;
        let mn = dm.y;
        let baseByte = wordBase * 4u + 4u;
        var qDot = 0.0;
        for (var j = 0u; j < 16u; j = j + 1u) {
          let qb = readByte(baseByte + j);
          qDot = qDot + x[xBlkBase + j] * f32(qb & 15u) + x[xBlkBase + 16u + j] * f32(qb >> 4u);
        }
        acc[r] = acc[r] + qDot * d + xSum * mn;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_q4_k:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let numUnits = p.nb * 8u; // 8 sub-blocks of 32 weights per 256-weight super-block
  let xRowBase = m * p.K;

  var acc = vec4<f32>(0.0);

  for (var u = tid; u < numUnits; u = u + WG) {
    let blk = u >> 3u;
    let sub = u & 7u;
    let xSubBase = xRowBase + u * 32u;
    let isHigh = (sub & 1u) != 0u;
    let pairIdx = sub >> 1u;

    var xSum = 0.0;
    for (var l = 0u; l < 32u; l = l + 1u) {
      xSum = xSum + x[xSubBase + l];
    }

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let blkWordBase = (n * p.nb + blk) * 36u + (scales16[0] & 0u);
        let baseByte = blkWordBase * 4u;
        let dm = unpack2x16float(quants[blkWordBase]);
        let d = dm.x;
        let dmin = dm.y;

        var sc: u32 = 0u;
        var mn: u32 = 0u;
        if (sub < 4u) {
          sc = readByte(baseByte + 4u + sub) & 63u;
          mn = readByte(baseByte + 8u + sub) & 63u;
        } else {
          sc = (readByte(baseByte + 8u + sub) & 15u) | ((readByte(baseByte + sub) >> 6u) << 4u);
          mn = (readByte(baseByte + 8u + sub) >> 4u) | ((readByte(baseByte + 4u + sub) >> 6u) << 4u);
        }

        let qBaseByte = baseByte + 16u + pairIdx * 32u;
        var qDot = 0.0;
        for (var l = 0u; l < 32u; l = l + 1u) {
          let qb = readByte(qBaseByte + l);
          let nib = select(qb & 15u, qb >> 4u, isHigh);
          qDot = qDot + x[xSubBase + l] * f32(nib);
        }
        acc[r] = acc[r] + (d * f32(sc)) * qDot - (dmin * f32(mn)) * xSum;
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,gemv_q6_k:`
const WG: u32 = 64u;
const ROWS: u32 = 4u;

struct Params {
  M: u32,
  N: u32,
  K: u32,
  nb: u32,
  gridX: u32,
  hasResid: u32,
  rowOffset: u32,
  totalN: u32,
};

@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> quants: array<u32>;
@group(0) @binding(3) var<storage, read> scales16: array<u32>;
@group(0) @binding(4) var<storage, read> resid: array<f32>;
@group(0) @binding(5) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<vec4<f32>, 64>;

fn readByte(byteIdx: u32) -> u32 {
  return (quants[byteIdx >> 2u] >> ((byteIdx & 3u) * 8u)) & 0xffu;
}

fn readSByte(byteIdx: u32) -> i32 {
  let b = readByte(byteIdx);
  return select(i32(b), i32(b) - 256, b >= 128u);
}

fn readFp16AtByte(byteIdx: u32) -> f32 {
  let u16val = readByte(byteIdx) | (readByte(byteIdx + 1u) << 8u);
  return unpack2x16float(u16val).x;
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowBase = (wg.y * p.gridX + wg.x) * ROWS;
  let m = wg.z;
  if (m >= p.M) { return; }
  let tid = lid.x;
  let numUnits = p.nb * 8u; // 8 sub-blocks of 32 weights per 256-weight super-block
  let xRowBase = m * p.K;

  var acc = vec4<f32>(0.0);

  for (var u = tid; u < numUnits; u = u + WG) {
    let blk = u >> 3u;
    let sub = u & 7u;
    let nHalf = sub >> 2u; // 0 or 1
    let qGroup = sub & 3u; // 0..3
    let xSubBase = xRowBase + u * 32u;

    for (var r = 0u; r < ROWS; r = r + 1u) {
      let rowIdx = rowBase + r;
      if (rowIdx < p.N) {
        let baseByte = (rowIdx * p.nb + blk) * 210u + (scales16[0] & 0u);
        let d = readFp16AtByte(baseByte + 208u);
        let qlBase = baseByte + nHalf * 64u + (qGroup & 1u) * 32u;
        let qhBase = baseByte + 128u + nHalf * 32u;
        let scBase = baseByte + 192u + nHalf * 8u + qGroup * 2u;
        let sc0 = f32(readSByte(scBase));
        let sc1 = f32(readSByte(scBase + 1u));
        let qhShift = qGroup * 2u;
        let isUpperNib = qGroup >= 2u;

        var sum0 = 0.0;
        for (var l = 0u; l < 16u; l = l + 1u) {
          let qlb = readByte(qlBase + l);
          let qhb = readByte(qhBase + l);
          let qlNib = select(qlb & 15u, qlb >> 4u, isUpperNib);
          let qhBits = (qhb >> qhShift) & 3u;
          let q = f32(i32(qlNib | (qhBits << 4u)) - 32);
          sum0 = sum0 + x[xSubBase + l] * q;
        }
        var sum1 = 0.0;
        for (var l = 16u; l < 32u; l = l + 1u) {
          let qlb = readByte(qlBase + l);
          let qhb = readByte(qhBase + l);
          let qlNib = select(qlb & 15u, qlb >> 4u, isUpperNib);
          let qhBits = (qhb >> qhShift) & 3u;
          let q = f32(i32(qlNib | (qhBits << 4u)) - 32);
          sum1 = sum1 + x[xSubBase + l] * q;
        }
        acc[r] = acc[r] + d * (sc0 * sum0 + sc1 * sum1);
      }
    }
  }

  sdata[tid] = acc;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) { sdata[tid] = sdata[tid] + sdata[tid + s]; }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let totals = sdata[0];
    for (var r = 0u; r < ROWS; r = r + 1u) {
      let n = rowBase + r;
      if (n < p.N) {
        let outIdx = m * p.totalN + p.rowOffset + n;
        let resVal = select(0.0, resid[outIdx], p.hasResid != 0u);
        y[outIdx] = totals[r] + resVal;
      }
    }
  }
}
`,rope:`
struct Params { S: u32, H: u32, Dh: u32, rotaryDim: u32, posBase: u32, _p0: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> cosTable: array<f32>;
@group(0) @binding(2) var<storage, read> sinTable: array<f32>;
@group(0) @binding(3) var<storage, read_write> x: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let halfRot = p.rotaryDim >> 1u;
  let totalPairs = p.S * p.H * halfRot;
  let idx = wg.x * 64u + lid.x;
  if (idx >= totalPairs) { return; }

  let pair = idx % halfRot;
  let tmp = idx / halfRot;
  let h = tmp % p.H;
  let s = tmp / p.H;

  let pos = p.posBase + s;
  let csIdx = pos * halfRot + pair;
  let c = cosTable[csIdx];
  let sn = sinTable[csIdx];

  let base = (s * p.H + h) * p.Dh;
  let v0 = x[base + pair];
  let v1 = x[base + pair + halfRot];
  x[base + pair] = v0 * c - v1 * sn;
  x[base + pair + halfRot] = v1 * c + v0 * sn;
}
`,split_q_gate:`
struct Params { S: u32, H: u32, Dh: u32, _pad: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> qg: array<f32>;
@group(0) @binding(2) var<storage, read_write> q: array<f32>;
@group(0) @binding(3) var<storage, read_write> gate: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let total = p.S * p.H * p.Dh;
  let idx = wg.x * 256u + lid.x;
  if (idx >= total) { return; }
  let d = idx % p.Dh;
  let sh = idx / p.Dh;
  let srcBase = sh * (p.Dh * 2u);
  q[idx] = qg[srcBase + d];
  gate[idx] = qg[srcBase + p.Dh + d];
}
`,split_qkv:`
struct Params { S: u32, qDim: u32, kvDim: u32, _pad: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> qkv: array<f32>;
@group(0) @binding(2) var<storage, read_write> q: array<f32>;
@group(0) @binding(3) var<storage, read_write> k: array<f32>;
@group(0) @binding(4) var<storage, read_write> v: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let rowStride = p.qDim + 2u * p.kvDim;
  let total = p.S * rowStride;
  let idx = wg.x * 256u + lid.x;
  if (idx >= total) { return; }
  let s = idx / rowStride;
  let col = idx % rowStride;
  let val = qkv[idx];
  if (col < p.qDim) {
    q[s * p.qDim + col] = val;
  } else if (col < p.qDim + p.kvDim) {
    k[s * p.kvDim + (col - p.qDim)] = val;
  } else {
    v[s * p.kvDim + (col - p.qDim - p.kvDim)] = val;
  }
}
`,swiglu_fused:`
struct Params { S: u32, F: u32, _p0: u32, _p1: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> gateUp: array<f32>;
@group(0) @binding(2) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let total = p.S * p.F;
  let idx = wg.x * 256u + lid.x;
  if (idx >= total) { return; }
  let s = idx / p.F;
  let col = idx % p.F;
  let base = s * (p.F * 2u);
  let g = gateUp[base + col];
  let u = gateUp[base + p.F + col];
  out[idx] = (g / (1.0 + exp(-g))) * u;
}
`,add_inplace:`
struct Params { N: u32, _p0: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> dst: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = wg.x * 256u + lid.x;
  if (idx >= p.N) { return; }
  dst[idx] = a[idx] + b[idx];
}
`,sigmoid_gate:`
struct Params { N: u32, _p0: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> gate: array<f32>;
@group(0) @binding(2) var<storage, read_write> att: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = wg.x * 256u + lid.x;
  if (idx >= p.N) { return; }
  let g = gate[idx];
  att[idx] = att[idx] * (1.0 / (1.0 + exp(-g)));
}
`,swiglu:`
struct Params { N: u32, _p0: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> gate: array<f32>;
@group(0) @binding(2) var<storage, read> up: array<f32>;
@group(0) @binding(3) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(256)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = wg.x * 256u + lid.x;
  if (idx >= p.N) { return; }
  let g = gate[idx];
  out[idx] = (g / (1.0 + exp(-g))) * up[idx];
}
`,kv_append_q8:`
struct Params { S: u32, KV: u32, Dh: u32, posBase: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> cacheQ: array<u32>;
@group(0) @binding(3) var<storage, read_write> cacheS: array<f32>;

var<workgroup> smax: array<f32, 32>;
var<workgroup> sq: array<u32, 32>;

@compute @workgroup_size(32)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let blocksPerToken = p.KV * (p.Dh >> 5u);
  let totalBlocks = p.S * blocksPerToken;
  let blkIdx = wg.x;
  if (blkIdx >= totalBlocks) { return; }

  let tid = lid.x;
  let s = blkIdx / blocksPerToken;
  let rem = blkIdx % blocksPerToken;
  let srcBase = (s * blocksPerToken + rem) * 32u;
  let dstBlockIdx = ((p.posBase + s) * blocksPerToken) + rem;

  let v = src[srcBase + tid];
  smax[tid] = abs(v);
  workgroupBarrier();
  for (var st = 16u; st > 0u; st = st >> 1u) {
    if (tid < st) { smax[tid] = max(smax[tid], smax[tid + st]); }
    workgroupBarrier();
  }
  let amax = smax[0];
  let scale = amax / 127.0;
  let inv = select(0.0, 127.0 / amax, amax > 0.0);
  let q = clamp(i32(round(v * inv)), -127, 127);
  sq[tid] = u32(q & 0xff);
  workgroupBarrier();

  if (tid < 8u) {
    let b0 = sq[tid * 4u + 0u];
    let b1 = sq[tid * 4u + 1u];
    let b2 = sq[tid * 4u + 2u];
    let b3 = sq[tid * 4u + 3u];
    cacheQ[dstBlockIdx * 8u + tid] = b0 | (b1 << 8u) | (b2 << 16u) | (b3 << 24u);
  }
  if (tid == 0u) {
    cacheS[dstBlockIdx] = scale * 127.0; // unpack4x8snorm maps [-127, 127] to [-1, 1]
  }
}
`,attention_q8:`
struct Params { S: u32, H: u32, KV: u32, Dh: u32, posBase: u32, windowSize: u32, _p1: u32, _p2: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> q: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> Kq: array<u32>;
@group(0) @binding(3) var<storage, read> Ks: array<f32>;
@group(0) @binding(4) var<storage, read> Vq: array<u32>;
@group(0) @binding(5) var<storage, read> Vs: array<f32>;
@group(0) @binding(6) var<storage, read_write> out: array<vec4<f32>>;

var<workgroup> sdot: array<f32, 32>;

@compute @workgroup_size(32)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let idx = wg.x;
  if (idx >= p.S * p.H) { return; }
  let tid = lid.x;
  let h = idx % p.H;
  let qi = idx / p.H;
  let pos = p.posBase + qi;
  let kvh = h / (p.H / p.KV);

  let W4 = p.Dh >> 2u;   // vec4 count per head (e.g. 32 for Dh=128, 64 for Dh=256)
  let B32 = p.Dh >> 5u;  // 32-elem block count per head (e.g. 4 for Dh=128, 8 for Dh=256)
  let qBase = (qi * p.H + h) * W4;
  let scale = inverseSqrt(f32(p.Dh));

  var acc0 = vec4<f32>(0.0);
  var acc1 = vec4<f32>(0.0);
  var m = -1e30;
  var l = 0.0;

  // In PLaMo-3 swa_mask: key_positions > query_positions - window_size => j >= pos + 1 - windowSize
  var jStart = 0u;
  if (p.windowSize > 0u && pos + 1u > p.windowSize) {
    jStart = pos + 1u - p.windowSize;
  }

  for (var j = jStart; j <= pos; j = j + 1u) {
    let kvRow = j * p.KV + kvh;
    let qWordBase = kvRow * W4;
    let sBlockBase = kvRow * B32;

    var part = 0.0;
    if (tid < W4) {
      let kw = unpack4x8snorm(Kq[qWordBase + tid]) * Ks[sBlockBase + (tid >> 3u)];
      part = part + dot(q[qBase + tid], kw);
    }
    if (tid + 32u < W4) {
      let kw2 = unpack4x8snorm(Kq[qWordBase + tid + 32u]) * Ks[sBlockBase + ((tid + 32u) >> 3u)];
      part = part + dot(q[qBase + tid + 32u], kw2);
    }
    sdot[tid] = part;
    workgroupBarrier();
    for (var s = 16u; s > 0u; s = s >> 1u) {
      if (tid < s) { sdot[tid] = sdot[tid] + sdot[tid + s]; }
      workgroupBarrier();
    }

    let score = sdot[0] * scale;
    let mNew = max(m, score);
    let corr = exp(m - mNew);
    let wgt = exp(score - mNew);
    l = l * corr + wgt;

    if (tid < W4) {
      let vw = unpack4x8snorm(Vq[qWordBase + tid]) * Vs[sBlockBase + (tid >> 3u)];
      acc0 = acc0 * corr + wgt * vw;
    }
    if (tid + 32u < W4) {
      let vw2 = unpack4x8snorm(Vq[qWordBase + tid + 32u]) * Vs[sBlockBase + ((tid + 32u) >> 3u)];
      acc1 = acc1 * corr + wgt * vw2;
    }
    m = mNew;
    workgroupBarrier();
  }

  let invL = 1.0 / l;
  if (tid < W4) {
    out[qBase + tid] = acc0 * invL;
  }
  if (tid + 32u < W4) {
    out[qBase + tid + 32u] = acc1 * invL;
  }
}
`,conv1d_causal:`
struct Params { S: u32, C: u32, K: u32, loadState: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<f32>;
@group(0) @binding(3) var<storage, read> stateIn: array<f32>;
@group(0) @binding(4) var<storage, read_write> y: array<f32>;
@group(0) @binding(5) var<storage, read_write> stateOut: array<f32>;

fn ext(m: u32, c: u32) -> f32 {
  if (m + 1u < p.K) {
    return select(0.0, stateIn[m * p.C + c], p.loadState != 0u);
  }
  return x[(m - (p.K - 1u)) * p.C + c];
}

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>, @builtin(num_workgroups) nwg: vec3<u32>) {
  let i = (wid.y * nwg.x + wid.x) * 64u + lid.x;
  let outN = p.S * p.C;
  if (i < outN) {
    let c = i % p.C;
    let t = i / p.C;
    var acc = 0.0;
    for (var j = 0u; j < p.K; j = j + 1u) {
      acc = acc + w[c * p.K + j] * ext(t + j, c);
    }
    y[i] = acc / (1.0 + exp(-acc));
  } else if (i < outN + (p.K - 1u) * p.C) {
    let si = i - outN;
    let sc = si % p.C;
    let sk = si / p.C;
    stateOut[sk * p.C + sc] = ext(p.S + sk, sc);
  }
}
`,deltanet_gbeta:`
struct Params { S: u32, H: u32, _p0: u32, _p1: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read> aNeg: array<f32>;
@group(0) @binding(4) var<storage, read> dtBias: array<f32>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let i = wg.x * 64u + lid.x;
  let n = p.S * p.H;
  if (i >= n) { return; }
  let h = i % p.H;
  let x = a[i] + dtBias[h];
  let sp = max(x, 0.0) + log(1.0 + exp(-abs(x)));
  out[i] = aNeg[h] * sp;
  out[n + i] = 1.0 / (1.0 + exp(-b[i]));
}
`,deltanet_recur:`
struct Params { S: u32, H: u32, DK: u32, DV: u32, HK: u32, loadState: u32, _p0: u32, _p1: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> qkvConv: array<f32>;
@group(0) @binding(2) var<storage, read> gbeta: array<f32>;
@group(0) @binding(3) var<storage, read> stateIn: array<f32>;
@group(0) @binding(4) var<storage, read_write> core: array<f32>;
@group(0) @binding(5) var<storage, read_write> stateOut: array<f32>;

var<workgroup> ksh: array<f32, 128>;
var<workgroup> qsh: array<f32, 128>;

@compute @workgroup_size(128)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let h = wg.x;
  let hk = h % p.HK;
  let dv = lid.x;
  let DK = p.DK;
  let keyDim = p.HK * DK;
  let valDim = p.H * p.DV;
  let convDim = keyDim * 2u + valDim;
  let sbase = h * DK * p.DV + dv;
  let scale = inverseSqrt(f32(DK));
  let betaOff = p.S * p.H;

  var s: array<f32, 128>;
  for (var dk = 0u; dk < DK; dk = dk + 1u) {
    s[dk] = select(0.0, stateIn[sbase + dk * p.DV], p.loadState != 0u);
  }

  for (var t = 0u; t < p.S; t = t + 1u) {
    let rowConv = t * convDim;
    let qOff = rowConv + hk * DK;
    let kOff = rowConv + keyDim + hk * DK;
    let vOff = rowConv + keyDim * 2u + h * p.DV;
    let gbIdx = t * p.H + h;

    if (dv < DK) {
      qsh[dv] = qkvConv[qOff + dv];
      ksh[dv] = qkvConv[kOff + dv];
    }
    workgroupBarrier();

    var sk = 0.0;
    var sq = 0.0;
    for (var dk = 0u; dk < DK; dk = dk + 1u) {
      sk = sk + ksh[dk] * ksh[dk];
      sq = sq + qsh[dk] * qsh[dk];
    }
    let ik = inverseSqrt(sk + 1e-6);
    let iq = inverseSqrt(sq + 1e-6) * scale;

    if (dv < p.DV) {
      let gt = exp(gbeta[gbIdx]);
      let bt = gbeta[betaOff + gbIdx];
      var kv = 0.0;
      for (var dk = 0u; dk < DK; dk = dk + 1u) {
        s[dk] = s[dk] * gt;
        kv = kv + s[dk] * ksh[dk] * ik;
      }
      let delta = (qkvConv[vOff + dv] - kv) * bt;
      var o = 0.0;
      for (var dk = 0u; dk < DK; dk = dk + 1u) {
        s[dk] = s[dk] + ksh[dk] * ik * delta;
        o = o + s[dk] * qsh[dk] * iq;
      }
      core[(t * p.H + h) * p.DV + dv] = o;
    }
    workgroupBarrier();
  }

  if (dv < p.DV) {
    for (var dk = 0u; dk < DK; dk = dk + 1u) {
      stateOut[sbase + dk * p.DV] = s[dk];
    }
  }
}
`,deltanet_norm_gate:`
struct Params { rows: u32, DV: u32, eps: f32, _pad: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> core: array<f32>;
@group(0) @binding(2) var<storage, read> z: array<f32>;
@group(0) @binding(3) var<storage, read> gamma: array<f32>;
@group(0) @binding(4) var<storage, read_write> y: array<f32>;

var<workgroup> sdata: array<f32, 128>;

@compute @workgroup_size(128)
fn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
  let row = wg.x;
  if (row >= p.rows) { return; }
  let tid = lid.x;
  let base = row * p.DV;
  var s = 0.0;
  for (var i = tid; i < p.DV; i = i + 128u) {
    let c = core[base + i];
    s = s + c * c;
  }
  sdata[tid] = s;
  workgroupBarrier();
  for (var st = 64u; st > 0u; st = st >> 1u) {
    if (tid < st) { sdata[tid] = sdata[tid] + sdata[tid + st]; }
    workgroupBarrier();
  }
  let inv = inverseSqrt(sdata[0] / f32(p.DV) + p.eps);
  for (var i = tid; i < p.DV; i = i + 128u) {
    let zz = z[base + i];
    y[base + i] = gamma[i] * (core[base + i] * inv) * (zz / (1.0 + exp(-zz)));
  }
}
`,argmax:`
struct Params { vocab: u32, rowOffset: u32, _p0: u32, _p1: u32 };
@group(0) @binding(0) var<uniform> p: Params;
@group(0) @binding(1) var<storage, read> logits: array<f32>;
@group(0) @binding(2) var<storage, read_write> outToken: array<u32>;

var<workgroup> smax: array<f32, 256>;
var<workgroup> sidx: array<u32, 256>;

@compute @workgroup_size(256)
fn main(@builtin(local_invocation_id) lid: vec3<u32>) {
  let tid = lid.x;
  let base = p.rowOffset * p.vocab;
  var bestVal = -1e30;
  var bestIdx = 0u;
  for (var i = tid; i < p.vocab; i = i + 256u) {
    let v = logits[base + i];
    if (v > bestVal) {
      bestVal = v;
      bestIdx = i;
    }
  }
  smax[tid] = bestVal;
  sidx[tid] = bestIdx;
  workgroupBarrier();
  for (var s = 128u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      if (smax[tid + s] > smax[tid]) {
        smax[tid] = smax[tid + s];
        sidx[tid] = sidx[tid + s];
      }
    }
    workgroupBarrier();
  }
  if (tid == 0u) {
    outToken[0] = sidx[0];
  }
}
`};function E(e,t,n,r={}){let i=r.temperature??.6,a=r.topK??20,o=r.topP??.95,s=r.minP??0,c=r.repetitionPenalty??1;if(c!==1&&n.length>0){let r=new Set(n.slice(-128));for(let n of r)if(n>=0&&n<t){let t=e[n];e[n]=t<0?t*c:t/c}}if(i<=0){let n=0,r=e[0];for(let i=1;i<t;i++)e[i]>r&&(r=e[i],n=i);return n}let l=Math.max(1,Math.min(a>0?a:64,t)),u=new Int32Array(l).fill(-1),d=new Float32Array(l).fill(-1/0),f=0,p=-1/0;for(let n=0;n<t;n++){let t=e[n];if(t>p){u[f]=n,d[f]=t,f=0,p=d[0];for(let e=1;e<l;e++)d[e]<p&&(p=d[e],f=e)}}let m=Array.from({length:l},(e,t)=>t).filter(e=>u[e]>=0).sort((e,t)=>d[t]-d[e]);if(m.length===0)return 0;if(m.length===1)return u[m[0]];let h=d[m[0]],g=1/i,_=new Float32Array(m.length),v=0;for(let e=0;e<m.length;e++){let t=Math.exp((d[m[e]]-h)*g);_[e]=t,v+=t}for(let e=0;e<_.length;e++)_[e]/=v;let y=s*_[0],b=0,x=_.length;for(let e=0;e<_.length;e++){if(e>0&&_[e]<y){x=e;break}if(b+=_[e],b>=o){x=e+1;break}}let S=0;for(let e=0;e<x;e++)S+=_[e];let C=Math.random()*S;for(let e=0;e<x;e++)if(C-=_[e],C<=0)return u[m[e]];return u[m[x-1]]}function ie(){let e=[];for(let t=33;t<=126;t++)e.push(t);for(let t=161;t<=172;t++)e.push(t);for(let t=174;t<=255;t++)e.push(t);let t=[...e],n=0;for(let r=0;r<256;r++)e.includes(r)||(e.push(r),t.push(256+n),n++);let r=Array(256),i=new Map;for(let n=0;n<256;n++){let a=String.fromCodePoint(t[n]);r[e[n]]=a,i.set(a,e[n])}return{byteToChar:r,charToByte:i}}var{byteToChar:ae,charToByte:D}=ie(),oe=/(?:'[sSdDmMtT]|'[rR][eE]|'[vV][eE]|'[lL][lL])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu,se=-2e7,ce=-1e7,le=``,ue=60928,de=1e7,fe=class{model;tokens;tokenToIdMap;mergeRanks;specialTokens;specialTokenIds;specialRegex;isPlamo3;unigramRoot;byteTokenIds;plamoSpRegex;plamoBoundaryRegex;addBosToken;eosTokenId;eomTokenId;eotTokenId;bosTokenId;padTokenId;constructor(e){this.model=e.model??`gpt2`,this.isPlamo3=this.model===`plamo3`,this.tokens=e.tokens,this.addBosToken=e.addBosToken,this.eosTokenId=e.eosTokenId,this.eomTokenId=e.eomTokenId,this.eotTokenId=e.eotTokenId,this.bosTokenId=e.bosTokenId,this.padTokenId=e.padTokenId,this.tokenToIdMap=new Map,this.specialTokens=[],this.specialTokenIds=new Set;for(let t=0;t<e.tokens.length;t++){let n=e.tokens[t];this.tokenToIdMap.set(n,t);let r=e.tokenTypes?.[t];this.isPlamo3?(r===2||r===3)&&(this.specialTokens.push(n),this.specialTokenIds.add(t)):(r!==void 0&&r!==1||n.startsWith(`<`)&&n.endsWith(`>`)&&n.length>2)&&(n.startsWith(`[PAD`)||(this.specialTokens.push(n),this.specialTokenIds.add(t)))}if(this.isPlamo3){this.specialRegex=null,this.mergeRanks=new Map;let t={children:new Map,tokenId:-1,score:se},n=new Int32Array(256),r=e.scores??[],i=e.tokenTypes??[];for(let a=0;a<e.tokens.length;a++){let o=e.tokens[a];if((i[a]??1)===6&&o.length===6&&o.startsWith(`<0x`)&&o.endsWith(`>`)){let e=Number.parseInt(o.slice(3,5),16);!Number.isNaN(e)&&e>=0&&e<256&&(n[e]=a);continue}let s=t;for(let e=0;e<o.length;){let t=o.codePointAt(e);e+=t>65535?2:1;let n=s.children.get(t);n||(n={children:new Map,tokenId:-1,score:se},s.children.set(t,n)),s=n}s.tokenId=a;let c=r[a]??0;s.score=Number.isFinite(c)?Math.round(c*1e4):se}t.children.set(ue,{children:new Map,tokenId:de,score:0}),this.unigramRoot=t,this.byteTokenIds=n,this.plamoSpRegex=/(<\|plamo:[^|\s]{0,64}\|>)/g;let a=e.breakAroundConsecutiveSpacesThreshold??2,o=e.breakAroundRepeatedCharsThreshold??4,s=[];o>1&&s.push(`(.)\\2{${o-1},}`),a>1&&s.push(` {${a},}`),this.plamoBoundaryRegex=s.length>0?RegExp(`(${s.join(`|`)})`,`gu`):null}else{if(this.unigramRoot=null,this.byteTokenIds=null,this.plamoSpRegex=null,this.plamoBoundaryRegex=null,this.specialTokens.sort((e,t)=>t.length-e.length),this.specialTokens.length>0){let e=this.specialTokens.map(e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`));this.specialRegex=RegExp(`(${e.join(`|`)})`,`g`)}else this.specialRegex=null;this.mergeRanks=new Map;for(let t=0;t<e.merges.length;t++)this.mergeRanks.set(e.merges[t],t)}}getTokenId(e){return this.tokenToIdMap.get(e)}bpe(e){let t=this.tokenToIdMap.get(e);if(t!==void 0&&e.length<=1)return[t];let n=Array.from(e);for(;n.length>1;){let e=1/0,t=-1;for(let r=0;r<n.length-1;r++){let i=`${n[r]} ${n[r+1]}`,a=this.mergeRanks.get(i);a!==void 0&&a<e&&(e=a,t=r)}if(t===-1)break;let r=n[t],i=n[t+1],a=[],o=0;for(;o<n.length;)o<n.length-1&&n[o]===r&&n[o+1]===i?(a.push(r+i),o+=2):(a.push(n[o]),o++);n=a}let r=[];for(let e of n){let t=this.tokenToIdMap.get(e);t!==void 0&&r.push(t)}return r}encodePlainSegment(e){if(!e)return[];let t=new TextEncoder,n=[],r=e.match(oe)??[e];for(let e of r){let r=t.encode(e),i=``;for(let e=0;e<r.length;e++)i+=ae[r[e]];n.push(...this.bpe(i))}return n}encodePlamo3(e){if(!e||!this.unigramRoot||!this.byteTokenIds)return[];let t=e;this.plamoSpRegex&&(t=t.replace(this.plamoSpRegex,`${le}$1${le}`)),this.plamoBoundaryRegex&&(t=t.replace(this.plamoBoundaryRegex,`${le}$1${le}`));let n=[];for(let e=0;e<t.length;){let r=t.codePointAt(e);n.push(r),e+=r>65535?2:1}let r=n.length,i=new Float64Array(r+1);i.fill(0xde0b6b3a7640000),i[r]=0;let a=new Int32Array(r+1),o=new Int32Array(r+1);o.fill(-1);let s=[],c=[],l=[];for(let e=r-1;e>=0;e--){s.length=0,c.length=0,l.length=0;let t=this.unigramRoot,u=e;for(;u<r&&(t=t.children.get(n[u]),t);)u++,t.score>se&&(s.push(u-e),c.push(t.tokenId),l.push(t.score));let d=0xde0b6b3a7640000,f=1,p=-1;for(let t=s.length-1;t>=0;t--){let n=s[t],r=i[e+n]-l[t];r<d&&(d=r,f=n,p=c[t])}let m=i[e+1]-ce;m<d&&(d=m,f=1,p=-1),i[e]=d,a[e]=f,o[e]=p}let u=new TextEncoder,d=[],f=0;for(;f<r;){let e=o[f];if(e>=0)e!==de&&d.push(e);else{let e=u.encode(String.fromCodePoint(n[f]));for(let t=0;t<e.length;t++)d.push(this.byteTokenIds[e[t]])}f+=a[f]}return d}encode(e){if(!e)return[];if(this.isPlamo3)return this.encodePlamo3(e);if(!this.specialRegex)return this.encodePlainSegment(e);let t=[],n=0;this.specialRegex.lastIndex=0;let r;for(;(r=this.specialRegex.exec(e))!==null;){r.index>n&&t.push(...this.encodePlainSegment(e.slice(n,r.index)));let i=this.tokenToIdMap.get(r[0]);i===void 0?t.push(...this.encodePlainSegment(r[0])):t.push(i),n=this.specialRegex.lastIndex}return n<e.length&&t.push(...this.encodePlainSegment(e.slice(n))),t}decode(e,t=!0){let n=[],r=new TextEncoder;for(let i of e){if(t&&this.specialTokenIds.has(i))continue;let e=this.tokens[i];if(e!==void 0)if(this.isPlamo3){if(e.length===6&&e.startsWith(`<0x`)&&e.endsWith(`>`)){let t=Number.parseInt(e.slice(3,5),16);if(!Number.isNaN(t)){n.push(t);continue}}let t=r.encode(e);for(let e=0;e<t.length;e++)n.push(t[e])}else if(this.specialTokenIds.has(i)){let t=r.encode(e);for(let e of t)n.push(e)}else for(let t of e){let e=D.get(t);if(e!==void 0)n.push(e);else{let e=r.encode(t);for(let t of e)n.push(t)}}}return new TextDecoder(`utf-8`,{fatal:!1}).decode(new Uint8Array(n))}createDecoderStream(e=!0){let t=[],n=0;return{push:r=>{t.push(r);let i=this.decode(t,e),a=i.length;for(;a>n&&i.charCodeAt(a-1)===65533;)a--;let o=i.slice(n,a);return n=a,o},flush:()=>{if(t.length===0)return``;let r=this.decode(t,e),i=r.slice(n);return n=r.length,i}}}tokenToId(e){return this.tokenToIdMap.get(e)}formatChat(e,t={}){if(this.isPlamo3){let n=t.targetLang??`ja`,r=`${this.bosTokenId===void 0?`<|plamo:bos|>`:this.tokens[this.bosTokenId]??`<|plamo:bos|>`}<|plamo:tag|>dataset<|plamo:msg|>translation`,i=e.filter(e=>e.role!==`system`),a=e.find(e=>e.role===`system`);a?.content?.trim()&&(r+=`<|plamo:tag|>context<|plamo:msg|>${a.content.trim()}`);for(let e=0;e<i.length-1;e++){let a=i[e];a.role===`user`?(r+=`<|plamo:tag|>input`,t.sourceLang&&(r+=`<|plamo:key|>lang<|plamo:val|>${t.sourceLang}`),r+=`<|plamo:msg|>${a.content}`):r+=`<|plamo:tag|>output<|plamo:key|>lang<|plamo:val|>${n}<|plamo:msg|>${a.content}`}let o=i[i.length-1];return o&&(r+=`<|plamo:tag|>input`,t.sourceLang&&(r+=`<|plamo:key|>lang<|plamo:val|>${t.sourceLang}`),r+=`<|plamo:msg|>${o.content}<|plamo:tag|>output<|plamo:key|>lang<|plamo:val|>${n}<|plamo:msg|>`),r}let n=t.addGenerationPrompt??!0,r=t.enableThinking??!1,i=``;for(let t of e)t.role===`assistant`&&!r&&this.tokenToIdMap.has(`<think>`)&&this.tokenToIdMap.has(`</think>`)&&!t.content.startsWith(`<think>`)?i+=`<|im_start|>assistant\n<think>\n\n</think>\n\n${t.content}<|im_end|>\n`:i+=`<|im_start|>${t.role}\n${t.content}<|im_end|>\n`;return n&&(i+=`<|im_start|>assistant
`,!r&&this.tokenToIdMap.has(`<think>`)&&this.tokenToIdMap.has(`</think>`)?i+=`<think>

</think>

`:r&&this.tokenToIdMap.has(`<think>`)&&(i+=`<think>
`)),i}},pe=262144,me=264192,he=266240,ge=528384,_e=659456,ve=790528,ye=806912,be=1048576,O=127,xe=125,k=123,A=2,j=3,Se=4,Ce=5,M=11,N=12,P=13,we=32,Te=33,Ee=34,F=42,De=44,Oe=45,ke=47,Ae=56,je=65,Me=67,Ne=73,I=79,L=106,R=108,Pe=113,Fe=114,z=116,Ie=118,B=146,Le=147,V=148,H=178,Re=253,U=0,ze=1,Be=2,Ve=12,He=16,Ue=17,We=19,Ge=27,Ke=31,qe=78,Je=136,Ye=139,Xe=141,Ze=142,Qe=145,$e=149,W=174,G=186,et=228,tt=230;function nt(e){let t=[],n=e>>>0;do{let e=n&127;n>>>=7,n!==0&&(e|=128),t.push(e)}while(n!==0);return t}function rt(e){let t=[],n=e|0,r=!0;for(;r;){let e=n&127;n>>=7,n===0&&!(e&64)||n===-1&&e&64?r=!1:e|=128,t.push(e)}return t}function it(e){let t=new ArrayBuffer(4);return new DataView(t).setFloat32(0,e,!0),Array.from(new Uint8Array(t))}function at(e){let t=new ArrayBuffer(16),n=new DataView(t);for(let t=0;t<8;t++)n.setInt16(t*2,e,!0);return[Re,...nt(Ve),...new Uint8Array(t)]}function K(e,...t){return[Re,...nt(e),...t]}function q(e,t,n=0){return[Re,...nt(e),...nt(t),...nt(n)]}function J(e,t,n=0){return[e,...nt(t),...nt(n)]}function Y(e){return[je,...rt(e)]}function ot(e){return[Me,...it(e)]}function X(e){return[we,...nt(e)]}function Z(e){return[Te,...nt(e)]}function Q(e){return[Ee,...nt(e)]}function st(e){return[...X(e),...K(Ge,0),...X(e),...K(Ge,1),L,...X(e),...K(Ge,2),L,...X(e),...K(Ge,3),L]}function ct(e){return[...X(e),...K(Ke,0),...X(e),...K(Ke,1),B,...X(e),...K(Ke,2),B,...X(e),...K(Ke,3),B]}function lt(e,t=0){return[...e,...J(ke,1,t),...Y(2),z,...J(F,2,0)]}function ut(e,t,n,r,i,a,o){return[...X(e),...X(i),R,...X(r),L,...X(t),L,...Y(2),z,...Y(be),L,...Q(o),...X(n),Se,xe,...X(o),...J(F,2,0),...X(a),B,Ce,...X(a),M,...J(Ae,2,0)]}function dt(){let e=[...Y(0),...Z(7),A,64,j,64,...X(7),...X(0),I,P,1,...Y(0),...Z(8),A,64,j,64,...X(8),...X(1),I,P,1,...ot(0),...K(We),...Z(14),...X(7),...X(2),R,...Y(2),z,...Y(he),L,...Z(10),...X(3),...X(8),...X(2),R,...Y(2),z,L,...Z(11),...Y(0),...Z(9),A,64,j,64,...X(9),...X(2),I,P,1,...X(14),...X(10),...q(U,2,0),...X(11),...q(U,2,0),...K(tt),...K(et),...Z(14),...X(10),...Y(16),L,...Z(10),...X(11),...Y(16),L,...Z(11),...X(9),...Y(4),L,...Z(9),N,0,M,M,...ct(14),...Z(13),...ut(7,8,4,5,6,13,12),...X(8),...Y(1),L,...Z(8),N,0,M,M,...X(7),...Y(1),L,...Z(7),N,0,M,M,M];return yt([[6,O],[1,xe],[1,k]],e)}function ft(){let e=(e,t)=>[...X(t),...X(e),...X(12),L,...J(Oe,0,0),...Y(3),z,...q(ze,3,pe),...X(34),...K(G),...K(W),...Z(t)],t=[...X(3),...Y(4),z,...Z(22),...X(3),...Y(1),z,...Z(23),...Y(0),...Z(9),A,64,j,64,...X(9),...X(0),I,P,1,...Y(0),...Z(10),A,64,j,64,...X(10),...Y(3),L,...X(1),I,P,1,...ot(0),...Z(25),...ot(0),...Z(26),...ot(0),...Z(27),...ot(0),...Z(28),...X(4),...X(10),...X(22),R,L,...Q(14),...X(22),L,...Q(15),...X(22),L,...Q(16),...X(22),L,...Z(17),...X(5),...X(10),...X(23),R,L,...Q(18),...X(23),L,...Q(19),...X(23),L,...Q(20),...X(23),L,...Z(21),...Y(0),...Z(11),A,64,j,64,...X(11),...X(3),I,P,1,...Y(0),...K(Ue),...Q(30),...Q(31),...Q(32),...Z(33),...X(9),...X(3),R,...X(11),L,...Y(8),z,...Y(ge),L,...Z(13),...Y(0),...Z(12),A,64,j,64,...X(12),...Y(16),I,P,1,...X(13),...X(12),...Y(4),z,L,...q(U,4,0),...Z(34),...e(14,30),...e(15,31),...e(16,32),...e(17,33),...X(12),...Y(1),L,...Z(12),N,0,M,M,...X(9),...X(3),R,...X(11),L,...Y(2),z,...J(F,2,ve),...Z(29),...X(25),...st(30),H,...lt(X(18),0),V,...X(29),V,B,...Z(25),...X(26),...st(31),H,...lt(X(19),0),V,...X(29),V,B,...Z(26),...X(27),...st(32),H,...lt(X(20),0),V,...X(29),V,B,...Z(27),...X(28),...st(33),H,...lt(X(21),0),V,...X(29),V,B,...Z(28),...X(14),...Y(16),L,...Z(14),...X(15),...Y(16),L,...Z(15),...X(16),...Y(16),L,...Z(16),...X(17),...Y(16),L,...Z(17),...X(18),...Y(2),L,...Z(18),...X(19),...Y(2),L,...Z(19),...X(20),...Y(2),L,...Z(20),...X(21),...Y(2),L,...Z(21),...X(11),...Y(1),L,...Z(11),N,0,M,M,...ut(9,10,6,7,8,25,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,26,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,27,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,28,24),...X(10),...Y(1),L,...Z(10),N,0,M,M,A,64,j,64,...X(10),...X(1),I,P,1,...ot(0),...Z(25),...X(4),...X(10),...X(22),R,L,...Z(14),...X(5),...X(10),...X(23),R,L,...Z(18),...Y(0),...Z(11),A,64,j,64,...X(11),...X(3),I,P,1,...Y(0),...K(Ue),...Z(30),...X(9),...X(3),R,...X(11),L,...Y(8),z,...Y(ge),L,...Z(13),...Y(0),...Z(12),A,64,j,64,...X(12),...Y(16),I,P,1,...X(13),...X(12),...Y(4),z,L,...q(U,4,0),...Z(34),...e(14,30),...X(12),...Y(1),L,...Z(12),N,0,M,M,...X(9),...X(3),R,...X(11),L,...Y(2),z,...J(F,2,ve),...Z(29),...X(25),...st(30),H,...lt(X(18),0),V,...X(29),V,B,...Z(25),...X(14),...Y(16),L,...Z(14),...X(18),...Y(2),L,...Z(18),...X(11),...Y(1),L,...Z(11),N,0,M,M,...ut(9,10,6,7,8,25,24),...X(10),...Y(1),L,...Z(10),N,0,M,M,...X(9),...Y(1),L,...Z(9),N,0,M,M,M];return yt([[16,O],[5,xe],[5,k]],t)}function pt(){let e=(e,t)=>[...X(e),...X(12),...Y(3),z,L,...q(Be,3,0),...Z(38),...X(t),...X(38),...X(39),...K(qe),...X(40),...K(Qe),...X(34),...K(G),...X(38),...Y(2),...K(Xe),...X(39),...K(qe),...X(40),...K(Qe),...X(35),...K(G),...K(W),...X(38),...Y(4),...K(Xe),...X(39),...K(qe),...X(40),...K(Qe),...X(36),...K(G),...X(38),...Y(6),...K(Xe),...X(40),...K(Qe),...X(37),...K(G),...K(W),...K(W),...K(W),...Z(t)],t=[...at(3),...Z(39),...at(1),...Z(40),...X(3),...Y(5),z,...Z(22),...X(3),...Y(1),z,...Z(23),...Y(0),...Z(9),A,64,j,64,...X(9),...X(0),I,P,1,...Y(0),...Z(10),A,64,j,64,...X(10),...Y(3),L,...X(1),I,P,1,...ot(0),...Z(25),...ot(0),...Z(26),...ot(0),...Z(27),...ot(0),...Z(28),...X(4),...X(10),...X(22),R,L,...Q(14),...X(22),L,...Q(15),...X(22),L,...Q(16),...X(22),L,...Z(17),...X(5),...X(10),...X(23),R,L,...Q(18),...X(23),L,...Q(19),...X(23),L,...Q(20),...X(23),L,...Z(21),...Y(0),...Z(11),A,64,j,64,...X(11),...X(3),I,P,1,...Y(0),...K(Ue),...Q(30),...Q(31),...Q(32),...Z(33),...Y(0),...Z(12),A,64,j,64,...X(12),...Y(4),I,P,1,...X(9),...X(3),R,...X(11),L,...Y(8),z,...X(12),...Y(6),z,L,...Y(_e),L,...Q(13),...q(U,4,0),...Z(34),...X(13),...q(U,4,16),...Z(35),...X(13),...q(U,4,32),...Z(36),...X(13),...q(U,4,48),...Z(37),...e(14,30),...e(15,31),...e(16,32),...e(17,33),...X(12),...Y(1),L,...Z(12),N,0,M,M,...X(9),...X(3),R,...X(11),L,...Y(2),z,...J(F,2,ve),...Z(29),...X(25),...st(30),H,...lt(X(18),0),V,...X(29),V,B,...Z(25),...X(26),...st(31),H,...lt(X(19),0),V,...X(29),V,B,...Z(26),...X(27),...st(32),H,...lt(X(20),0),V,...X(29),V,B,...Z(27),...X(28),...st(33),H,...lt(X(21),0),V,...X(29),V,B,...Z(28),...X(14),...Y(32),L,...Z(14),...X(15),...Y(32),L,...Z(15),...X(16),...Y(32),L,...Z(16),...X(17),...Y(32),L,...Z(17),...X(18),...Y(2),L,...Z(18),...X(19),...Y(2),L,...Z(19),...X(20),...Y(2),L,...Z(20),...X(21),...Y(2),L,...Z(21),...X(11),...Y(1),L,...Z(11),N,0,M,M,...ut(9,10,6,7,8,25,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,26,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,27,24),...X(10),...Y(1),L,...Z(10),...ut(9,10,6,7,8,28,24),...X(10),...Y(1),L,...Z(10),N,0,M,M,A,64,j,64,...X(10),...X(1),I,P,1,...ot(0),...Z(25),...X(4),...X(10),...X(22),R,L,...Z(14),...X(5),...X(10),...X(23),R,L,...Z(18),...Y(0),...Z(11),A,64,j,64,...X(11),...X(3),I,P,1,...Y(0),...K(Ue),...Z(30),...Y(0),...Z(12),A,64,j,64,...X(12),...Y(4),I,P,1,...X(9),...X(3),R,...X(11),L,...Y(8),z,...X(12),...Y(6),z,L,...Y(_e),L,...Q(13),...q(U,4,0),...Z(34),...X(13),...q(U,4,16),...Z(35),...X(13),...q(U,4,32),...Z(36),...X(13),...q(U,4,48),...Z(37),...e(14,30),...X(12),...Y(1),L,...Z(12),N,0,M,M,...X(9),...X(3),R,...X(11),L,...Y(2),z,...J(F,2,ve),...Z(29),...X(25),...st(30),H,...lt(X(18),0),V,...X(29),V,B,...Z(25),...X(14),...Y(32),L,...Z(14),...X(18),...Y(2),L,...Z(18),...X(11),...Y(1),L,...Z(11),N,0,M,M,...ut(9,10,6,7,8,25,24),...X(10),...Y(1),L,...Z(10),N,0,M,M,...X(9),...Y(1),L,...Z(9),N,0,M,M,M];return yt([[16,O],[5,xe],[11,k]],t)}function mt(){let e=(e,t)=>[...t===null?X(e):[...X(e),...X(t),...K($e),...X(24),...K(qe)],...X(25),...K($e),...Y(8),...K(Xe),...X(26),...K(Qe)],t=[null,27,28,29,30],n=[];for(let r=0;r<5;r++){let i=t[r];n.push(...X(20),...e(21,i),...X(12),...q(U,4,r*32),...K(G),...K(W),...Z(20)),n.push(...X(20),...e(22,i),...X(12),...q(U,4,r*32+16),...K(G),...K(W),...Z(20)),n.push(...X(20),...e(23,i),...X(12),...q(U,4,160+r*16),...K(G),...K(W),...Z(20))}let r=[...at(255),...Z(24),...at(3),...Q(25),...Z(27),...at(1),...Z(26),...at(9),...Z(28),...at(27),...Z(29),...at(81),...Z(30),...Y(me),...q(U,4,0),...Z(31),...X(3),...Y(26),R,...Z(15),...X(3),...Y(1),z,...Z(16),...Y(0),...Z(9),A,64,j,64,...X(9),...X(0),I,P,1,...Y(0),...Z(10),A,64,j,64,...X(10),...X(1),I,P,1,...ot(0),...Z(18),...X(4),...X(10),...X(15),R,L,...Z(13),...X(5),...X(10),...X(16),R,L,...Z(14),...Y(0),...Z(11),A,64,j,64,...X(11),...X(3),I,P,1,...Y(0),...K(Ue),...Z(20),...X(9),...X(3),R,...X(11),L,...Y(8),z,...Y(ge),L,...Z(12),...X(13),...q(Be,0,0),...Z(21),...X(13),...q(Be,0,8),...Z(22),...X(13),...q(Be,0,16),...Z(23),...n,...X(20),...X(13),...J(ke,0,24),...K(He),...K(Je),...X(31),...K($e),...X(24),...K(qe),...X(25),...K($e),...Y(8),...K(Xe),...X(26),...K(Qe),...X(12),...q(U,4,240),...K(G),...K(W),...Z(20),...X(9),...X(3),R,...X(11),L,...Y(2),z,...J(F,2,ve),...Z(19),...X(18),...st(20),H,...lt(X(14),0),V,...X(19),V,B,...Z(18),...X(13),...Y(26),L,...Z(13),...X(14),...Y(2),L,...Z(14),...X(11),...Y(1),L,...Z(11),N,0,M,M,...ut(9,10,6,7,8,18,17),...X(10),...Y(1),L,...Z(10),N,0,M,M,...X(9),...Y(1),L,...Z(9),N,0,M,M,M];return yt([[9,O],[2,xe],[12,k]],r)}function ht(){let e=(e,t)=>[...X(e),...q(Be,0,2),...Z(28),...X(e),...q(Be,0,10),...Z(29),...X(28),...X(30),...K(qe),...X(31),...K(Qe),...X(24),...K(G),...X(29),...X(30),...K(qe),...X(31),...K(Qe),...X(25),...K(G),...K(W),...X(28),...Y(4),...K(Xe),...X(31),...K(Qe),...X(26),...K(G),...X(29),...Y(4),...K(Xe),...X(31),...K(Qe),...X(27),...K(G),...K(W),...K(W),...Z(23),...X(t),...st(23),H,...lt(X(e),0),V,...X(22),V,B,...Z(t)],t=[...at(15),...Z(30),...at(8),...Z(31),...X(3),...Y(18),R,...Z(16),...Y(0),...Z(8),A,64,j,64,...X(8),...X(0),I,P,1,...Y(0),...Z(9),A,64,j,64,...X(9),...Y(3),L,...X(1),I,P,1,...ot(0),...Z(18),...ot(0),...Z(19),...ot(0),...Z(20),...ot(0),...Z(21),...X(4),...X(9),...X(16),R,L,...Q(12),...X(16),L,...Q(13),...X(16),L,...Q(14),...X(16),L,...Z(15),...Y(0),...Z(10),A,64,j,64,...X(10),...X(3),I,P,1,...X(8),...X(3),R,...X(10),L,...Y(6),z,...Y(ge),L,...Q(11),...q(U,4,0),...Z(24),...X(11),...q(U,4,16),...Z(25),...X(11),...q(U,4,32),...Z(26),...X(11),...q(U,4,48),...Z(27),...X(8),...X(3),R,...X(10),L,...Y(2),z,...J(F,2,ve),...Z(22),...e(12,18),...e(13,19),...e(14,20),...e(15,21),...X(12),...Y(18),L,...Z(12),...X(13),...Y(18),L,...Z(13),...X(14),...Y(18),L,...Z(14),...X(15),...Y(18),L,...Z(15),...X(10),...Y(1),L,...Z(10),N,0,M,M,...ut(8,9,5,6,7,18,17),...X(9),...Y(1),L,...Z(9),...ut(8,9,5,6,7,19,17),...X(9),...Y(1),L,...Z(9),...ut(8,9,5,6,7,20,17),...X(9),...Y(1),L,...Z(9),...ut(8,9,5,6,7,21,17),...X(9),...Y(1),L,...Z(9),N,0,M,M,A,64,j,64,...X(9),...X(1),I,P,1,...ot(0),...Z(18),...X(4),...X(9),...X(16),R,L,...Z(12),...Y(0),...Z(10),A,64,j,64,...X(10),...X(3),I,P,1,...X(8),...X(3),R,...X(10),L,...Y(6),z,...Y(ge),L,...Q(11),...q(U,4,0),...Z(24),...X(11),...q(U,4,16),...Z(25),...X(11),...q(U,4,32),...Z(26),...X(11),...q(U,4,48),...Z(27),...X(8),...X(3),R,...X(10),L,...Y(2),z,...J(F,2,ve),...Z(22),...e(12,18),...X(12),...Y(18),L,...Z(12),...X(10),...Y(1),L,...Z(10),N,0,M,M,...ut(8,9,5,6,7,18,17),...X(9),...Y(1),L,...Z(9),N,0,M,M,...X(8),...Y(1),L,...Z(8),N,0,M,M,M];return yt([[10,O],[5,xe],[9,k]],t)}function gt(){let e=[...at(15),...Z(26),...X(3),...Y(20),R,...Z(13),...Y(0),...Z(8),A,64,j,64,...X(8),...X(0),I,P,1,...Y(0),...Z(9),A,64,j,64,...X(9),...X(1),I,P,1,...ot(0),...Z(16),...X(4),...X(9),...X(13),R,L,...Z(12),...Y(0),...Z(10),A,64,j,64,...X(10),...X(3),I,P,1,...X(8),...X(3),R,...X(10),L,...Q(15),...Y(6),z,...Y(ge),L,...Q(11),...q(U,4,0),...Z(20),...X(11),...q(U,4,16),...Z(21),...X(11),...q(U,4,32),...Z(22),...X(11),...q(U,4,48),...Z(23),...X(15),...Y(2),z,...Q(15),...J(F,2,ve),...Z(17),...X(15),...J(F,2,ye),...Z(18),...X(12),...q(Be,0,4),...Z(24),...X(12),...q(Be,0,12),...Z(25),...X(24),...X(26),...K(qe),...X(20),...K(G),...X(25),...X(26),...K(qe),...X(21),...K(G),...K(W),...X(24),...Y(4),...K(Xe),...X(22),...K(G),...X(25),...Y(4),...K(Xe),...X(23),...K(G),...K(W),...K(W),...Z(19),...X(16),...st(19),H,...lt(X(12),0),V,...X(17),V,...lt(X(12),2),...X(18),V,B,B,...Z(16),...X(12),...Y(20),L,...Z(12),...X(10),...Y(1),L,...Z(10),N,0,M,M,...ut(8,9,5,6,7,16,14),...X(9),...Y(1),L,...Z(9),N,0,M,M,...X(8),...Y(1),L,...Z(8),N,0,M,M,M];return yt([[8,O],[3,xe],[8,k]],e)}function _t(){let e=(e,t,n)=>[...e,...Y(4),Ne,Se,64,...X(15),...e,L,...J(Oe,0,4),...Y(63),Pe,...Z(t),...X(15),...e,L,...J(Oe,0,8),...Y(63),Pe,...Z(n),Ce,...X(15),...e,L,...J(Oe,0,8),...Y(15),Pe,...X(15),...e,L,...J(Oe,0,0),...Y(6),Ie,...Y(4),z,Fe,...Z(t),...X(15),...e,L,...J(Oe,0,8),...Y(4),Ie,...X(15),...e,L,...J(Oe,0,4),...Y(6),Ie,...Y(4),z,Fe,...Z(n),M],t=[...at(15),...Z(32),...X(3),...Y(144),R,...Z(17),...Y(0),...Z(8),A,64,j,64,...X(8),...X(0),I,P,1,...Y(0),...Z(9),A,64,j,64,...X(9),...X(1),I,P,1,...ot(0),...Z(23),...X(4),...X(9),...X(17),R,L,...Z(15),...Y(0),...Z(10),A,64,j,64,...X(10),...X(3),I,P,1,...lt(X(15),0),...Z(24),...lt(X(15),2),...Z(25),...Y(0),...Z(11),A,64,j,64,...X(11),...Y(4),I,P,1,...X(11),...Y(1),z,...Z(12),...e(X(12),19,20),...e([...X(12),...Y(1),L],21,22),...X(15),...X(11),...Y(5),z,L,...Q(16),...q(Be,0,16),...Z(28),...X(16),...q(Be,0,24),...Z(29),...X(16),...q(Be,0,32),...Z(30),...X(16),...q(Be,0,40),...Z(31),...X(8),...X(3),R,...X(10),L,...Y(3),z,...X(12),L,...Q(13),...Y(6),z,...Y(ge),L,...Z(14),...X(28),...X(32),...K(qe),...X(14),...q(U,4,0),...K(G),...X(29),...X(32),...K(qe),...X(14),...q(U,4,16),...K(G),...K(W),...X(30),...X(32),...K(qe),...X(14),...q(U,4,32),...K(G),...X(31),...X(32),...K(qe),...X(14),...q(U,4,48),...K(G),...K(W),...K(W),...Z(26),...X(28),...Y(4),...K(Xe),...X(14),...q(U,4,64),...K(G),...X(29),...Y(4),...K(Xe),...X(14),...q(U,4,80),...K(G),...K(W),...X(30),...Y(4),...K(Xe),...X(14),...q(U,4,96),...K(G),...X(31),...Y(4),...K(Xe),...X(14),...q(U,4,112),...K(G),...K(W),...K(W),...Z(27),...X(13),...Y(2),z,...Z(13),...X(23),...X(24),...X(19),H,V,...X(13),...J(F,2,ve),V,...st(26),H,V,...X(25),...X(20),H,V,...X(13),...J(F,2,ye),V,Le,B,...X(24),...X(21),H,V,...X(13),...J(F,2,790532),V,...st(27),H,V,...X(25),...X(22),H,V,...X(13),...J(F,2,806916),V,Le,B,...Z(23),...X(11),...Y(1),L,...Z(11),N,0,M,M,...X(15),...Y(144),L,...Z(15),...X(10),...Y(1),L,...Z(10),N,0,M,M,...ut(8,9,5,6,7,23,18),...X(9),...Y(1),L,...Z(9),N,0,M,M,...X(8),...Y(1),L,...Z(8),N,0,M,M,M];return yt([[15,O],[3,xe],[7,k]],t)}function vt(){let e=e=>[...X(13),...q(Be,0,e),...Z(27),...X(13),...q(Be,0,32+e),...Z(28),...X(14),...q(Be,0,e),...Z(29),...X(23),...X(27),...X(30),...K(qe),...X(29),...Y(4),...K(Ye),...X(31),...K(qe),...K(Ze),...X(32),...K(Qe),...X(33),...K($e),...X(17),...q(U,4,e*2),...K(G),...K(W),...Z(23),...X(24),...X(28),...X(30),...K(qe),...X(29),...Y(2),...K(Ye),...X(31),...K(qe),...K(Ze),...X(32),...K(Qe),...X(34),...K($e),...X(17),...q(U,4,64+e*2),...K(G),...K(W),...Z(24),...X(25),...X(27),...Y(4),...K(Xe),...X(29),...X(31),...K(qe),...K(Ze),...X(32),...K(Qe),...X(35),...K($e),...X(17),...q(U,4,128+e*2),...K(G),...K(W),...Z(25),...X(26),...X(28),...Y(4),...K(Xe),...X(29),...Y(2),...K(Xe),...X(31),...K(qe),...K(Ze),...X(32),...K(Qe),...X(36),...K($e),...X(17),...q(U,4,192+e*2),...K(G),...K(W),...Z(26)],t=[...at(15),...Z(30),...at(48),...Z(31),...at(32),...Z(32),...X(3),...Y(210),R,...Z(19),...Y(0),...Z(8),A,64,j,64,...X(8),...X(0),I,P,1,...Y(0),...Z(9),A,64,j,64,...X(9),...X(1),I,P,1,...ot(0),...Z(21),...X(4),...X(9),...X(19),R,L,...Z(18),...Y(0),...Z(10),A,64,j,64,...X(10),...X(3),I,P,1,...lt(X(18),208),...Z(22),...Y(0),...Z(11),A,64,j,64,...X(11),...Y(2),I,P,1,...Y(0),...K(Ue),...Q(23),...Q(24),...Q(25),...Z(26),...X(8),...X(3),R,...X(10),L,...Y(3),z,...X(11),...Y(2),z,L,...Z(16),...X(18),...X(11),...Y(6),z,L,...Z(13),...X(18),...Y(128),L,...X(11),...Y(5),z,L,...Z(14),...X(18),...Y(192),L,...X(11),...Y(3),z,L,...Z(15),...Y(0),...Z(12),A,64,j,64,...X(12),...Y(2),I,P,1,...X(15),...X(12),L,...J(De,0,0),...K(He),...Z(33),...X(15),...X(12),L,...J(De,0,2),...K(He),...Z(34),...X(15),...X(12),L,...J(De,0,4),...K(He),...Z(35),...X(15),...X(12),L,...J(De,0,6),...K(He),...Z(36),...X(16),...Y(6),z,...X(12),...Y(5),z,L,...Y(ge),L,...Z(17),...e(0),...e(8),...X(13),...Y(16),L,...Z(13),...X(14),...Y(16),L,...Z(14),...X(12),...Y(1),L,...Z(12),N,0,M,M,...X(16),...Y(2),z,...Z(16),...X(21),...X(22),...st(23),H,...X(16),...J(F,2,ve),V,...st(24),H,...X(16),...J(F,2,790532),V,B,...st(25),H,...X(16),...J(F,2,790536),V,...st(26),H,...X(16),...J(F,2,790540),V,B,B,V,B,...Z(21),...X(11),...Y(1),L,...Z(11),N,0,M,M,...X(18),...Y(210),L,...Z(18),...X(10),...Y(1),L,...Z(10),N,0,M,M,...ut(8,9,5,6,7,21,20),...X(9),...Y(1),L,...Z(9),N,0,M,M,...X(8),...Y(1),L,...Z(8),N,0,M,M,M];return yt([[13,O],[2,xe],[14,k]],t)}function yt(e,t){let n=[...nt(e.length)];for(let[t,r]of e)n.push(...nt(t),r);let r=[...n,...t];return[...nt(r.length),...r]}function bt(e,t){return[e,...nt(t.length),...t]}function xt(e){let t=Array.from(new TextEncoder().encode(e));return[...nt(t.length),...t]}var St=null;function Ct(){if(St)return St;let e=bt(1,[3,96,7,O,O,O,O,O,O,O,0,96,9,O,O,O,O,O,O,O,O,O,0,96,8,O,O,O,O,O,O,O,O,0]),t=bt(2,[1,...xt(`env`),...xt(`memory`),2,0,1]),n=bt(3,[8,0,1,1,1,2,2,2,2]),r=[`gemv_f32`,`gemv_q1_0`,`gemv_pq2_0`,`gemv_ptq1_0`,`gemv_q4_0`,`gemv_q4_1`,`gemv_q4_k`,`gemv_q6_k`],i=[r.length];for(let e=0;e<r.length;e++)i.push(...xt(r[e]),0,e);let a=bt(7,i),o=[dt(),ft(),pt(),mt(),ht(),gt(),_t(),vt()],s=[o.length];for(let e of o)s.push(...e);let c=bt(10,s);return St=new Uint8Array([0,97,115,109,1,0,0,0,...e,...t,...n,...a,...c]),St}function wt(e){let t=5242880,n=e.arch,r=e.maxSeqLen,i=e.fp16Table,a=e.cos,o=e.sin,s=e.swaCos,c=e.swaSin,l=new Map(e.hadamardSigns),u=0,d=0;for(let t of e.tensors){let e=0;if(t.type===0||t.type===1)e=t.N*t.K*4+15&-16;else if(t.type===41||t.type===142||t.type===143){let n=t.type===41?16:t.type===142?32:26;e=(t.N*t.nb*n+15&-16)+(t.N*t.nb*2+15&-16)}else e=t.byteLength+15&-16;u+=e,e>d&&(d=e)}let f=!0,p;try{let e=Math.ceil((t+u+65536)/65536);p=new WebAssembly.Memory({initial:e})}catch{f=!1;let e=Math.ceil((t+d+65536)/65536);p=new WebAssembly.Memory({initial:e})}let m=new WebAssembly.Module(e.wasmBytes),h=new WebAssembly.Instance(m,{env:{memory:p}}).exports,g=p.buffer;new Float32Array(g,0,65536).set(i);let _=new Int8Array(g,262144,2048);for(let e=0;e<256;e++)for(let t=0;t<8;t++)_[e*8+t]=e>>t&1?1:-1;new Int16Array(g,264192,8).set([1,1,3,3,9,9,27,27]);let v=new Float32Array(g,266240,65536),y=new Int16Array(g,528384,65536),b=new Int16Array(g,659456,65536),x=new Float32Array(g,790528,4096),S=new Float32Array(g,806912,4096),C=new Float32Array(g,1048576,1048576),w=new Map,ee=t;for(let n of e.tensors){let e=0,r=0,i=0,a=n.type;if(n.type===0||n.type===1)a=0,e=n.K*4,r=n.N*e+15&-16;else if(n.type===41||n.type===142||n.type===143){let t=n.type===41?16:n.type===142?32:26;e=n.nb*t,r=n.N*e+15&-16,i=n.N*n.nb*2+15&-16}else e=n.byteLength/n.N,r=n.byteLength+15&-16;let o=t,s=t+r,c,l,u;f?(o=ee,ee+=r,s=ee,ee+=i,c=new Uint8Array(g,o,n.N*e),l=new Uint8Array(g,s,i>0?n.N*n.nb*2:0),a===0&&(u=new Float32Array(g,o,n.N*n.K))):(c=new Uint8Array(n.N*e),l=new Uint8Array(i>0?n.N*n.nb*2:0),a===0&&(u=new Float32Array(c.buffer,c.byteOffset,n.N*n.K)));let d=n.type===41?18:n.type===142?34:n.type===143?28:0;w.set(n.name,{type:a,N:n.N,K:n.K,nb:n.nb,rowBytes:e,hadamardFolded:n.hadamardFolded,quantsPtr:o,scalesPtr:s,quantsView:c,scalesView:l,f32View:u,rawF16:n.type===1?new Uint8Array(n.byteLength):void 0,writeCursor:0,leftover:new Uint8Array(d),leftoverLen:0,blockCursor:0})}function te(e,t){let n=w.get(e);if(!n)throw Error(`hachiue: unknown tensor ${e}`);if(n.rawF16){n.rawF16.set(t,n.writeCursor),n.writeCursor+=t.byteLength;return}if(n.type===41||n.type===142||n.type===143){let e=n.type===41?18:n.type===142?34:28,r=e-2,i=n.quantsView,a=n.scalesView,o=(t,o)=>{let s=n.blockCursor++,c=s*r,l=s*2;n.type===143?(i.set(t.subarray(o,o+26),c),a[l]=t[o+26],a[l+1]=t[o+27]):(a[l]=t[o],a[l+1]=t[o+1],i.set(t.subarray(o+2,o+e),c))},s=0;if(n.leftoverLen>0){let r=Math.min(e-n.leftoverLen,t.byteLength);n.leftover.set(t.subarray(0,r),n.leftoverLen),n.leftoverLen+=r,s+=r,n.leftoverLen===e&&(o(n.leftover,0),n.leftoverLen=0)}for(;s+e<=t.byteLength;)o(t,s),s+=e;s<t.byteLength&&(n.leftover.set(t.subarray(s),0),n.leftoverLen=t.byteLength-s);return}n.quantsView.set(t,n.writeCursor),n.writeCursor+=t.byteLength}function ne(e){let t=w.get(e);if(t){if(t.rawF16){let e=new DataView(t.rawF16.buffer,t.rawF16.byteOffset,t.rawF16.byteLength),n=t.N*t.K,r=t.f32View;for(let t=0;t<n;t++)r[t]=i[e.getUint16(t*2,!0)];t.rawF16=void 0}if(t.leftoverLen!==0)throw Error(`hachiue: incomplete quantized block at end of tensor ${e} (${t.leftoverLen} leftover bytes)`)}}function re(){if(n.tieWordEmbeddings){let e=w.get(`token_embd.weight`);if(!e)throw Error(`hachiue: missing token_embd.weight`);w.set(`output.weight`,{...e,hadamardFolded:!!(n.hadamard?.foldedWeights.has(`output.weight`)||n.hadamard?.tiedOutput)})}}let T=n.hidden,E=n.intermediate,ie=n.heads,ae=n.kvHeads,D=n.headDim,oe=ie*D,se=ae*D,ce=n.hybrid,le=ce?ce.linearValueHeads:1,ue=ce?ce.linearHeadDim:1,de=ce?le*ue:T,fe=ce?(ce.linearKeyHeads*2+le)*ue:Math.max(T,oe+2*se),pe=Math.max(T,E,oe,de),me={curH:new Float32Array(8*T),nextH:new Float32Array(8*T),h2:new Float32Array(8*T),n1:new Float32Array(8*T),n2:new Float32Array(8*T),rotBuf:new Float32Array(8*pe),permBuf:new Float32Array(8*de),qkvMixed:new Float32Array(8*fe),qkvConv:new Float32Array(8*fe),aProj:new Float32Array(8*le),bProj:new Float32Array(8*le),gbeta:new Float32Array(16*le),core:new Float32Array(8*de),zGate:new Float32Array(8*de),normed:new Float32Array(8*de),qgBuf:new Float32Array(8*oe*(n.archName===`qwen35`?2:1)),qBuf:new Float32Array(8*oe),gateBuf:new Float32Array(8*oe),kBuf:new Float32Array(8*se),vBuf:new Float32Array(8*se),qNormed:new Float32Array(8*oe),kNormed:new Float32Array(8*se),attOut:new Float32Array(8*oe),mlpGate:new Float32Array(8*E*(n.archName===`plamo3`?2:1)),mlpUp:new Float32Array(8*E),swigluOut:new Float32Array(8*E),lastHidden:new Float32Array(T),finalNorm:new Float32Array(T),logits:new Float32Array(n.vocab)},he=new Map,ge=new Map,_e=new Map,ve=new Map,ye=new Map,be=new Map,O=r*se,xe=r*(se>>5);for(let e=0;e<n.layers;e++)if(!(n.hybrid&&n.hybrid.layerTypes[e]===`linear`))he.set(e,new Int8Array(O)),ge.set(e,new Float32Array(xe)),_e.set(e,new Int8Array(O)),ve.set(e,new Float32Array(xe));else if(n.hybrid){let t=(n.hybrid.linearKeyHeads*2+n.hybrid.linearValueHeads)*n.hybrid.linearHeadDim,r=(n.hybrid.convKernel-1)*t,i=n.hybrid.linearValueHeads*n.hybrid.linearHeadDim*n.hybrid.linearHeadDim;ye.set(e,new Float32Array(r)),be.set(e,new Float32Array(i))}let k=0;function A(){k=0;for(let e of ye.values())e.fill(0);for(let e of be.values())e.fill(0)}function j(e,t,r,i,a){if(!n.hadamard)return;let o=l.get(i),s=.04419417382415922;for(let n=0;n<r;n++){let r=n*i;for(let n=0;n<i;n+=512){let i=r+n;if(a===0&&o)for(let r=0;r<512;r++)t[i+r]=e[i+r]*o[n+r];else for(let n=0;n<512;n++)t[i+n]=e[i+n];for(let e=1;e<512;e<<=1){let n=e<<1;for(let r=0;r<512;r+=n)for(let n=i+r;n<i+r+e;n++){let r=t[n],i=t[n+e];t[n]=r+i,t[n+e]=r-i}}if(a===1&&o)for(let e=0;e<512;e++)t[i+e]=t[i+e]*s*o[n+e];else for(let e=0;e<512;e++)t[i+e]*=s}}}function Se(e,t,r,i,a){let o=w.get(t);if(!o?.f32View)throw Error(`hachiue: missing norm tensor ${t}`);let s=o.f32View,c=n.rmsEps;for(let t=0;t<r;t++){let n=t*i,r=0;for(let t=0;t<i;t++){let i=e[n+t];r+=i*i}let o=1/Math.sqrt(r/i+c);for(let t=0;t<i;t++)a[n+t]=e[n+t]*o*s[t]}}function Ce(e,t,n,r){let i=t*(n>>7);for(let t=0;t<i;t++){let n=t<<7,i=0;for(let t=0;t<128;t++){let r=Math.abs(e[n+t]);r>i&&(i=r)}let a=i/16384,o=i>0?16384/i:0;x[t]=a;for(let t=0;t<128;t++)y[n+t]=Math.round(e[n+t]*o);if(r)for(let e=0;e<4;e++){let t=n+(e<<5);for(let e=0;e<8;e++)b[t+e]=y[t+e*4+0],b[t+8+e]=y[t+e*4+1],b[t+16+e]=y[t+e*4+2],b[t+24+e]=y[t+e*4+3]}}}function M(e,t,n){let r=t*(n>>5);for(let t=0;t<r;t++){let n=t<<5,r=0,i=0;for(let t=0;t<32;t++){let a=e[n+t];i+=a;let o=Math.abs(a);o>r&&(r=o)}let a=r/16384,o=r>0?16384/r:0;x[t]=a,S[t]=i;for(let t=0;t<32;t++)y[n+t]=Math.round(e[n+t]*o)}}let N=null,P=0,we=!1;function Te(e,t,r,i,a,o){let s=w.get(e);if(!s)throw Error(`hachiue: missing weight ${e}`);let c=t;if(s.hadamardFolded&&n.hadamard){let i=o.get(t);if(!i){let a=t;if(n.hadamard.gdnVGrouped&&e.includes(`.ssm_out.`)&&n.hybrid&&n.hybrid.linearValueHeads>n.hybrid.linearKeyHeads){let e=n.hybrid.linearHeadDim,i=n.hybrid.linearKeyHeads,o=n.hybrid.linearValueHeads/i,s=e*i*o,c=me.permBuf;for(let n=0;n<r;n++){let r=n*s;for(let n=0;n<i;n++)for(let a=0;a<o;a++){let s=r+(n*o+a)*e,l=r+(a*i+n)*e;for(let n=0;n<e;n++)c[s+n]=t[l+n]}}a=c}i=me.rotBuf,j(a,i,r,s.K,0),o.set(t,i)}c=i}let l=r*s.N;a&&C.set(a.subarray(0,l),0),f||(new Uint8Array(p.buffer,s.quantsPtr,s.quantsView.byteLength).set(s.quantsView),s.scalesView.byteLength>0&&new Uint8Array(p.buffer,s.scalesPtr,s.scalesView.byteLength).set(s.scalesView));let u=+!!a;if(s.type===0)v.set(c.subarray(0,r*s.K),0),h.gemv_f32(r,s.N,s.K,s.quantsPtr,u,0,s.N);else if(s.type===41||s.type===142||s.type===143){let e=s.type===142;(N!==c||P!==128||e&&!we)&&(Ce(c,r,s.K,e),N=c,P=128,we=e),s.type===41?h.gemv_q1_0(r,s.N,s.K,s.nb,s.quantsPtr,s.scalesPtr,u,0,s.N):s.type===142?h.gemv_pq2_0(r,s.N,s.K,s.nb,s.quantsPtr,s.scalesPtr,u,0,s.N):h.gemv_ptq1_0(r,s.N,s.K,s.nb,s.quantsPtr,s.scalesPtr,u,0,s.N)}else if((N!==c||P!==32)&&(M(c,r,s.K),N=c,P=32,we=!1),s.type===2)h.gemv_q4_0(r,s.N,s.K,s.nb,s.quantsPtr,u,0,s.N);else if(s.type===3)h.gemv_q4_1(r,s.N,s.K,s.nb,s.quantsPtr,u,0,s.N);else if(s.type===12)h.gemv_q4_k(r,s.N,s.K,s.nb,s.quantsPtr,u,0,s.N);else if(s.type===14)h.gemv_q6_k(r,s.N,s.K,s.nb,s.quantsPtr,u,0,s.N);else throw Error(`hachiue: unsupported Wasm GEMV tensor type ${s.type}`);i.set(C.subarray(0,l),0)}function Ee(e,t){let n=w.get(`token_embd.weight`),r=e.length,a=n.quantsView,o=n.scalesView,s=o.byteLength>0?new DataView(o.buffer,o.byteOffset,o.byteLength):null,c=new DataView(a.buffer,a.byteOffset,a.byteLength),l=[1,3,9,27,81];for(let o=0;o<r;o++){let r=e[o],u=o*T;if(n.type===0&&n.f32View)t.set(n.f32View.subarray(r*T,(r+1)*T),u);else if(n.type===41){let e=T>>7;for(let n=0;n<e;n++){let o=r*e+n,c=i[s.getUint16(o*2,!0)],l=o*16,d=u+(n<<7);for(let e=0;e<128;e++){let n=a[l+(e>>3)]>>(e&7)&1;t[d+e]=n?c:-c}}}else if(n.type===142){let e=T>>7;for(let n=0;n<e;n++){let o=r*e+n,c=i[s.getUint16(o*2,!0)],l=o*32,d=u+(n<<7);for(let e=0;e<128;e++){let n=a[l+(e>>2)]>>(e&3)*2&3;t[d+e]=(n-1)*c}}}else if(n.type===143){let e=T>>7;for(let n=0;n<e;n++){let o=r*e+n,c=i[s.getUint16(o*2,!0)],d=o*26,f=u+(n<<7);for(let e=0;e<5;e++){let n=l[e];for(let e=0;e<16;e++){let r=a[d+e]*n&255;t[f++]=((r*3>>8)-1)*c}}for(let e=0;e<5;e++){let n=l[e];for(let e=0;e<8;e++){let r=a[d+16+e]*n&255;t[f++]=((r*3>>8)-1)*c}}for(let e=0;e<4;e++){let n=l[e];for(let e=0;e<2;e++){let r=a[d+24+e]*n&255;t[f++]=((r*3>>8)-1)*c}}}}else if(n.type===2){let e=T>>5;for(let n=0;n<e;n++){let o=(r*e+n)*18,s=i[c.getUint16(o,!0)],l=u+(n<<5);for(let e=0;e<16;e++){let n=a[o+2+e];t[l+e]=((n&15)-8)*s,t[l+16+e]=((n>>4)-8)*s}}}else if(n.type===3){let e=T>>5;for(let n=0;n<e;n++){let o=(r*e+n)*20,s=i[c.getUint16(o,!0)],l=i[c.getUint16(o+2,!0)],d=u+(n<<5);for(let e=0;e<16;e++){let n=a[o+4+e];t[d+e]=(n&15)*s+l,t[d+16+e]=(n>>4)*s+l}}}else if(n.type===12){let e=T>>8,n=new Uint8Array(8),o=new Uint8Array(8);for(let s=0;s<e;s++){let l=(r*e+s)*144,d=i[c.getUint16(l,!0)],f=i[c.getUint16(l+2,!0)];for(let e=0;e<4;e++)n[e]=a[l+4+e]&63,o[e]=a[l+8+e]&63;for(let e=4;e<8;e++)n[e]=a[l+8+e]&15|a[l+e]>>6<<4,o[e]=a[l+8+e]>>4|a[l+4+e]>>6<<4;let p=l+16,m=u+(s<<8);for(let e=0;e<4;e++){let r=d*n[2*e],i=f*o[2*e],s=d*n[2*e+1],c=f*o[2*e+1];for(let e=0;e<32;e++){let n=a[p+e];t[m+e]=r*(n&15)-i,t[m+32+e]=s*(n>>4)-c}m+=64,p+=32}}}else if(n.type===14){let e=T>>8;for(let n=0;n<e;n++){let o=(r*e+n)*210,s=i[c.getUint16(o+208,!0)];for(let e=0;e<2;e++){let r=o+e*64,i=o+128+e*32,l=o+192+e*8,d=u+(n<<8)+e*128;for(let e=0;e<32;e++){let n=e>>4,o=a[r+e],u=a[r+e+32],f=a[i+e],p=(o&15|(f>>0&3)<<4)-32,m=(u&15|(f>>2&3)<<4)-32,h=(o>>4|(f>>4&3)<<4)-32,g=(u>>4|(f>>6&3)<<4)-32;t[d+e+0]=s*c.getInt8(l+n+0)*p,t[d+e+32]=s*c.getInt8(l+n+2)*m,t[d+e+64]=s*c.getInt8(l+n+4)*h,t[d+e+96]=s*c.getInt8(l+n+6)*g}}}}}}function F(e,t,n,r,i,a,o,s){let c=i>>1;for(let i=0;i<t;i++){let t=(a+i)*c;for(let a=0;a<n;a++){let l=(i*n+a)*r;for(let n=0;n<c;n++){let r=o[t+n],i=s[t+n],a=e[l+n],u=e[l+n+c];e[l+n]=a*r-u*i,e[l+n+c]=u*r+a*i}}}}function De(e,t,n,r,i,a,o){let s=i*(a>>5),c=r*s;for(let r=0;r<c;r++){let i=Math.floor(r/s),a=r%s,c=(i*s+a)*32,l=(o+i)*s+a,u=l*32,d=0;for(let t=0;t<32;t++){let n=Math.abs(e[c+t]);n>d&&(d=n)}let f=d/127,p=d>0?127/d:0;n[l]=f;for(let n=0;n<32;n++){let r=Math.round(e[c+n]*p);t[u+n]=r<-127?-127:r>127?127:r}}}function Oe(e,t,n,r,i,a,o,s,c,l,u,d){let f=s/c,p=l>>5,m=1/Math.sqrt(l),h=new Float32Array(l);for(let g=0;g<o;g++){let o=u+g,_=d>0&&o+1>d?o+1-d:0;for(let u=0;u<s;u++){let d=Math.floor(u/f),v=(g*s+u)*l;h.fill(0);let y=-1e30,b=0;for(let a=_;a<=o;a++){let o=a*c+d,s=o*p,u=o*l,f=0;for(let r=0;r<p;r++){let i=0,a=v+(r<<5),o=u+(r<<5);for(let n=0;n<32;n++)i+=e[a+n]*t[o+n];f+=i*n[s+r]}let g=f*m,_=g>y?g:y,x=Math.exp(y-_),S=Math.exp(g-_);b=b*x+S;for(let e=0;e<p;e++){let t=S*i[s+e],n=u+(e<<5),a=e<<5;for(let e=0;e<32;e++)h[a+e]=h[a+e]*x+t*r[n+e]}y=_}let x=1/b;for(let e=0;e<l;e++)a[v+e]=h[e]*x}}}function ke(e,t=!0,i=!1,l){l!==void 0&&(k=l);let u=e.length;if(u===0)throw Error(`hachiue: empty tokenIds`);if(k+u>r)throw Error(`hachiue: context length ${k+u} exceeds maxSeqLen ${r}`);let d=n.rope.rotaryDim,f=me,p=new Map,m=f.curH,h=f.nextH;Ee(e,m),n.hadamard?.inverseWeights.has(`token_embd.weight`)&&(j(m,h,u,T,1),[m,h]=[h,m]);for(let e=0;e<n.layers;e++){if(Se(m,`blk.${e}.attn_norm.weight`,u,T,f.n1),p.clear(),N=null,n.archName===`plamo3`){Te(`blk.${e}.attn_qkv.weight`,f.n1,u,f.qkvMixed,null,p);let t=oe+2*se;for(let e=0;e<u;e++){let n=e*t;f.qBuf.set(f.qkvMixed.subarray(n,n+oe),e*oe),f.kBuf.set(f.qkvMixed.subarray(n+oe,n+oe+se),e*se),f.vBuf.set(f.qkvMixed.subarray(n+oe+se,n+t),e*se)}Se(f.qBuf,`blk.${e}.attn_q_norm.weight`,u*ie,D,f.qNormed),Se(f.kBuf,`blk.${e}.attn_k_norm.weight`,u*ae,D,f.kNormed);let r=!!(n.swa&&n.swa.layerTypes[e]===`swa`),i=r&&s?s:a,l=r&&c?c:o,g=r&&n.swa?n.swa.windowSize:0;F(f.qNormed,u,ie,D,d,k,i,l),F(f.kNormed,u,ae,D,d,k,i,l);let _=he.get(e),v=ge.get(e),y=_e.get(e),b=ve.get(e);De(f.kNormed,_,v,u,ae,D,k),De(f.vBuf,y,b,u,ae,D,k),Oe(f.qNormed,_,v,y,b,f.attOut,u,ie,ae,D,k,g),p.clear(),N=null,Te(`blk.${e}.attn_output.weight`,f.attOut,u,f.n1,null,p),Se(f.n1,`blk.${e}.post_attention_norm`,u,T,f.n2);for(let e=0;e<u*T;e++)f.h2[e]=m[e]+f.n2[e];Se(f.h2,`blk.${e}.ffn_norm.weight`,u,T,f.n1),p.clear(),N=null,Te(`blk.${e}.ffn_up.weight`,f.n1,u,f.mlpGate,null,p);for(let e=0;e<u;e++){let t=e*E*2,n=e*E;for(let e=0;e<E;e++){let r=f.mlpGate[t+e],i=f.mlpGate[t+E+e];f.swigluOut[n+e]=r/(1+Math.exp(-r))*i}}p.clear(),N=null,Te(`blk.${e}.ffn_down.weight`,f.swigluOut,u,f.n1,null,p),Se(f.n1,`blk.${e}.post_ffw_norm`,u,T,f.n2);for(let e=0;e<u*T;e++)h[e]=f.h2[e]+f.n2[e];[m,h]=[h,m];continue}if(n.hybrid&&n.hybrid.layerTypes[e]===`linear`&&n.hybrid){let t=n.hybrid.linearKeyHeads,r=n.hybrid.linearValueHeads,i=n.hybrid.linearHeadDim,a=t*i,o=r*i,s=a*2+o,c=n.hybrid.convKernel,l=k>0;Te(`blk.${e}.attn_qkv.weight`,f.n1,u,f.qkvMixed,null,p),Te(`blk.${e}.attn_gate.weight`,f.n1,u,f.zGate,null,p);let d=w.get(`blk.${e}.ssm_conv1d.weight`).f32View,h=ye.get(e),g=(e,t)=>e+1<c?l?h[e*s+t]:0:f.qkvMixed[(e-(c-1))*s+t];for(let e=0;e<u;e++){let t=e*s;for(let n=0;n<s;n++){let r=0,i=n*c;for(let t=0;t<c;t++)r+=d[i+t]*g(e+t,n);f.qkvConv[t+n]=r/(1+Math.exp(-r))}}let _=new Float32Array((c-1)*s);for(let e=0;e<c-1;e++)for(let t=0;t<s;t++)_[e*s+t]=g(u+e,t);h.set(_),Te(`blk.${e}.ssm_alpha.weight`,f.n1,u,f.aProj,null,p),Te(`blk.${e}.ssm_beta.weight`,f.n1,u,f.bProj,null,p);let v=w.get(`blk.${e}.ssm_a`).f32View,y=w.get(`blk.${e}.ssm_dt.bias`).f32View,b=u*r;for(let e=0;e<b;e++){let t=e%r,n=f.aProj[e]+y[t],i=(n>0?n:0)+Math.log(1+Math.exp(-Math.abs(n)));f.gbeta[e]=v[t]*i,f.gbeta[b+e]=1/(1+Math.exp(-f.bProj[e]))}let x=be.get(e);l||x.fill(0);let S=1/Math.sqrt(i),C=new Float32Array(i),ee=new Float32Array(i);for(let e=0;e<r;e++){let n=e%t,o=e*i*i;for(let t=0;t<u;t++){let c=t*s,l=c+n*i,u=c+a+n*i,d=c+a*2+e*i,p=t*r+e,m=0,h=0;for(let e=0;e<i;e++){let t=f.qkvConv[l+e],n=f.qkvConv[u+e];h+=t*t,m+=n*n}let g=1/Math.sqrt(m+1e-6),_=1/Math.sqrt(h+1e-6)*S;for(let e=0;e<i;e++)ee[e]=f.qkvConv[l+e]*_,C[e]=f.qkvConv[u+e]*g;let v=Math.exp(f.gbeta[p]),y=f.gbeta[b+p],w=(t*r+e)*i;for(let e=0;e<i;e++){let t=0;for(let n=0;n<i;n++){let r=o+n*i+e,a=x[r]*v;x[r]=a,t+=a*C[n]}let n=(f.qkvConv[d+e]-t)*y,r=0;for(let t=0;t<i;t++){let a=o+t*i+e,s=x[a]+C[t]*n;x[a]=s,r+=s*ee[t]}f.core[w+e]=r}}}let te=w.get(`blk.${e}.ssm_norm.weight`).f32View;for(let e=0;e<u*r;e++){let t=e*i,r=0;for(let e=0;e<i;e++){let n=f.core[t+e];r+=n*n}let a=1/Math.sqrt(r/i+n.rmsEps);for(let e=0;e<i;e++){let n=f.zGate[t+e];f.normed[t+e]=te[e]*(f.core[t+e]*a)*(n/(1+Math.exp(-n)))}}p.clear(),N=null,Te(`blk.${e}.ssm_out.weight`,f.normed,u,f.h2,m,p)}else{let t=n.archName===`qwen35`;if(t){Te(`blk.${e}.attn_q.weight`,f.n1,u,f.qgBuf,null,p);let t=u*ie*D;for(let e=0;e<t;e++){let t=e%D,n=Math.floor(e/D)*(D*2);f.qBuf[e]=f.qgBuf[n+t],f.gateBuf[e]=f.qgBuf[n+D+t]}}else Te(`blk.${e}.attn_q.weight`,f.n1,u,f.qBuf,null,p);Te(`blk.${e}.attn_k.weight`,f.n1,u,f.kBuf,null,p),Te(`blk.${e}.attn_v.weight`,f.n1,u,f.vBuf,null,p),Se(f.qBuf,`blk.${e}.attn_q_norm.weight`,u*ie,D,f.qNormed),Se(f.kBuf,`blk.${e}.attn_k_norm.weight`,u*ae,D,f.kNormed),F(f.qNormed,u,ie,D,d,k,a,o),F(f.kNormed,u,ae,D,d,k,a,o);let r=he.get(e),i=ge.get(e),s=_e.get(e),c=ve.get(e);if(De(f.kNormed,r,i,u,ae,D,k),De(f.vBuf,s,c,u,ae,D,k),Oe(f.qNormed,r,i,s,c,f.attOut,u,ie,ae,D,k,0),t){let e=u*ie*D;for(let t=0;t<e;t++)f.attOut[t]*=1/(1+Math.exp(-f.gateBuf[t]))}p.clear(),N=null,Te(`blk.${e}.attn_output.weight`,f.attOut,u,f.h2,m,p)}let t=n.archName===`qwen35`?`blk.${e}.post_attention_norm.weight`:`blk.${e}.ffn_norm.weight`;Se(f.h2,t,u,T,f.n2),p.clear(),N=null,Te(`blk.${e}.ffn_gate.weight`,f.n2,u,f.mlpGate,null,p),Te(`blk.${e}.ffn_up.weight`,f.n2,u,f.mlpUp,null,p);let r=u*E;for(let e=0;e<r;e++){let t=f.mlpGate[e];f.swigluOut[e]=t/(1+Math.exp(-t))*f.mlpUp[e]}p.clear(),N=null,Te(`blk.${e}.ffn_down.weight`,f.swigluOut,u,h,f.h2,p),[m,h]=[h,m]}if(k+=u,!t)return{};if(u>1?(f.lastHidden.set(m.subarray((u-1)*T,u*T)),Se(f.lastHidden,`output_norm.weight`,1,T,f.finalNorm)):Se(m,`output_norm.weight`,1,T,f.finalNorm),p.clear(),N=null,Te(`output.weight`,f.finalNorm,1,f.logits,null,p),i){let e=-1e30,t=0,r=n.vocab;for(let n=0;n<r;n++){let r=f.logits[n];r>e&&(e=r,t=n)}return{greedyId:t}}return{logits:new Float32Array(f.logits)}}function Ae(e){let t=w.get(e);if(!t)throw Error(`hachiue: tensor "${e}" not found`);return{type:t.type,rows:t.N,cols:t.K,rowBytes:t.rowBytes}}function je(e,t){let n=w.get(e);if(!n)throw Error(`hachiue: tensor "${e}" not found`);let r=t.length,i=new Uint8Array(r*n.rowBytes);for(let a=0;a<r;a++){let r=t[a];if(r<0||r>=n.N)throw Error(`hachiue: row index ${r} out of bounds for "${e}" (rows=${n.N})`);i.set(n.quantsView.subarray(r*n.rowBytes,(r+1)*n.rowBytes),a*n.rowBytes)}return i}function Me(e,t,n){let r=w.get(e);if(!r)throw Error(`hachiue: tensor "${e}" not found`);let i=t.length;if(i===0)return;let a=n.byteLength===r.rowBytes&&i>1;if(!a&&n.byteLength!==i*r.rowBytes)throw Error(`hachiue: writeTensorRows("${e}") expected ${i*r.rowBytes} (or ${r.rowBytes}) bytes, got ${n.byteLength}`);for(let o=0;o<i;o++){let i=t[o];if(i<0||i>=r.N)throw Error(`hachiue: row index ${i} out of bounds for "${e}" (rows=${r.N})`);let s=a?0:o*r.rowBytes;r.quantsView.set(n.subarray(s,s+r.rowBytes),i*r.rowBytes)}}return{pushTensorBytes:te,finishTensor:ne,finalizeWeights:re,forwardSegment:ke,resetCache:A,getTensorRowSpec:Ae,readTensorRows:je,writeTensorRows:Me}}function Tt(e=wt){let t=null,n=self;n.onmessage=r=>{let i=r.data;try{switch(i.type){case`init`:t=e(i.payload),n.postMessage({id:i.id,ok:!0});break;case`pushBatch`:for(let e of i.items)t.pushTensorBytes(e.name,e.bytes),e.finished&&t.finishTensor(e.name);n.postMessage({id:i.id,ok:!0});break;case`finalize`:t.finalizeWeights(),n.postMessage({id:i.id,ok:!0});break;case`forward`:{let e=t.forwardSegment(i.tokenIds,i.computeLogits,i.greedyOnly,i.posBase),r=e.logits?[e.logits.buffer]:[];n.postMessage({id:i.id,ok:!0,res:e},r);break}case`resetCache`:t.resetCache(),n.postMessage({id:i.id,ok:!0});break;case`readRows`:{let e=t.readTensorRows(i.name,i.rowIndices);n.postMessage({id:i.id,ok:!0,out:e},[e.buffer]);break}case`writeRows`:t.writeTensorRows(i.name,i.rowIndices,i.data),n.postMessage({id:i.id,ok:!0})}}catch(e){n.postMessage({id:i.id,ok:!1,error:e.message||String(e)})}}}var Et=null;function Dt(){if(Et)return Et;Et=new Float32Array(65536);for(let e=0;e<65536;e++)Et[e]=C(e);return Et}async function Ot(e,t,n,r,i,a){let o=e.arch,s=t.maxSeqLen??4096;t.onProgress?.({phase:`pipelines`,message:`Compiling Wasm SIMD kernels...`});let c=Ct(),l=Dt(),u=[];if(o.hadamard)for(let[e,t]of o.hadamard.signsByWidth.entries()){let n=new Float32Array(e);for(let r=0;r<e;r++)n[r]=t[r];u.push([e,n])}let f=Object.values(e.tensors).sort((e,t)=>e.absOffset-t.absOffset),m=[],h=new Map;for(let e of f){let t=e.dims[0],n=e.dims.length>1?e.dims[1]:1,[r,i]=x(e.type),a=t/r,s=!!o.hadamard?.foldedWeights.has(e.name);m.push({name:e.name,type:e.type,N:n,K:t,nb:a,hadamardFolded:s,byteLength:e.byteLength});let c=0,l=e.type===p.F16?p.F32:e.type;c=l===p.F32?t*4:e.type===p.Q1_0||e.type===p.PQ2_0||e.type===p.PTQ1_0?a*(e.type===p.Q1_0?16:e.type===p.PQ2_0?32:26):a*i,h.set(e.name,{type:l,rows:n,cols:t,rowBytes:c})}if(o.tieWordEmbeddings){let e=h.get(`token_embd.weight`);e&&h.set(`output.weight`,{...e})}let g={arch:o,maxSeqLen:s,wasmBytes:c,fp16Table:l,cos:n,sin:r,swaCos:i,swaSin:a,hadamardSigns:u,tensors:m},_=(t.useWorker??!0)&&typeof Worker<`u`&&typeof Blob<`u`&&typeof URL<`u`&&typeof URL.createObjectURL==`function`,v=null,y=null,b=1,S=new Map,C=(e,t=[])=>{let n=b++;return new Promise((r,i)=>{S.set(n,{resolve:r,reject:i}),v.postMessage({...e,id:n},t)})};if(_)try{let e=`(${Tt.toString()})(${wt.toString()});`,t=new Blob([e],{type:`text/javascript`});y=URL.createObjectURL(t),v=new Worker(y),v.onmessage=e=>{let{id:t,ok:n,res:r,out:i,error:a}=e.data,o=S.get(t);o&&(S.delete(t),n?o.resolve(i??r??!0):o.reject(Error(a)))},v.onerror=e=>{for(let t of S.values())t.reject(Error(e.message||`hachiue: Wasm Worker error`));S.clear()},await C({type:`init`,payload:g})}catch{v&&v.terminate(),y&&URL.revokeObjectURL(y),v=null,y=null}let w=v?null:wt(g),ee=!!v;t.onProgress?.({phase:`pipelines`,message:ee?`Initializing Wasm SIMD Web Worker...`:`Initializing Wasm SIMD kernels...`,backend:`wasm`,isWorker:ee});let te=0,ne=f.length>0?f[0].absOffset:e.dataStartOffset;await d(t.url,ne,e.totalFileSize,async(e,t)=>{let n=t+e.byteLength,r=[],i=[];for(;te<f.length;){let a=f[te],o=a.absOffset,s=a.absOffset+a.byteLength;if(s<=t){te++;continue}if(o>=n)break;let c=Math.max(0,o-t),l=Math.min(e.byteLength,s-t),u=t+l===s;if(l>c)if(v){let t=e.slice(c,l);r.push({name:a.name,bytes:t,finished:u}),i.push(t.buffer)}else w.pushTensorBytes(a.name,e.subarray(c,l)),u&&w.finishTensor(a.name);else u&&(v?r.push({name:a.name,bytes:new Uint8Array,finished:!0}):w.finishTensor(a.name));if(u)te++;else break}v&&r.length>0&&await C({type:`pushBatch`,items:r},i),await new Promise(e=>setTimeout(e,0))},t),v?await C({type:`finalize`}):w.finalizeWeights(),t.onProgress?.({phase:`ready`,message:v?`Model loaded into Wasm SIMD Worker`:`Model loaded into Wasm SIMD memory`,backend:`wasm`,isWorker:ee});let re=Promise.resolve();return{isWorker:!!v,getTensorRowSpec(e){let t=h.get(e);if(!t)throw Error(`hachiue: tensor "${e}" not found`);return t},async readTensorRows(e,t){let n=h.get(e);if(!n)throw Error(`hachiue: tensor "${e}" not found`);for(let r=0;r<t.length;r++){let i=t[r];if(i<0||i>=n.rows)throw Error(`hachiue: row index ${i} out of bounds for "${e}" (rows=${n.rows})`)}return t.length===0?new Uint8Array:v?(await re,await C({type:`readRows`,name:e,rowIndices:Array.from(t)})):w.readTensorRows(e,t)},writeTensorRows(e,t,n){let r=h.get(e);if(!r)throw Error(`hachiue: tensor "${e}" not found`);let i=t.length;if(i!==0){if(!(n.byteLength===r.rowBytes&&i>1)&&n.byteLength!==i*r.rowBytes)throw Error(`hachiue: writeTensorRows("${e}") expected ${i*r.rowBytes} (or ${r.rowBytes}) bytes, got ${n.byteLength}`);for(let n=0;n<i;n++){let i=t[n];if(i<0||i>=r.rows)throw Error(`hachiue: row index ${i} out of bounds for "${e}" (rows=${r.rows})`)}if(v){let r=new Uint8Array(n);re=C({type:`writeRows`,name:e,rowIndices:Array.from(t),data:r},[r.buffer]);return}w.writeTensorRows(e,t,n)}},async forwardSegment(e,t,n,r){return v?(await re,await C({type:`forward`,tokenIds:e,computeLogits:t,greedyOnly:n,posBase:r})):w.forwardSegment(e,t,n,r)},resetCache(){if(v){re=C({type:`resetCache`});return}w.resetCache()},async flush(){await re},dispose(){v&&=(v.terminate(),null),y&&=(URL.revokeObjectURL(y),null)}}}var kt=1,At=140,jt=72,$=8;function Mt(e,t,n,r,i,a){let o=r/128,s=t===p.Q1_0?18:t===p.PQ2_0?34:28,c=s-2,l=0,u=0,d=n[0].rowCount*o,f=i.byteLength,m=0,h=0,g=0,_=0,v=new Uint8Array(s),y=0,b=()=>{let t=0,r=n[l];if(m>0){let n=m+3&-4;n>m&&i.fill(0,m,n),e.queue.writeBuffer(r.quants,g,i,0,n),g+=m,t+=n,m=0}if(h>0){let n=h+3&-4;n>h&&a.fill(0,h,n),e.queue.writeBuffer(r.scales16,_,a,0,n),_+=h,t+=n,h=0}return t},x=(e,r)=>{let v=0;return t===p.PTQ1_0?(i.set(e.subarray(r,r+26),m),m+=26,a[h++]=e[r+26],a[h++]=e[r+27]):(a[h++]=e[r],a[h++]=e[r+1],i.set(e.subarray(r+2,r+s),m),m+=c),u++,!(u&1)&&m+1024>=f&&(v+=b()),u===d&&(v+=b(),l++,u=0,g=0,_=0,l<n.length&&(d=n[l].rowCount*o)),v};return{push:e=>{let t=0,n=0;if(y>0){let r=Math.min(s-y,e.byteLength);v.set(e.subarray(0,r),y),y+=r,n+=r,y===s&&(t+=x(v,0),y=0)}for(;n+s<=e.byteLength;)t+=x(e,n),n+=s;return n<e.byteLength&&(v.set(e.subarray(n),0),y=e.byteLength-n),t},finish:()=>{if(y!==0)throw Error(`hachiue: incomplete quantized block at end of tensor (${y} leftover bytes)`);return b()}}}function Nt(e,t,n,r){let i=0,a=0,o=t[0].rowCount*n,s=0,c=0,l=r.byteLength,u=()=>{if(s===0)return 0;let n=t[i],a=s+3&-4;a>s&&r.fill(0,s,a),e.queue.writeBuffer(n.quants,c,r,0,a),c+=s;let o=a;return s=0,o};return{push:e=>{let d=0,f=0;for(;f<e.byteLength&&i<t.length;){let p=o-a,m=l-s,h=m>=4?m&-4:m,g=Math.min(e.byteLength-f,p,h);r.set(e.subarray(f,f+g),s),s+=g,a+=g,f+=g,a===o?(d+=u(),i++,a=0,c=0,i<t.length&&(o=t[i].rowCount*n)):s+4096>=l&&!(s&3)&&(d+=u())}return d},finish:()=>u()}}function Pt(e,t,n=!1){let r=e.rope.rotaryDim,i=r>>1,a=new Float32Array(t*i),o=new Float32Array(t*i),s=n?e.rope.localTheta??1e4:e.rope.theta,c=!n&&e.rope.factor&&e.rope.factor>1?e.rope.factor:1,l=e.rope.originalMaxPositions??4096,u=e.rope.yarnBetaFast??32,d=e.rope.yarnBetaSlow??1,f=c>1?.1*Math.log(c)+1:1,p=new Float64Array(i),m=0,h=i-1;if(c>1){let e=e=>r*Math.log(l/(e*2*Math.PI))/(2*Math.log(s));m=Math.max(0,e(u)),h=Math.min(i-1,e(d)),m===h&&(h+=.001)}for(let e=0;e<i;e++){let t=1/s**(2*e/r);if(c>1){let n=t,r=t/c,i=(e-m)/(h-m),a=1-Math.min(1,Math.max(0,i));p[e]=r*(1-a)+n*a}else p[e]=t}for(let e=0;e<t;e++)for(let t=0;t<i;t++){let n=e*p[t];a[e*i+t]=Math.cos(n)*f,o[e*i+t]=Math.sin(n)*f}return{cos:a,sin:o}}var Ft=class e{header;arch;tokenizer;backend;isWorker;backendInfo;device;maxSeqLen;wasmBackend;pipelines;weights;hadamardSigns;cosBuf;sinBuf;swaCosBuf;swaSinBuf;dummyBuf;logitsBuf;logitsReadBuf;logitsCpu;argmaxBuf;argmaxReadBuf;tokensBuf;kCacheQ;kCacheS;vCacheQ;vCacheS;ssmConvState;ssmRecState;scratch;uniformPool=[];uniformCursor=0;uniformScratch=new ArrayBuffer(32);uniformView=new DataView(this.uniformScratch);ssmParity=0;cachePos=0;tokenHistory=[];lastMessages=[];lastTurnTokens=[];disposed=!1;constructor(e,t,n,r,i,a,o,s,c,l,u=null,d){if(this.header=e,this.arch=e.arch,this.tokenizer=e.tokenizer?new fe(e.tokenizer):null,this.backend=u?`wasm`:`webgpu`,this.isWorker=u?u.isWorker:!1,this.backendInfo=d??{backend:this.backend,isWorker:this.isWorker,label:this.backend===`webgpu`?`WebGPU`:this.isWorker?`Wasm SIMD (Worker)`:`Wasm SIMD`},this.device=t,this.maxSeqLen=n,this.wasmBackend=u,this.pipelines=r,this.weights=i,this.hadamardSigns=a,this.cosBuf=o,this.sinBuf=s,this.swaCosBuf=c,this.swaSinBuf=l,u||!t){this.dummyBuf=null,this.logitsBuf=null,this.logitsReadBuf=null,this.logitsCpu=new Float32Array,this.argmaxBuf=null,this.argmaxReadBuf=null,this.tokensBuf=null,this.scratch=null,this.kCacheQ=new Map,this.kCacheS=new Map,this.vCacheQ=new Map,this.vCacheS=new Map,this.ssmConvState=new Map,this.ssmRecState=new Map;return}let f=(e,n=At)=>t.createBuffer({size:Math.max(16,e+3&-4),usage:n}),p=e=>f(e*4);this.dummyBuf=f(64),this.logitsBuf=f(this.arch.vocab*4),this.logitsReadBuf=t.createBuffer({size:this.arch.vocab*4,usage:9}),this.logitsCpu=new Float32Array(this.arch.vocab),this.argmaxBuf=f(16),this.argmaxReadBuf=t.createBuffer({size:16,usage:9}),this.tokensBuf=f(32);let m=this.arch.hidden,h=this.arch.intermediate,g=this.arch.heads,_=this.arch.kvHeads,v=this.arch.headDim,y=g*v,b=_*v,x=this.arch.hybrid,S=x?x.linearValueHeads:1,C=x?x.linearHeadDim:1,w=x?S*C:m,ee=x?(x.linearKeyHeads*2+S)*C:Math.max(m,y+2*b),te=Math.max(m,h,y,w);this.scratch={curH:p($*m),nextH:p($*m),h2:p($*m),n1:p($*m),n2:p($*m),rotBuf:p($*te),permBuf:p($*w),qkvMixed:p($*ee),qkvConv:p($*ee),aProj:p($*S),bProj:p($*S),gbeta:p(16*S),core:p($*w),zGate:p($*w),normed:p($*w),qgBuf:p($*y*(this.arch.archName===`qwen35`?2:1)),qBuf:p($*y),gateBuf:p($*y),kBuf:p($*b),vBuf:p($*b),qNormed:p($*y),kNormed:p($*b),attOut:p($*y),mlpGate:p($*h*(this.arch.archName===`plamo3`?2:1)),mlpUp:p($*h),swigluOut:p($*h),lastHidden:p(m),finalNorm:p(m)},this.kCacheQ=new Map,this.kCacheS=new Map,this.vCacheQ=new Map,this.vCacheS=new Map,this.ssmConvState=new Map,this.ssmRecState=new Map;let ne=n*b,re=b/32*n*4;for(let e=0;e<this.arch.layers;e++)if(!(this.arch.hybrid&&this.arch.hybrid.layerTypes[e]===`linear`))this.kCacheQ.set(e,f(ne)),this.kCacheS.set(e,f(re)),this.vCacheQ.set(e,f(ne)),this.vCacheS.set(e,f(re));else if(this.arch.hybrid){let t=this.arch.hybrid,n=(t.linearKeyHeads*2+t.linearValueHeads)*t.linearHeadDim,r=(t.convKernel-1)*n*4,i=t.linearValueHeads*t.linearHeadDim*t.linearHeadDim*4;this.ssmConvState.set(e,[f(r),f(r)]),this.ssmRecState.set(e,[f(i),f(i)])}}static async prefetch(e,t={}){return f(e,t)}static async create(t){let n=t.maxSeqLen??4096,r=await re(t.url,t),i=r.arch,a=t.backend??(t.device?`webgpu`:`auto`),{cos:o,sin:s}=Pt(i,n,!1),c=null,l=null;if(i.swa){let e=Pt(i,n,!0);c=e.cos,l=e.sin}let u=async i=>{let a=await Ot(r,t,o,s,c,l),u={backend:`wasm`,isWorker:a.isWorker,label:a.isWorker?`Wasm SIMD (Worker)`:`Wasm SIMD`,...i?{fallbackReason:i}:{}};return new e(r,null,n,new Map,new Map,new Map,null,null,null,null,a,u)};if(a===`wasm`)return u();let f=t.device,m=f?`custom-device`:void 0,h=null;try{if(!f){if(typeof navigator>`u`||!navigator.gpu)throw Error(`hachiue: WebGPU is not supported in this browser`);let e=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(e?m=`high-performance`:(e=await navigator.gpu.requestAdapter(),e?m=`default`:(e=await navigator.gpu.requestAdapter({featureLevel:`compatibility`}),e&&(m=`compatibility`))),!e)throw Error(`hachiue: Failed to acquire WebGPU adapter`);let t=Math.min(e.limits.maxStorageBufferBindingSize,268435456),n=Math.min(e.limits.maxBufferSize,536870912),r=e.limits.maxStorageBuffersPerShaderStage;f=await e.requestDevice({requiredLimits:{maxStorageBufferBindingSize:t,maxBufferSize:n,...r?{maxStorageBuffersPerShaderStage:r}:{}}})}t.onProgress?.({phase:`pipelines`,message:`Compiling WebGPU shaders...`,backend:`webgpu`,isWorker:!1}),h=new Map,await Promise.all(Object.entries(T).map(async([e,t])=>{let n=f.createShaderModule({code:t,label:e});if(typeof n.getCompilationInfo==`function`){let t=(await n.getCompilationInfo()).messages.find(e=>e.type===`error`);if(t)throw Error(`hachiue: WGSL error in ${e} (L${t.lineNum}:${t.linePos}): ${t.message}`)}try{let t=await f.createComputePipelineAsync({layout:`auto`,compute:{module:n,entryPoint:`main`}});h.set(e,t)}catch(t){throw Error(`hachiue: pipeline compile failed in ${e}: ${t.message||t}`)}}))}catch(e){if(f&&!t.device)try{f.destroy()}catch{}if(a===`webgpu`)throw e;return u(e instanceof Error?e.message:String(e))}f.lost.then(e=>{t.onDeviceLost?.({reason:String(e.reason??`unknown`),message:e.message})});let g=new Map;if(i.hadamard)for(let[e,t]of i.hadamard.signsByWidth.entries()){let n=new Float32Array(e);for(let r=0;r<e;r++)n[r]=t[r];let r=f.createBuffer({size:n.byteLength,usage:At});f.queue.writeBuffer(r,0,n),g.set(e,r)}let _=f.createBuffer({size:o.byteLength,usage:At}),v=f.createBuffer({size:s.byteLength,usage:At});f.queue.writeBuffer(_,0,o.buffer,o.byteOffset,o.byteLength),f.queue.writeBuffer(v,0,s.buffer,s.byteOffset,s.byteLength);let y=null,b=null;c&&l&&(y=f.createBuffer({size:c.byteLength,usage:At}),b=f.createBuffer({size:l.byteLength,usage:At}),f.queue.writeBuffer(y,0,c.buffer,c.byteOffset,c.byteLength),f.queue.writeBuffer(b,0,l.buffer,l.byteOffset,l.byteLength));let S=Math.min(f.limits.maxStorageBufferBindingSize,67108864),w=new Map,ee=f.createBuffer({size:16,usage:At}),te=new Uint8Array(new ArrayBuffer(1048576)),ne=new Uint8Array(new ArrayBuffer(131072)),E=[],ie=Object.values(r.tensors).sort((e,t)=>e.absOffset-t.absOffset);for(let e of ie){let t=e.dims[0],n=e.dims.length>1?e.dims[1]:1,r=!!i.hadamard?.foldedWeights.has(e.name);if(e.type===p.F32||e.type===p.F16){let i=t*n,a=f.createBuffer({size:Math.max(16,i*4),usage:At});if(w.set(e.name,{type:p.F32,N:n,K:t,nb:1,hadamardFolded:r,f32Buf:a}),e.type===p.F32){let t=0;E.push({absStart:e.absOffset,absEnd:e.absOffset+e.byteLength,push:e=>(f.queue.writeBuffer(a,t,e.buffer,e.byteOffset,e.byteLength),t+=e.byteLength,e.byteLength),finish:()=>0})}else{let t=null,n=0;E.push({absStart:e.absOffset,absEnd:e.absOffset+e.byteLength,push:r=>(t||=new Uint8Array(e.byteLength),t.set(r,n),n+=r.byteLength,0),finish:()=>{if(!t)return 0;let e=new DataView(t.buffer,t.byteOffset,t.byteLength),n=new Float32Array(i);for(let t=0;t<i;t++)n[t]=C(e.getUint16(t*2,!0));return f.queue.writeBuffer(a,0,n),t=null,n.byteLength}})}}else if(e.type===p.Q1_0||e.type===p.PQ2_0||e.type===p.PTQ1_0){let i=t/128,a=i*(e.type===p.Q1_0?16:e.type===p.PQ2_0?32:26),o=Math.max(1,Math.floor(S/a)),s=[];for(let e=0;e<n;e+=o){let t=Math.min(o,n-e),r=Math.max(16,t*a+3&-4),c=Math.max(16,t*i*2+3&-4);s.push({rowStart:e,rowCount:t,quants:f.createBuffer({size:r,usage:At}),scales16:f.createBuffer({size:c,usage:At})})}let c={type:e.type,N:n,K:t,nb:i,hadamardFolded:r,chunks:s};w.set(e.name,c);let l=Mt(f,e.type,s,t,te,ne);E.push({absStart:e.absOffset,absEnd:e.absOffset+e.byteLength,push:l.push,finish:l.finish})}else if(e.type===p.Q4_0||e.type===p.Q4_1||e.type===p.Q4_K||e.type===p.Q6_K){let[i,a]=x(e.type),o=t/i,s=o*a,c=Math.max(1,Math.floor(S/s)),l=[];for(let e=0;e<n;e+=c){let t=Math.min(c,n-e),r=Math.max(16,t*s+3&-4);l.push({rowStart:e,rowCount:t,quants:f.createBuffer({size:r,usage:At}),scales16:ee})}w.set(e.name,{type:e.type,N:n,K:t,nb:o,hadamardFolded:r,chunks:l});let u=Nt(f,l,s,te);E.push({absStart:e.absOffset,absEnd:e.absOffset+e.byteLength,push:u.push,finish:u.finish})}else throw Error(`hachiue: unsupported tensor type ${e.type} for ${e.name}`)}if(i.tieWordEmbeddings){let e=w.get(`token_embd.weight`);if(!e)throw Error(`hachiue: missing token_embd.weight`);w.set(`output.weight`,{...e,hadamardFolded:!!(i.hadamard?.foldedWeights.has(`output.weight`)||i.hadamard?.tiedOutput)})}let ae=0,D=E.length>0&&E[0]?E[0].absStart:r.dataStartOffset;return await d(t.url,D,r.totalFileSize,async(e,t)=>{let n=t+e.byteLength;for(;ae<E.length;){let r=E[ae];if(!r||r.absEnd<=t){E[ae]=null,ae++;continue}if(r.absStart>=n)break;let i=Math.max(0,r.absStart-t),a=Math.min(e.byteLength,r.absEnd-t);if(a>i&&r.push(e.subarray(i,a)),t+a===r.absEnd)r.finish(),E[ae]=null,ae++;else break}await f.queue.onSubmittedWorkDone(),await new Promise(e=>setTimeout(e,0))},t),await f.queue.onSubmittedWorkDone(),t.onProgress?.({phase:`ready`,message:`Model loaded into WebGPU memory`,backend:`webgpu`,isWorker:!1}),new e(r,f,n,h,w,g,_,v,y,b,null,{backend:`webgpu`,isWorker:!1,label:m===`compatibility`?`WebGPU (Compat)`:`WebGPU`,adapterMode:m})}resetCache(){this.cachePos=0,this.ssmParity=0,this.tokenHistory=[],this.lastMessages=[],this.lastTurnTokens=[],this.wasmBackend&&this.wasmBackend.resetCache()}dispose(){this.disposed||(this.disposed=!0,this.wasmBackend?this.wasmBackend.dispose():this.device&&this.device.destroy())}async flushDeviceQueue(){if(this.wasmBackend){await this.wasmBackend.flush();return}await this.device.queue.onSubmittedWorkDone()}getTensorRowSpec(e){if(this.wasmBackend)return this.wasmBackend.getTensorRowSpec(e);let t=this.weights.get(e);if(!t)throw Error(`hachiue: tensor "${e}" not found`);if(t.f32Buf)return{type:t.type,rows:t.N,cols:t.K,rowBytes:t.K*4};if(t.type===p.Q1_0||t.type===p.PQ2_0||t.type===p.PTQ1_0){let e=t.type===p.Q1_0?16:t.type===p.PQ2_0?32:26;return{type:t.type,rows:t.N,cols:t.K,rowBytes:t.nb*e}}let[,n]=x(t.type);return{type:t.type,rows:t.N,cols:t.K,rowBytes:t.nb*n}}resolveTensorRowBuffer(e,t,n){if(n<0||n>=t.N)throw Error(`hachiue: row index ${n} out of bounds for "${e}" (rows=${t.N})`);if(t.f32Buf)return{buf:t.f32Buf,localRow:n};if(t.chunks){for(let e of t.chunks)if(n>=e.rowStart&&n<e.rowStart+e.rowCount)return{buf:e.quants,localRow:n-e.rowStart}}throw Error(`hachiue: failed to resolve GPU chunk for "${e}" row ${n}`)}async readTensorRows(e,t){if(this.wasmBackend)return this.wasmBackend.readTensorRows(e,t);let n=this.weights.get(e);if(!n)throw Error(`hachiue: tensor "${e}" not found`);let{rowBytes:r}=this.getTensorRowSpec(e),i=t.length;if(i===0)return new Uint8Array;let a=i*r,o=this.device.createBuffer({size:a,usage:9}),s=this.device.createCommandEncoder();for(let a=0;a<i;a++){let{buf:i,localRow:c}=this.resolveTensorRowBuffer(e,n,t[a]);s.copyBufferToBuffer(i,c*r,o,a*r,r)}this.device.queue.submit([s.finish()]),await o.mapAsync(kt);let c=new Uint8Array(o.getMappedRange().slice(0));return o.unmap(),o.destroy(),c}writeTensorRows(e,t,n){if(this.wasmBackend){this.wasmBackend.writeTensorRows(e,t,n);return}let r=this.weights.get(e);if(!r)throw Error(`hachiue: tensor "${e}" not found`);let{rowBytes:i}=this.getTensorRowSpec(e),a=t.length;if(a===0)return;let o=n.byteLength===i&&a>1;if(!o&&n.byteLength!==a*i)throw Error(`hachiue: writeTensorRows("${e}") expected ${a*i} (or ${i}) bytes, got ${n.byteLength}`);for(let s=0;s<a;s++){let{buf:a,localRow:c}=this.resolveTensorRowBuffer(e,r,t[s]),l=o?n.byteOffset:n.byteOffset+s*i;this.device.queue.writeBuffer(a,c*i,n.buffer,l,i)}}mkUniform(e,t=new Set){for(let n=0;n<8;n++){let r=n<e.length?e[n]:0;t.has(n)?this.uniformView.setFloat32(n*4,r,!0):this.uniformView.setUint32(n*4,r>>>0,!0)}let n=this.uniformCursor++,r=this.uniformPool[n];return r||(r=this.device.createBuffer({size:32,usage:jt}),this.uniformPool.push(r)),this.device.queue.writeBuffer(r,0,this.uniformScratch),r}dispatch(e,t,n,r,i,a=1,o=1){let s=this.pipelines.get(t);if(!s)throw Error(`hachiue: missing pipeline ${t}`);let c=[{binding:0,resource:{buffer:n}}];for(let e=0;e<r.length;e++)c.push({binding:e+1,resource:{buffer:r[e]}});let l=this.device.createBindGroup({layout:s.getBindGroupLayout(0),entries:c});e.setPipeline(s),e.setBindGroup(0,l),e.dispatchWorkgroups(i,a,o)}runHadamard(e,t,n,r,i,a){if(!this.arch.hadamard)return;let o=this.hadamardSigns.get(i),s=+!!o,c=this.mkUniform([r,i,a,s]),l=r*(i>>9);this.dispatch(e,`hadamard_512`,c,[t,o??this.dummyBuf,n],l)}runRmsNorm(e,t,n,r,i,a){let o=this.weights.get(n);if(!o?.f32Buf)throw Error(`hachiue: missing norm tensor ${n}`);let s=this.mkUniform([r,i,this.arch.rmsEps,0],new Set([2]));this.dispatch(e,`rmsnorm`,s,[t,o.f32Buf,a],r)}runMatmul(e,t,n,r,i,a,o){let s=this.weights.get(t);if(!s)throw Error(`hachiue: missing weight ${t}`);let c=n;if(s.hadamardFolded&&this.arch.hadamard){let i=o.get(n);if(!i){let a=n;if(this.arch.hadamard.gdnVGrouped&&t.includes(`.ssm_out.`)&&this.arch.hybrid&&this.arch.hybrid.linearValueHeads>this.arch.hybrid.linearKeyHeads){let t=this.arch.hybrid.linearHeadDim,i=this.arch.hybrid.linearKeyHeads,o=this.arch.hybrid.linearValueHeads/i,c=this.mkUniform([r,t,i,o]);this.dispatch(e,`permute_gdn`,c,[n,this.scratch.permBuf],Math.ceil(r*s.K/256)),a=this.scratch.permBuf}i=this.scratch.rotBuf,this.runHadamard(e,a,i,r,s.K,0),o.set(n,i)}c=i}if(s.type===p.F32&&s.f32Buf){let t=Math.ceil(s.N/4),n=Math.min(t,65535),a=Math.ceil(t/n),o=this.mkUniform([r,s.N,s.K,n]);this.dispatch(e,`gemv_f32`,o,[c,s.f32Buf,i],n,a,r);return}if(!s.chunks)throw Error(`hachiue: missing quantized chunks for ${t}`);let l=s.type===p.Q1_0?`gemv_q1_0`:s.type===p.PQ2_0?`gemv_pq2_0`:s.type===p.PTQ1_0?`gemv_ptq1_0`:s.type===p.Q4_0?`gemv_q4_0`:s.type===p.Q4_1?`gemv_q4_1`:s.type===p.Q4_K?`gemv_q4_k`:`gemv_q6_k`;for(let t of s.chunks){let n=Math.ceil(t.rowCount/4),o=Math.min(n,65535),u=Math.ceil(n/o),d=this.mkUniform([r,t.rowCount,s.K,s.nb,o,+!!a,t.rowStart,s.N]);this.dispatch(e,l,d,[c,t.quants,t.scales16,a??this.dummyBuf,i],o,u,r)}}async forwardSegment(e,t=!0,n=!1){let r=e.length;if(r===0)throw Error(`hachiue: empty tokenIds`);if(this.cachePos+r>this.maxSeqLen)throw Error(`hachiue: context length ${this.cachePos+r} exceeds maxSeqLen ${this.maxSeqLen}`);if(this.wasmBackend){let i=this.cachePos;return this.cachePos+=r,this.wasmBackend.forwardSegment(e,t,n,i)}let i=this.arch.heads,a=this.arch.kvHeads,o=this.arch.headDim,s=this.arch.hidden,c=this.arch.intermediate,l=this.arch.rope.rotaryDim,u=this.scratch;this.uniformCursor=0;let d=new Map,f=new Uint32Array(e);this.device.queue.writeBuffer(this.tokensBuf,0,f);let m=this.device.createCommandEncoder(),h=m.beginComputePass(),g=this.weights.get(`token_embd.weight`),_=g.type===p.Q1_0?0:g.type===p.PQ2_0?1:g.type===p.PTQ1_0?2:g.type===p.Q4_0?3:g.type===p.Q4_1?4:g.type===p.Q4_K?5:6,v=u.curH,y=u.nextH;for(let e of g.chunks){let t=this.mkUniform([s,_,r,e.rowStart,e.rowCount,0,0,0]);this.dispatch(h,`embed_gather`,t,[this.tokensBuf,e.quants,e.scales16,v],Math.ceil(s/256),r)}this.arch.hadamard?.inverseWeights.has(`token_embd.weight`)&&(this.runHadamard(h,v,y,r,s,1),[v,y]=[y,v]);for(let e=0;e<this.arch.layers;e++){if(this.runRmsNorm(h,v,`blk.${e}.attn_norm.weight`,r,s,u.n1),d.clear(),this.arch.archName===`plamo3`){let t=i*o,n=a*o;this.runMatmul(h,`blk.${e}.attn_qkv.weight`,u.n1,r,u.qkvMixed,null,d);let f=this.mkUniform([r,t,n,0]);this.dispatch(h,`split_qkv`,f,[u.qkvMixed,u.qBuf,u.kBuf,u.vBuf],Math.ceil(r*(t+2*n)/256)),this.runRmsNorm(h,u.qBuf,`blk.${e}.attn_q_norm.weight`,r*i,o,u.qNormed),this.runRmsNorm(h,u.kBuf,`blk.${e}.attn_k_norm.weight`,r*a,o,u.kNormed);let p=!!(this.arch.swa&&this.arch.swa.layerTypes[e]===`swa`),m=p&&this.swaCosBuf?this.swaCosBuf:this.cosBuf,g=p&&this.swaSinBuf?this.swaSinBuf:this.sinBuf,_=p&&this.arch.swa?this.arch.swa.windowSize:0,b=this.mkUniform([r,i,o,l,this.cachePos,0,0,0]),x=this.mkUniform([r,a,o,l,this.cachePos,0,0,0]);this.dispatch(h,`rope`,b,[m,g,u.qNormed],Math.ceil(r*i*(l>>1)/64)),this.dispatch(h,`rope`,x,[m,g,u.kNormed],Math.ceil(r*a*(l>>1)/64));let S=this.mkUniform([r,a,o,this.cachePos]),C=r*a*(o>>5),w=this.kCacheQ.get(e),ee=this.kCacheS.get(e),te=this.vCacheQ.get(e),ne=this.vCacheS.get(e);this.dispatch(h,`kv_append_q8`,S,[u.kNormed,w,ee],C),this.dispatch(h,`kv_append_q8`,S,[u.vBuf,te,ne],C);let re=this.mkUniform([r,i,a,o,this.cachePos,_,0,0]);this.dispatch(h,`attention_q8`,re,[u.qNormed,w,ee,te,ne,u.attOut],r*i),d.clear(),this.runMatmul(h,`blk.${e}.attn_output.weight`,u.attOut,r,u.n1,null,d),this.runRmsNorm(h,u.n1,`blk.${e}.post_attention_norm`,r,s,u.n2);let T=this.mkUniform([r*s,0,0,0]);this.dispatch(h,`add_inplace`,T,[v,u.n2,u.h2],Math.ceil(r*s/256)),this.runRmsNorm(h,u.h2,`blk.${e}.ffn_norm.weight`,r,s,u.n1),d.clear(),this.runMatmul(h,`blk.${e}.ffn_up.weight`,u.n1,r,u.mlpGate,null,d);let E=this.mkUniform([r,c,0,0]);this.dispatch(h,`swiglu_fused`,E,[u.mlpGate,u.swigluOut],Math.ceil(r*c/256)),d.clear(),this.runMatmul(h,`blk.${e}.ffn_down.weight`,u.swigluOut,r,u.n1,null,d),this.runRmsNorm(h,u.n1,`blk.${e}.post_ffw_norm`,r,s,u.n2),this.dispatch(h,`add_inplace`,T,[u.h2,u.n2,y],Math.ceil(r*s/256)),[v,y]=[y,v];continue}if(this.arch.hybrid&&this.arch.hybrid.layerTypes[e]===`linear`&&this.arch.hybrid){let t=this.arch.hybrid,n=t.linearKeyHeads,i=t.linearValueHeads,a=t.linearHeadDim,o=n*a,s=i*a,c=o*2+s,l=t.convKernel,f=+(this.cachePos>0),p=this.ssmParity;this.runMatmul(h,`blk.${e}.attn_qkv.weight`,u.n1,r,u.qkvMixed,null,d),this.runMatmul(h,`blk.${e}.attn_gate.weight`,u.n1,r,u.zGate,null,d);let m=this.weights.get(`blk.${e}.ssm_conv1d.weight`).f32Buf,g=this.ssmConvState.get(e),_=this.mkUniform([r,c,l,f]),y=r*c+(l-1)*c,b=Math.ceil(y/64),x=Math.min(b,65535),S=Math.ceil(b/x);this.dispatch(h,`conv1d_causal`,_,[u.qkvMixed,m,g[p],u.qkvConv,g[p^1]],x,S),this.runMatmul(h,`blk.${e}.ssm_alpha.weight`,u.n1,r,u.aProj,null,d),this.runMatmul(h,`blk.${e}.ssm_beta.weight`,u.n1,r,u.bProj,null,d);let C=this.weights.get(`blk.${e}.ssm_a`).f32Buf,w=this.weights.get(`blk.${e}.ssm_dt.bias`).f32Buf,ee=this.mkUniform([r,i,0,0]);this.dispatch(h,`deltanet_gbeta`,ee,[u.aProj,u.bProj,C,w,u.gbeta],Math.ceil(r*i/64));let te=this.ssmRecState.get(e),ne=this.mkUniform([r,i,a,a,n,f,0,0]);this.dispatch(h,`deltanet_recur`,ne,[u.qkvConv,u.gbeta,te[p],u.core,te[p^1]],i);let re=this.weights.get(`blk.${e}.ssm_norm.weight`).f32Buf,T=this.mkUniform([r*i,a,this.arch.rmsEps,0],new Set([2]));this.dispatch(h,`deltanet_norm_gate`,T,[u.core,u.zGate,re,u.normed],r*i),d.clear(),this.runMatmul(h,`blk.${e}.ssm_out.weight`,u.normed,r,u.h2,v,d)}else{let t=this.arch.archName===`qwen35`;if(t){this.runMatmul(h,`blk.${e}.attn_q.weight`,u.n1,r,u.qgBuf,null,d);let t=this.mkUniform([r,i,o,0]);this.dispatch(h,`split_q_gate`,t,[u.qgBuf,u.qBuf,u.gateBuf],Math.ceil(r*i*o/256))}else this.runMatmul(h,`blk.${e}.attn_q.weight`,u.n1,r,u.qBuf,null,d);this.runMatmul(h,`blk.${e}.attn_k.weight`,u.n1,r,u.kBuf,null,d),this.runMatmul(h,`blk.${e}.attn_v.weight`,u.n1,r,u.vBuf,null,d),this.runRmsNorm(h,u.qBuf,`blk.${e}.attn_q_norm.weight`,r*i,o,u.qNormed),this.runRmsNorm(h,u.kBuf,`blk.${e}.attn_k_norm.weight`,r*a,o,u.kNormed);let n=this.mkUniform([r,i,o,l,this.cachePos,0,0,0]),s=this.mkUniform([r,a,o,l,this.cachePos,0,0,0]);this.dispatch(h,`rope`,n,[this.cosBuf,this.sinBuf,u.qNormed],Math.ceil(r*i*(l>>1)/64)),this.dispatch(h,`rope`,s,[this.cosBuf,this.sinBuf,u.kNormed],Math.ceil(r*a*(l>>1)/64));let c=this.mkUniform([r,a,o,this.cachePos]),f=r*a*(o>>5),p=this.kCacheQ.get(e),m=this.kCacheS.get(e),g=this.vCacheQ.get(e),_=this.vCacheS.get(e);this.dispatch(h,`kv_append_q8`,c,[u.kNormed,p,m],f),this.dispatch(h,`kv_append_q8`,c,[u.vBuf,g,_],f);let y=this.mkUniform([r,i,a,o,this.cachePos,0,0,0]);if(this.dispatch(h,`attention_q8`,y,[u.qNormed,p,m,g,_,u.attOut],r*i),t){let e=this.mkUniform([r*i*o,0,0,0]);this.dispatch(h,`sigmoid_gate`,e,[u.gateBuf,u.attOut],Math.ceil(r*i*o/256))}d.clear(),this.runMatmul(h,`blk.${e}.attn_output.weight`,u.attOut,r,u.h2,v,d)}let t=this.arch.archName===`qwen35`?`blk.${e}.post_attention_norm.weight`:`blk.${e}.ffn_norm.weight`;this.runRmsNorm(h,u.h2,t,r,s,u.n2),d.clear(),this.runMatmul(h,`blk.${e}.ffn_gate.weight`,u.n2,r,u.mlpGate,null,d),this.runMatmul(h,`blk.${e}.ffn_up.weight`,u.n2,r,u.mlpUp,null,d);let n=this.mkUniform([r*c,0,0,0]);this.dispatch(h,`swiglu`,n,[u.mlpGate,u.mlpUp,u.swigluOut],Math.ceil(r*c/256)),d.clear(),this.runMatmul(h,`blk.${e}.ffn_down.weight`,u.swigluOut,r,y,u.h2,d),[v,y]=[y,v]}if(this.arch.hybrid&&(this.ssmParity^=1),this.cachePos+=r,!t)return h.end(),this.device.queue.submit([m.finish()]),await this.device.queue.onSubmittedWorkDone(),{};if(r>1){h.end(),m.copyBufferToBuffer(v,(r-1)*s*4,u.lastHidden,0,s*4);let e=m.beginComputePass();if(this.runRmsNorm(e,u.lastHidden,`output_norm.weight`,1,s,u.finalNorm),d.clear(),this.runMatmul(e,`output.weight`,u.finalNorm,1,this.logitsBuf,null,d),n){let t=this.mkUniform([this.arch.vocab,0,0,0]);this.dispatch(e,`argmax`,t,[this.logitsBuf,this.argmaxBuf],1)}e.end()}else{if(this.runRmsNorm(h,v,`output_norm.weight`,1,s,u.finalNorm),d.clear(),this.runMatmul(h,`output.weight`,u.finalNorm,1,this.logitsBuf,null,d),n){let e=this.mkUniform([this.arch.vocab,0,0,0]);this.dispatch(h,`argmax`,e,[this.logitsBuf,this.argmaxBuf],1)}h.end()}if(n){m.copyBufferToBuffer(this.argmaxBuf,0,this.argmaxReadBuf,0,4),this.device.queue.submit([m.finish()]),await this.argmaxReadBuf.mapAsync(GPUMapMode.READ);let e=new Uint32Array(this.argmaxReadBuf.getMappedRange())[0];return this.argmaxReadBuf.unmap(),{greedyId:e}}return m.copyBufferToBuffer(this.logitsBuf,0,this.logitsReadBuf,0,this.arch.vocab*4),this.device.queue.submit([m.finish()]),await this.logitsReadBuf.mapAsync(GPUMapMode.READ),this.logitsCpu.set(new Float32Array(this.logitsReadBuf.getMappedRange())),this.logitsReadBuf.unmap(),{logits:this.logitsCpu}}async generate(e,t={}){let n,r=null;if(Array.isArray(e)&&typeof e[0]==`number`)n=e;else if(typeof e==`string`){if(!this.tokenizer)throw Error(`hachiue: GGUF header does not contain a tokenizer`);n=this.tokenizer.encode(e)}else{if(!this.tokenizer)throw Error(`hachiue: GGUF header does not contain a tokenizer`);if(r=e,this.lastMessages.length>0&&r.length>this.lastMessages.length&&this.lastMessages.every((e,t)=>r[t].role===e.role&&r[t].content===e.content)){let e=r.slice(this.lastMessages.length),t=this.tokenizer.formatChat(e);n=[...this.lastTurnTokens,...this.tokenizer.encode(t)]}else{let e=this.tokenizer.formatChat(r);n=this.tokenizer.encode(e)}}if(n.length===0)throw Error(`hachiue: prompt produced 0 tokens`);let i=0;for(;i<this.tokenHistory.length&&i<n.length-1&&this.tokenHistory[i]===n[i];)i++;i<this.tokenHistory.length&&(this.arch.hybrid||i===0?(this.resetCache(),i=0):(this.cachePos=i,this.tokenHistory=this.tokenHistory.slice(0,i)));let a=n.slice(i),o=t.maxNewTokens??512,s=new Set([this.arch.eosTokenId,...t.stopTokens??[]]);if(this.arch.eomTokenId!==void 0&&s.add(this.arch.eomTokenId),this.arch.eotTokenId!==void 0&&s.add(this.arch.eotTokenId),this.arch.archName===`plamo3`){let e=this.tokenizer?.tokenToId(`<|plamo:eom|>`);e!==void 0&&s.add(e)}let c=(t.temperature??.6)<=0&&(t.repetitionPenalty===void 0||t.repetitionPenalty===1),l=performance.now(),u=0;for(let e=0;e<a.length;e+=$){if(t.signal?.aborted)throw new DOMException(`Generation aborted`,`AbortError`);let n=a.slice(e,e+$),r=e+$>=a.length,i=await this.forwardSegment(n,r,c);this.tokenHistory.push(...n),r&&(c&&i.greedyId!==void 0?u=i.greedyId:i.logits&&(u=E(i.logits,this.arch.vocab,this.tokenHistory,t)))}let d=performance.now()-l,f=[],p=this.tokenizer?.createDecoderStream(!0),m=performance.now();for(let e=0;e<o&&!(t.signal?.aborted||s.has(u));e++){f.push(u);let n=p?p.push(u):``;if(t.onToken?.(u,n),e+1>=o||this.cachePos+1>this.maxSeqLen)break;let r=await this.forwardSegment([u],!0,c);this.tokenHistory.push(u),c&&r.greedyId!==void 0?u=r.greedyId:r.logits&&(u=E(r.logits,this.arch.vocab,this.tokenHistory,t))}let h=p?p.flush():``;h&&t.onToken?.(-1,h);let g=Math.max(1,performance.now()-m),_=this.tokenizer?this.tokenizer.decode(f,!0):``;if(r&&this.tokenizer){this.lastMessages=[...r.map(e=>({...e})),{role:`assistant`,content:_}];let e=this.arch.archName===`plamo3`?`<|plamo:eom|>`:`<|im_end|>
`;this.lastTurnTokens=[...n,...f,...this.tokenizer.encode(e)]}return{text:_,tokenIds:f,stats:{promptTokens:a.length,generatedTokens:f.length,prefillMs:d,decodeMs:g,prefillTokensPerSec:a.length/Math.max(1,d)*1e3,decodeTokensPerSec:f.length/g*1e3,reusedCache:i>0,backend:this.backend,isWorker:this.isWorker}}}};export{Ft as HachiueEngine,u as clearModelCache,l as getCachedModelSize};