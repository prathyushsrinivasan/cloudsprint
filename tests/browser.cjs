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
  const errors=[];const context=await browser.newContext({viewport:{width:1440,height:1100}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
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
    await click('[data-nav="mistakes"]');assert.equal(await page.locator('.review-item').count(),5);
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
    await click('[data-nav="exam"]');assert.equal(await page.locator('.mock-card').count(),5);
    assert.equal(await page.locator('[data-action="start-exam"]:disabled').count(),5);
    await page.locator('#exam-rules').check();await click('[data-action="start-exam"]');s=(await read(page)).active;
    assert.equal(s.questions.length,65);assert.equal(s.deadline-s.startedAt,130*60000);assert.equal(await page.locator('[data-action="reveal"]').count(),0);assert.equal(await page.locator('.review-panel').count(),0);
    assert.equal(s.strict,true);assert.equal(await page.locator('[data-action="save-exit"]').count(),0);
    const deadline=s.deadline;await page.reload();await page.locator('.question-stem').waitFor();assert.equal((await read(page)).active.deadline,deadline);
    await click('[data-nav="resources"]');assert.equal(await page.locator('.question-stem').count(),1);assert.equal(await page.locator('.resource-card').count(),0);
    // Time travel verifies automatic submission after reload, without waiting 130 minutes.
    await page.evaluate(key=>{const state=JSON.parse(localStorage.getItem(key));state.active.deadline=Date.now()-1;localStorage.setItem(key,JSON.stringify(state));},KEY);
    await page.reload();await page.locator('.result-hero').waitFor();state=await read(page);assert.equal(state.active,null);assert.equal(state.lastResult.expired,true);assert.equal(state.lastResult.questions.length,65);
    // Exercise every other fixed form, exact-set results, and persisted per-form review.
    for(let form=2;form<=5;form++){
      await click('[data-nav="exam"]');await page.locator('#exam-rules').check();
      await click(`[data-action="start-exam"][data-exam-id="saa-mock-${form}"]`);
      s=(await read(page)).active;assert.equal(s.examId,`saa-mock-${form}`);assert.equal(s.questions.length,65);
      assert.ok(s.questions.every(q=>q.id.startsWith('v2-')&&q.id.endsWith(`-${form}`)));
      const counts={security:0,resilience:0,performance:0,cost:0};for(const item of s.questions)counts[item.domain]++;
      assert.deepEqual(counts,{security:20,resilience:17,performance:15,cost:13});
      q=s.questions[0];for(const id of q.correct)await page.locator(`input[name="answer"][value="${id}"]`).check();
      const partial=s.questions.findIndex((q,i)=>i>0&&q.correct.length>1);await click(`[data-jump="${partial}"]`);
      await page.locator(`input[name="answer"][value="${s.questions[partial].correct[0]}"]`).check();await click('[data-action="flag"]');
      const fixedDeadline=s.deadline,order=s.questions.map(q=>q.id);
      await page.reload();await page.locator('.question-stem').waitFor();
      let active=(await read(page)).active;assert.equal(active.deadline,fixedDeadline);assert.deepEqual(active.questions.map(q=>q.id),order);
      assert.equal(active.index,partial);assert.equal(active.answers[s.questions[partial].id].length,1);
      assert.equal(await page.locator('.question-stem mark,.review-panel,[data-action="reveal"]').count(),0);
      await page.evaluate(()=>{location.hash='bookmarks';});await page.waitForTimeout(50);
      assert.equal(await page.locator('.question-stem').count(),1);assert.equal(await page.locator('.review-panel').count(),0);
      await click('[data-action="finish"]');await page.locator('#confirm-dialog [value="cancel"]').click();assert.ok((await read(page)).active);
      await click('[data-action="finish"]');await click('#dialog-confirm');await page.locator('.result-hero').waitFor();
      state=await read(page);assert.equal(state.active,null);assert.equal(state.history[0].right,1);assert.equal(state.history[0].total,65);
      assert.equal(state.history[0].examId,`saa-mock-${form}`);assert.equal(state.examResults[`saa-mock-${form}`].id,s.id);
      assert.equal(await page.locator('.mock-domain-grid .domain-row').count(),4);
      await click('[data-action="review-all"]');assert.equal(await page.locator('.explanation').count(),q.options.length);
      await click('[data-action="back-results"]');
    }
    await click('[data-nav="exam"]');assert.equal(await page.locator('[data-action="review-exam"]').count(),5);
    await page.screenshot({path:path.join(__dirname,'../artifacts/mock-exams-desktop.png'),fullPage:true});
    await click('[data-action="review-exam"][data-exam-id="saa-mock-3"]');
    assert.ok((await page.locator('.intro-sub').textContent()).includes('mock test 3'));await click('[data-action="review-all"]');
    assert.equal(await page.locator('.question-stem').count(),1);
    // A second tab restores the same strict attempt and receives submission updates.
    await click('[data-nav="exam"]');await page.locator('#exam-rules').check();await click('[data-action="start-exam"][data-exam-id="saa-mock-2"]');
    s=(await read(page)).active;
    const sibling=await page.context().newPage();sibling.on('pageerror',e=>errors.push(e.message));await sibling.goto(url+'/#resources');
    await sibling.locator('.question-stem').waitFor();assert.equal((await read(sibling)).active.id,s.id);
    const first=s.questions[0];await sibling.locator(`input[name="answer"][value="${first.correct[0]}"]`).check();
    await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).active.answers[id]?.length,{key:KEY,id:first.id});
    await click('[data-action="finish"]');await click('#dialog-confirm');await sibling.locator('.result-hero').waitFor();
    assert.equal((await read(sibling)).active,null);await sibling.close();
    // Move wall time to the deadline without letting the interval fire: the answer handler must reject the late write itself.
    await page.clock.install();await click('[data-nav="exam"]');await page.locator('#exam-rules').check();await click('[data-action="start-exam"][data-exam-id="saa-mock-5"]');
    s=(await read(page)).active;await page.clock.setSystemTime(s.deadline);
    await page.evaluate(()=>{const input=document.querySelector('input[name="answer"]');input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));});
    await page.locator('.result-hero').waitFor();state=await read(page);assert.equal(state.lastResult.expired,true);
    assert.equal(Object.keys(state.lastResult.answers).length,0);assert.equal(state.lastResult.finishedAt,s.deadline);
    assert.equal(state.history[0].duration,130*60000);
    await click('[data-nav="resources"]');assert.equal(await page.locator('.resource-card').count(),6);await click('[data-resource-filter="github"]');assert.equal(await page.locator('.resource-card').count(),3);
    assert.ok(await page.locator('a[href="https://github.com/brunopasqualini/cert-exam-simulator"]').count());
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});mobile.on('pageerror',e=>errors.push(e.message));
    await mobile.goto(url);await mobile.screenshot({path:path.join(__dirname,'../artifacts/dashboard-mobile.png'),fullPage:true});
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile dashboard overflow');
    await mobile.locator('[data-action="menu"]').click();assert.equal(await mobile.locator('.sidebar').evaluate(e=>e.classList.contains('open')),true);
    await mobile.locator('[data-nav="exam"]').first().click();await mobile.locator('#exam-rules').check();await mobile.locator('[data-action="start-exam"]').first().click();
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile exam overflow');
    await mobile.screenshot({path:path.join(__dirname,'../artifacts/exam-mobile.png'),fullPage:true});
    await mobile.locator('[data-action="finish"]').first().click();await mobile.locator('#dialog-confirm').click();await mobile.locator('.result-hero').waitFor();
    // Narrow phone and intermediate tablet layouts must fit horizontally.
    for(const width of [360,768,1024]){await mobile.setViewportSize({width,height:900});await mobile.goto(url+'/#dashboard');assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`dashboard overflow at ${width}px`);}
    for(const width of [360,390,768,1024]){await mobile.setViewportSize({width,height:900});await mobile.goto(url+'/#exam');await mobile.locator('.mock-card').last().waitFor();assert.equal(await mobile.locator('.mock-card').count(),5);assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`mock selection overflow at ${width}px`);}
    await mobile.setViewportSize({width:390,height:844});await mobile.screenshot({path:path.join(__dirname,'../artifacts/mock-exams-mobile.png'),fullPage:true,animations:'disabled'});
    assert.deepEqual(errors,[]);process.stdout.write('Browser checks passed: topic practice, all five full mocks, rule acceptance, exact-set scoring, flags, answer locking, strict navigation, deadline and answer persistence, early submission and cancellation, automatic expiry, late-answer rejection, per-form reviews, two-tab synchronization, resources, and 360/390/768/1024px layouts.\n');
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{process.stderr.write(error.stack+'\n');server.close();process.exitCode=1;});
