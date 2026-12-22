const {chromium} = require('C:/Users/ghaith/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    await page.evaluate(()=>document.fonts.ready);
    for (const id of ['work','about','expertise']) {
      await page.locator('#'+id).screenshot({path:path.join(__dirname,'portfolio-'+id+'.png')});
    }
    console.log('Captured work, about, and expertise sections.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
