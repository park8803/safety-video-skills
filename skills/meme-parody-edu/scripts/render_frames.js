// 사용: node render_frames.js <scene.html 있는 폴더 절대경로> [test]
// test면 12장 jpg 미리보기, 아니면 전체 프레임 png(30fps)
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const dir=process.argv[2];const mode=process.argv[3];
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+dir+'/scene.html');await p.waitForFunction(()=>window.ready&&window.ready(),null,{timeout:20000});
const T=await p.evaluate(()=>window.T);
const out=dir+'/'+(mode==='test'?'test':'frames');fs.mkdirSync(out,{recursive:true});
const times=mode==='test'?[1,3,5,6.5,9,10.4,13.2,16.2,18.5,22,25,29.5]:[...Array(Math.round(T.end*30)).keys()].map(i=>i/30);
for(let i=0;i<times.length;i++){await p.evaluate(t=>window.render(t),times[i]);
 const data=await p.evaluate(m=>document.getElementById('c').toDataURL(m).split(',')[1],mode==='test'?'image/jpeg':'image/png');
 fs.writeFileSync(`${out}/f${String(i).padStart(5,'0')}.${mode==='test'?'jpg':'png'}`,Buffer.from(data,'base64'));}
await b.close();console.log('done',times.length)})();
