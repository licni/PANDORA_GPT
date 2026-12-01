const { chromium } = require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':file.endsWith('.glb')?'model/gltf-binary':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream','Content-Length':fs.statSync(file).size});fs.createReadStream(file).pipe(res);
});
(async()=>{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--enable-features=Vulkan','--use-vulkan=swiftshader']});
    const page=await browser.newPage({viewport:{width:480,height:270}}),errors=[],missing=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&r.url().endsWith('.glb'))missing.push(r.url());});
    page.on('console',m=>{if(m.type()==='error')console.log(m.text());});
    await page.addInitScript(()=>{const real=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>real(t=>{if(!window.__PANDORA_TEST_FREEZE)fn(t)});});
    const force=process.env.PANDORA_TEST_RENDERER||'webgpu';
    await page.goto(`http://127.0.0.1:${server.address().port}/`+(force==='webgl2'?'?renderer=webgl2':''),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__PANDORA_READY===true||document.getElementById('error').style.display==='grid',null,{timeout:90000});
    const state=await page.evaluate(()=>({ready:window.__PANDORA_READY===true,engine:window.__PANDORA_ENGINE,error:document.getElementById('error').textContent}));
    assert(state.ready,JSON.stringify(state));assert.equal(state.engine,force==='webgl2'?'WebGL2':'WebGPU');
    await page.locator('#quality').selectOption('0');await page.locator('#quality').evaluate(e=>e.blur());
    await page.locator('#book').click();await page.locator('#species article').first().waitFor();
    await page.locator('#species article').filter({hasText:'Vaerun'}).first().getByText('化身',{exact:true}).click();
    await page.waitForFunction(()=>window.__PANDORA_MODELS.drawn.includes('vaerun'),null,{timeout:90000});
    await page.locator('#gardens').click();await page.waitForFunction(()=>window.__PANDORA_MODELS.drawn.some(x=>x.startsWith('flora_')),null,{timeout:90000});
    await page.locator('#landmarks').click();await page.waitForFunction(()=>window.__PANDORA_MODELS.drawn.some(x=>x.startsWith('env_')),null,{timeout:90000});
    const models=await page.evaluate(()=>window.__PANDORA_MODELS);
    assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);assert.deepEqual(models.failed,[]);
    console.log(state.engine+' startup, GLB fauna, flora, environment draw submission, and tour checks passed',models);
    await page.evaluate(()=>window.__PANDORA_TEST_FREEZE=true);
    try{await page.screenshot({path:'pandora-smoke-'+force+'.png',timeout:15000});}catch(e){console.log('Optional screenshot unavailable: '+e.message);}
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
