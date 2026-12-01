const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:640,height:360}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  try{
    await page.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
    await page.waitForFunction(()=>window.__PANDORA_READY===true||document.getElementById('error').style.display==='grid',null,{timeout:90000});
    const state=await page.evaluate(()=>({ready:window.__PANDORA_READY===true,error:document.getElementById('error').textContent}));
    await page.screenshot({path:'pandora-smoke.png',timeout:60000});
    if(!state.ready||errors.length)throw Error(JSON.stringify({state,errors}));
    await page.keyboard.press('Digit6');
    await page.keyboard.press('KeyB');
    await page.locator('#species article').first().waitFor();
    console.log('WebGL2 startup, first frame, camera and species catalog passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
