const { chromium } = require('C:/Users/ghaith/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');

(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {if(message.type() === 'error') errors.push(message.text());});
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.project-card').count(),4,'Featured projects');
    assert.equal(await page.evaluate(() => document.fonts.check('500 16px Manrope')),true,'Local font loads');
    await page.screenshot({path:path.join(__dirname,'portfolio-desktop.png')});
    for (const [filter,count] of [['frontend',5],['fullstack',4],['backend',1]]) {
      await page.locator(`[data-filter="${filter}"]`).click();
      assert.equal(await page.locator('.project-card').count(),count,filter);
      assert.equal(await page.locator(`[data-filter="${filter}"]`).getAttribute('aria-pressed'),'true');
    }
    await page.locator('[data-filter="all"]').click();
    await page.locator('#show-all').click();
    assert.equal(await page.locator('.project-card').count(),10,'All projects');
    const projectButtons = await page.locator('[data-project]').all();
    for (const button of projectButtons) {
      await button.click();
      assert.equal(await page.locator('#project-dialog').evaluate(el => el.open),true);
      assert.ok(await page.locator('#dialog-title').innerText());
      assert.ok(await page.locator('#dialog-content li').count());
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#project-dialog').evaluate(el => el.open),false);
      assert.equal(await button.evaluate(el => el === document.activeElement),true,'Focus restored');
    }
    await page.locator('#show-all').click();
    assert.equal(await page.locator('.project-card').count(),4);
    await page.locator('[data-project="aeon"]').click();
    await page.screenshot({path:path.join(__dirname,'portfolio-project-dialog.png')});
    await page.locator('.dialog-close').click();
    const missingAssets = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('img')];
      await Promise.all(imgs.map(img => img.decode().catch(() => {})));
      return imgs.filter(img => !img.naturalWidth).map(img => img.src);
    });
    assert.deepEqual(missingAssets,[],'All artwork and portraits load');
    for (const width of [320,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      const geometry = await page.evaluate(() => ({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(geometry.scroll <= geometry.width,`No horizontal overflow at ${width}: ${JSON.stringify(geometry)}`);
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator('.menu-toggle').click();
    assert.equal(await page.locator('#mobile-nav').isVisible(),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#mobile-nav').isVisible(),false);
    await page.locator('.menu-toggle').click();
    await page.locator('#mobile-nav a[href="#work"]').click();
    assert.equal(await page.locator('#mobile-nav').isVisible(),false);
    await page.screenshot({path:path.join(__dirname,'portfolio-mobile-work.png')});
    await page.locator('.wordmark').first().click();
    await page.screenshot({path:path.join(__dirname,'portfolio-mobile.png')});
    await page.locator('#copy-email').click();
    await page.locator('#toast.visible').waitFor({state:'visible',timeout:8000});
    assert.match(await page.locator('#toast').innerText(),/Email address copied|Please copy: ghaithsheibani@gmail.com/);
    await page.locator('#contact').screenshot({path:path.join(__dirname,'portfolio-mobile-contact.png')});
    const invalidLinks = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.hash.slice(1))).map(a=>a.href));
    assert.deepEqual(invalidLinks,[],'All section links have targets');
    assert.ok(fs.statSync(path.join(root,'assets/Ghaith_Sheibani_CV.pdf')).size > 400000);
    assert.deepEqual(errors,[],'No browser errors');
    console.log(JSON.stringify({passed:true,projects:10,filters:4,checkedWidths:[320,390,768,1024,1440],checks:['local assets','local font','all project dialogs','close and focus restore','mobile menu','copy email feedback','CV asset','anchor links','no browser errors'],screenshots:5},null,2));
  } finally {await browser.close();}
})().catch(error => {console.error(error);process.exitCode = 1;});
