const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const server=require('../scripts/serve.cjs');
const KEY='cloudsprint.saa.v1';
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=`http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(path.join(__dirname,'../artifacts'),{recursive:true});
  const fallback=path.join(process.env.LOCALAPPDATA||'','ms-playwright/chromium-1228/chrome-win64/chrome.exe');
  const executable=fs.existsSync(chromium.executablePath())?undefined:fs.existsSync(fallback)?fallback:undefined;
  const browser=await chromium.launch({headless:true,...(executable?{executablePath:executable}:{})});
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const click=s=>page.locator(s).first().click();
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  const submit=async()=>{await click('[data-action="finish"]');await click('#dialog-confirm');await page.locator('.result-hero').waitFor();};
  try{
    await page.goto(url);await page.locator('.topic-card').last().waitFor();
    // Seed real scheduling state; verify the visible adaptive action overrides random selection.
    const due=await page.evaluate(key=>{
      const s=JSON.parse(localStorage.getItem(key)),qs=window.CloudSprintBank.questions;
      s.config.selection='random';const due=qs.slice(0,20).map(q=>q.id);
      for(const q of qs.slice(0,20))s.mastery[q.id]={correct:false,streak:0,lastAt:Date.now()-86400000,dueAt:Date.now()-1};
      for(const q of qs.slice(20,40))s.mastery[q.id]={correct:true,streak:4,lastAt:Date.now(),dueAt:Date.now()+86400000};
      localStorage.setItem(key,JSON.stringify(s));return due;
    },KEY);
    await page.reload();await click('[data-action="adaptive-start"]');
    let s=(await state()).active;assert.equal(s.questions.length,10);
    assert.ok(s.questions.filter(q=>due.includes(q.id)).length>=5);
    const unseen=await page.evaluate(()=>window.CloudSprintBank.questions.slice(40).map(q=>q.id));
    assert.ok(s.questions.filter(q=>unseen.includes(q.id)).length>=3);
    const first=s.questions[0];for(const id of first.correct)await page.locator(`input[name="answer"][value="${id}"]`).check();
    assert.equal(await page.locator('.architecture,.comparison').count(),0,'solutions hidden before reveal');
    await click('[data-action="reveal"]');
    assert.equal(await page.locator('.architecture').count(),1);assert.equal(await page.locator('.comparison tbody tr').count(),first.options.length);
    assert.ok((await page.locator('.decision-caveat').textContent()).includes(first.caveat));
    await page.screenshot({path:path.join(__dirname,'../artifacts/tradeoffs-desktop.png'),fullPage:true,animations:'disabled'});
    await click('[data-action="flag"]');await submit();
    const one=(await state()).lastResult;
    assert.equal((await state()).mastery[first.id].streak,0,'revealed answer does not establish retention');
    assert.equal((await state()).history[0].archived,true);
    const original=await page.evaluate(id=>window.CloudSprintArchive.get(id),one.id);
    assert.deepEqual(original,one);
    // Complete another session; the first full snapshot must remain accessible.
    await click('[data-action="review-all"]');await click('[data-action="back-results"]');
    await page.locator(`[data-question="${first.id}"]`).click();await click('[data-action="back-results"]');
    await click('[data-nav="dashboard"]');await page.selectOption('#session-count','5');await click('[data-action="start"]');await submit();
    assert.notEqual((await state()).lastResult.id,one.id);
    await page.reload();await click('[data-nav="progress"]');
    assert.equal(await page.locator('[data-attempt]').count(),2);
    await page.locator(`[data-attempt="${one.id}"]`).click();await click('[data-action="review-all"]');
    assert.equal(await page.locator('.question-stem').textContent(),one.questions[0].stem.replace(/<\/?[gyr]>/g,''));
    const persisted=await page.evaluate(id=>window.CloudSprintArchive.get(id),one.id);assert.deepEqual(persisted,original);
    // New content edits must not change an archived question's text, answer order, or reasoning.
    await page.evaluate(id=>{window.CloudSprintBank.questions.find(q=>q.id===id).stem='Changed live content';},one.questions[0].id);
    assert.deepEqual(await page.evaluate(id=>window.CloudSprintArchive.get(id),one.id),original);
    // Responsive visual review and historical list.
    await page.setViewportSize({width:390,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:path.join(__dirname,'../artifacts/tradeoffs-mobile.png'),fullPage:true,animations:'disabled'});
    await page.setViewportSize({width:1440,height:1000});await click('[data-nav="progress"]');
    await page.screenshot({path:path.join(__dirname,'../artifacts/attempt-history.png'),fullPage:true,animations:'disabled'});
    // Export includes full attempts rather than just the latest result.
    await click('[data-nav="settings"]');
    const [download]=await Promise.all([page.waitForEvent('download'),click('[data-action="export"]')]);
    const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(exported.archivedAttempts.length,2);
    // The archive is immutable even if write is called twice with the same attempt ID.
    await page.evaluate(async attempt=>{await window.CloudSprintArchive.write({...attempt,answers:{},flags:[]});},one);
    assert.deepEqual(await page.evaluate(id=>window.CloudSprintArchive.get(id),one.id),original);
    await click('[data-action="reset"]');await click('#dialog-confirm');await page.locator('.topic-card').last().waitFor();
    assert.equal((await state()).history.length,0);assert.equal((await page.evaluate(()=>window.CloudSprintArchive.all())).length,0);
    // Old workspace snapshots migrate without inventing missing historical answers.
    await page.evaluate(({key,attempt})=>{const s=JSON.parse(localStorage.getItem(key));s.lastResult=attempt;s.examResults={};s.history=[{id:attempt.id,name:'Legacy preserved review',total:10,right:1,percent:10,finishedAt:attempt.finishedAt,duration:1000},{id:'lost-old-review',name:'Earlier summary',total:5,right:3,percent:60,finishedAt:1,duration:1000}];localStorage.setItem(key,JSON.stringify(s));},{key:KEY,attempt:one});
    await page.reload();await click('[data-nav="progress"]');await page.locator(`[data-attempt="${one.id}"]`).waitFor();
    assert.equal(await page.locator('[data-attempt]').count(),1);assert.ok((await page.locator('.attempt-history').textContent()).includes('Summary only'));
    // Private-mode fallback still preserves immutable attempts.
    const fallbackContext=await browser.newContext();const fallbackPage=await fallbackContext.newPage();
    await fallbackPage.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined}));
    await fallbackPage.goto(url);await fallbackPage.locator('.topic-card').last().waitFor();
    await fallbackPage.evaluate(async attempt=>{await window.CloudSprintArchive.write(attempt);await window.CloudSprintArchive.write({...attempt,answers:{}});},one);
    assert.deepEqual(await fallbackPage.evaluate(id=>window.CloudSprintArchive.get(id),one.id),one);
    await fallbackContext.close();assert.deepEqual(errors,[]);
    process.stdout.write('Learning browser checks passed: adaptive scheduling, assisted answers, visual explanations, immutable full archives, older-attempt navigation, content revision independence, migration, export, reset, storage fallback, and mobile layout.\n');
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{process.stderr.write(error.stack+'\n');server.close();process.exitCode=1;});
