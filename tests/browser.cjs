const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const server=require('../scripts/serve.cjs');
const KEY='cloudsprint.saa.v1';
const read=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=`http://127.0.0.1:${server.address().port}`;
  const fallback=path.join(process.env.LOCALAPPDATA||'','ms-playwright/chromium-1228/chrome-win64/chrome.exe');
  const executable=fs.existsSync(chromium.executablePath())?undefined:fs.existsSync(fallback)?fallback:undefined;
  const browser=await chromium.launch({headless:true,...(executable?{executablePath:executable}:{})});
  const errors=[];const page=await browser.newPage({viewport:{width:1440,height:1100}});page.on('pageerror',e=>errors.push(e.message));
  fs.mkdirSync(path.join(__dirname,'../artifacts'),{recursive:true});
  const click=selector=>page.locator(selector).first().click();
  try{
    const response=await page.goto(url);assert.equal(response.status(),200);
    await page.locator('.topic-card').last().waitFor();assert.equal(await page.locator('.topic-card').count(),8);
    await page.screenshot({path:path.join(__dirname,'../artifacts/dashboard-desktop.png'),fullPage:true});
    await page.locator('#topic-search').fill('S3');assert.equal(await page.locator('.topic-card').count(),1);
    await page.locator('#topic-search').fill('');
    await page.selectOption('#session-count','5');await click('[data-action="start"]');
    let s=(await read(page)).active;assert.equal(s.questions.length,5);assert.equal(await page.locator('.question-stem mark').count(),0);
    let q=s.questions[0];for(const id of q.correct)await page.locator(`input[name="answer"][value="${id}"]`).check();
    await click('[data-action="reveal"]');assert.equal(await page.locator('.question-stem mark').count(),3);assert.equal(await page.locator('.explanation').count(),q.options.length);assert.ok(await page.locator('.review-heading h2').textContent().then(t=>t.includes('right')));
    await click('[data-action="bookmark"]');await click('[data-action="flag"]');await click('[data-action="save-exit"]');
    await page.reload();await click('[data-action="resume"]');assert.equal(await page.locator('.question-stem mark').count(),3);
    await click('[data-action="finish"]');await click('#dialog-confirm');await page.locator('.result-hero').waitFor();
    let state=await read(page);assert.equal(state.history[0].right,1);assert.equal(state.history[0].total,5);assert.equal(state.bookmarks.length,1);
    await click('[data-action="review-all"]');assert.equal(await page.locator('.question-stem mark').count(),3);await click('[data-action="back-results"]');
    await click('[data-nav="mistakes"]');assert.equal(await page.locator('.review-item').count(),4);
    await click('[data-nav="progress"]');assert.ok((await page.locator('.metric').first().textContent()).includes('20%'));
    await click('[data-nav="dashboard"]');await page.selectOption('#session-count','65');await click('[data-topic="security"]');
    s=(await read(page)).active;const multi=s.questions.findIndex(q=>q.correct.length>1);assert.ok(multi>=0);await click(`[data-jump="${multi}"]`);q=s.questions[multi];
    await page.locator(`input[value="${q.correct[0]}"]`).check();assert.equal(await page.locator('[data-action="reveal"]').isDisabled(),true);
    await page.locator(`input[value="${q.correct[1]}"]`).check();await click('[data-action="reveal"]');
    assert.equal(await page.locator('.correct-answer').count(),2);
    await page.screenshot({path:path.join(__dirname,'../artifacts/solution-desktop.png'),fullPage:true});
    await click('[data-action="save-exit"]');await click('[data-action="discard"]');await click('#dialog-confirm');await page.locator('.resume-banner').waitFor({state:'detached'});
    await click('[data-mode="timed"]');await page.selectOption('#session-count','5');await page.selectOption('#session-pace','1');await click('[data-action="start"]');
    s=(await read(page)).active;assert.equal(s.mode,'timed');assert.equal(s.deadline-s.startedAt,5*60000);assert.equal(await page.locator('[data-action="reveal"]').count(),1);
    await click('[data-action="save-exit"]');await click('[data-action="discard"]');await click('#dialog-confirm');await page.locator('.resume-banner').waitFor({state:'detached'});
    await click('[data-nav="exam"]');await click('[data-action="start-exam"]');s=(await read(page)).active;
    assert.equal(s.questions.length,65);assert.equal(s.deadline-s.startedAt,130*60000);assert.equal(await page.locator('[data-action="reveal"]').count(),0);assert.equal(await page.locator('.review-panel').count(),0);
    const deadline=s.deadline;await page.reload();await click('[data-action="resume"]');assert.equal((await read(page)).active.deadline,deadline);
    // Time travel verifies automatic submission after reload, without waiting 130 minutes.
    await page.evaluate(key=>{const state=JSON.parse(localStorage.getItem(key));state.active.deadline=Date.now()-1;localStorage.setItem(key,JSON.stringify(state));},KEY);
    await page.reload();await page.locator('.result-hero').waitFor();state=await read(page);assert.equal(state.active,null);assert.equal(state.lastResult.expired,true);assert.equal(state.lastResult.questions.length,65);
    await click('[data-nav="resources"]');assert.equal(await page.locator('.resource-card').count(),6);await click('[data-resource-filter="github"]');assert.equal(await page.locator('.resource-card').count(),3);
    assert.ok(await page.locator('a[href="https://github.com/brunopasqualini/cert-exam-simulator"]').count());
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});mobile.on('pageerror',e=>errors.push(e.message));
    await mobile.goto(url);await mobile.screenshot({path:path.join(__dirname,'../artifacts/dashboard-mobile.png'),fullPage:true});
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile dashboard overflow');
    await mobile.locator('[data-action="menu"]').click();assert.equal(await mobile.locator('.sidebar').evaluate(e=>e.classList.contains('open')),true);
    await mobile.locator('[data-nav="exam"]').click();await mobile.locator('[data-action="start-exam"]').click();
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile exam overflow');
    await mobile.screenshot({path:path.join(__dirname,'../artifacts/exam-mobile.png'),fullPage:true});
    // Narrow phone and intermediate tablet layouts must fit horizontally.
    for(const width of [360,768,1024]){await mobile.setViewportSize({width,height:900});await mobile.goto(url+'/#dashboard');assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`dashboard overflow at ${width}px`);}
    assert.deepEqual(errors,[]);process.stdout.write('Browser checks passed: practice, exact-set multi-answer scoring, highlights, bookmarks, flags, saved session reload, progress, exam answer locking, timer expiry, resources, and 360/390/768/1024px layouts.\n');
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{process.stderr.write(error.stack+'\n');server.close();process.exitCode=1;});
