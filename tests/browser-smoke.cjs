const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--enable-features=Vulkan','--use-vulkan=swiftshader']});
  const page=await browser.newPage({viewport:{width:640,height:360}});
  const errors=[];
  await page.addInitScript(()=>{const real=window.requestAnimationFrame.bind(window);let count=0;window.requestAnimationFrame=fn=>real(t=>{if(window.__PANDORA_TEST_FREEZE)return;fn(t);count++})});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  try{
    const url=pathToFileURL(require('node:path').resolve('index.html')).href; const force=process.env.PANDORA_TEST_RENDERER||'webgpu';await page.goto(url+(force==='webgl2'?'?renderer=webgl2':''));
    await page.waitForFunction(()=>window.__PANDORA_READY===true||document.getElementById('error').style.display==='grid',null,{timeout:90000});
    const state=await page.evaluate(()=>({ready:window.__PANDORA_READY===true,engine:window.__PANDORA_ENGINE,error:document.getElementById('error').textContent}));
    if(!state.ready||errors.length||state.engine!==(force==='webgl2'?'WebGL2':'WebGPU'))throw Error(JSON.stringify({state,errors}));
    await page.keyboard.press('Digit6');
    await page.keyboard.press('KeyB');
    await page.locator('#species article').first().waitFor();
    console.log(state.engine+' startup, first frame, camera and species catalog passed');
    await page.evaluate(()=>window.__PANDORA_TEST_FREEZE=true);
    try{await page.screenshot({path:'pandora-smoke-'+force+'.png',timeout:15000})}catch(e){console.log('Optional screenshot unavailable: '+e.message)}
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
