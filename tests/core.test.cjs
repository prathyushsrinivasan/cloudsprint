const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context={window:{}};vm.createContext(context);
for(const file of ['catalog-security.js','catalog-resilience.js','catalog-performance.js','catalog-cost.js','data.js','mock-exams.js','core.js','learning.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context);
const {questions}=context.window.CloudSprintBank,C=context.window.CloudSprintCore;
test('65 unique questions follow AWS response formats and have complete analysis',()=>{
  assert.equal(questions.length,65);assert.equal(new Set(questions.map(q=>q.id)).size,65);
  const counts={};
  for(const q of questions){
    assert.equal(q.options.length,q.correct.length===1?4:5,q.id);
    assert.ok(q.correct.length>=1&&q.correct.length<=q.options.length,q.id);
    for(const id of q.correct)assert.ok(q.options.some(o=>o.id===id),q.id);
    for(const option of q.options){assert.ok(option.text.length>10,q.id);assert.ok(option.why.length>30,q.id);}
    for(const kind of ['g','y','r']){assert.ok(C.segments(q.stem).some(p=>p.kind===kind),q.id+kind);assert.ok(q.analysis[kind].length>20,q.id+kind);}
    assert.ok(!C.segments(q.stem).some(p=>/[<>]/.test(p.text)),q.id);
    assert.equal(new URL(q.source).hostname,'docs.aws.amazon.com');
    counts[q.domain]=(counts[q.domain]||0)+1;
  }
  assert.deepEqual(counts,{security:20,resilience:17,performance:15,cost:13});
  for(const topic of new Set(questions.map(q=>q.topic))){const items=questions.filter(q=>q.topic===topic);assert.ok(items.some(q=>q.correct.length===1),topic);assert.ok(items.some(q=>q.correct.length>1),topic+' needs multiple-response practice');}
});
test('randomized options preserve the correct text and explanations',()=>{
  for(let attempt=0;attempt<20;attempt++)for(const q of C.prepare(questions)){
    const original=questions.find(item=>item.id===q.id);
    assert.deepEqual(q.options.filter(o=>q.correct.includes(o.id)).map(o=>o.text).sort(),original.options.filter(o=>original.correct.includes(o.id)).map(o=>o.text).sort());
  }
});
test('multiple responses require the complete set and ignore selection order',()=>{
  const q=questions.find(q=>q.correct.length>1);
  assert.equal(C.correct(q,[...q.correct].reverse()),true);
  assert.equal(C.correct(q,q.correct.slice(0,1)),false);
  assert.equal(C.correct(q,[...q.correct,q.options.find(o=>!q.correct.includes(o.id)).id]),false);
  assert.equal(C.correct(q,[]),false);
});
test('grade counts unanswered questions as incorrect',()=>{
  const items=questions.slice(0,3),s={questions:items,answers:{[items[0].id]:items[0].correct,[items[1].id]:[items[1].options.find(o=>!items[1].correct.includes(o.id)).id]}};
  const g=C.grade(s);assert.equal(g.right,1);assert.equal(g.answered,2);assert.equal(g.total,3);assert.equal(g.percent,33);
});
test('timer uses a fixed deadline, clamps at zero, and formats long exams',()=>{
  assert.equal(C.remaining({deadline:10000},3000),7000);assert.equal(C.remaining({deadline:10000},11000),0);assert.equal(C.remaining({deadline:null}),null);
  assert.equal(C.formatTime(130*60000),'130:00');assert.equal(C.formatTime(1),'00:01');assert.equal(C.formatTime(0),'00:00');
});

const exams=context.window.CloudSprintMocks.exams;
test('five disjoint full mock forms contain 325 original questions with the intended blueprint',()=>{
  assert.equal(exams.length,5);
  const ids=new Set(),stems=new Set();
  for(const exam of exams){
    assert.equal(exam.questions.length,65,exam.id);assert.equal(exam.minutes,130);
    const counts={security:0,resilience:0,performance:0,cost:0};
    assert.ok(exam.questions.some(q=>q.correct.length>1),'multiple responses in '+exam.id);
    for(const q of exam.questions){
      assert.ok(!ids.has(q.id),'duplicate ID '+q.id);ids.add(q.id);
      const stem=C.segments(q.stem).map(p=>p.text).join('').trim().toLowerCase();
      assert.ok(!stems.has(stem),'duplicate scenario '+q.id);stems.add(stem);
      assert.ok(stem.length>90,q.id);assert.ok(Object.hasOwn(counts,q.domain),q.id);counts[q.domain]++;
      assert.ok(['compute','storage','databases','networking','security','resilience','serverless','costs'].includes(q.topic),q.id);
      assert.equal(q.options.length,q.correct.length===1?4:5,q.id);
      assert.equal(new Set(q.options.map(o=>o.text)).size,q.options.length,q.id);
      assert.equal(new Set(q.correct).size,q.correct.length,q.id);
      for(const id of q.correct)assert.ok(q.options.some(o=>o.id===id),q.id);
      for(const o of q.options){assert.ok(o.text.length>10,q.id);assert.ok(o.why.length>30,q.id);assert.ok(!o.text.includes('|')&&!o.why.includes('|'),q.id);}
      assert.ok(q.analysis.g.length>20&&q.analysis.y.length>20,q.id);
      assert.ok(!C.segments(q.stem).some(p=>/[<>]/.test(p.text)),q.id);
      assert.equal(new URL(q.source).hostname,'docs.aws.amazon.com',q.id);assert.ok(!q.source.includes('undefined'),q.id);
      if(q.correct.length>1)assert.match(stem,/two|2/,q.id);
    }
    assert.deepEqual(counts,{security:20,resilience:17,performance:15,cost:13});
  }
  assert.equal(ids.size,325);
});
test('mock construction fixes the complete form, shuffles safely, and grants exactly 130 minutes',()=>{
  for(const exam of exams){
    const s=C.createMock(exam,1000);
    assert.equal(s.strict,true);assert.equal(s.mode,'exam');assert.equal(s.examId,exam.id);
    assert.equal(s.deadline,1000+130*60000);assert.equal(s.questions.length,65);
    assert.deepEqual(s.questions.map(q=>q.id).sort(),exam.questions.map(q=>q.id).sort());
    for(const q of s.questions){const original=exam.questions.find(o=>o.id===q.id);assert.deepEqual(q.options.filter(o=>q.correct.includes(o.id)).map(o=>o.text).sort(),original.options.filter(o=>original.correct.includes(o.id)).map(o=>o.text).sort());}
    assert.equal(C.remaining(JSON.parse(JSON.stringify(s)),s.deadline-1),1);
  }
  assert.throws(()=>C.createMock({...exams[0],questions:[]},1000));
});
test('late and invalid answer writes cannot alter an attempt; exact-set grading applies to all forms',()=>{
  for(const exam of exams){
    const s=C.createMock(exam,1000),single=s.questions.find(q=>q.correct.length===1),multi=s.questions.find(q=>q.correct.length>1);
    assert.equal(C.setAnswers(s,single.id,single.correct,s.deadline-1),true);
    const original=JSON.stringify(s.answers);
    assert.equal(C.setAnswers(s,single.id,[],s.deadline),false);
    assert.equal(JSON.stringify(s.answers),original);
    assert.equal(C.setAnswers(s,multi.id,['Z'],1001),false);
    assert.equal(C.setAnswers(s,multi.id,[multi.correct[0],multi.correct[0]],1001),false);
    assert.equal(C.setAnswers(s,multi.id,multi.options.map(o=>o.id),1001),false);
    assert.equal(C.setAnswers(s,multi.id,multi.correct.slice(0,1),1001),true);
    assert.equal(C.correct(multi,s.answers[multi.id]),false);
    assert.equal(C.grade(s).right,1);assert.equal(C.grade(s).answered,2);
    for(const q of s.questions)assert.equal(C.setAnswers(s,q.id,q.correct,1001),true);
    assert.equal(C.grade(s).percent,100);
    s.finishedAt=1002;assert.equal(C.setAnswers(s,single.id,[],1003),false);
  }
});

const L=context.window.CloudSprintLearning;
test('retention requires unaided successes separated by time; solutions revealed in practice do not establish mastery',()=>{
  const now=1700000000000;
  let card=L.record(null,true,false,now);
  assert.equal(card.streak,1);assert.equal(card.dueAt,now+L.DAY);
  card=L.record(card,true,false,now+60000);assert.equal(card.streak,1);assert.equal(card.dueAt,now+L.DAY);
  card=L.record(card,true,false,now+L.DAY);assert.equal(card.streak,2);
  card=L.record(card,true,false,now+4*L.DAY);assert.equal(card.streak,3);assert.equal(L.status(card,now+4*L.DAY),'retained');
  card=L.record(card,true,true,now+5*L.DAY);assert.equal(card.streak,0);assert.equal(card.assisted,true);
  assert.equal(card.dueAt,now+5*L.DAY+600000);
  card=L.record(card,false,false,now+6*L.DAY);assert.equal(card.streak,0);assert.equal(card.correct,false);
});
test('adaptive selection mixes due reviews with unseen questions, respects topic pools, and avoids duplicate questions',()=>{
  const now=1700000000000,mastery={};
  for(const q of questions.slice(0,20))mastery[q.id]={correct:false,lastAt:now-L.DAY,dueAt:now-1000};
  for(const q of questions.slice(20,40))mastery[q.id]={correct:true,streak:4,lastAt:now,dueAt:now+L.DAY};
  const picked=L.select(questions,mastery,10,now,()=>0.5);
  assert.equal(picked.length,10);assert.equal(new Set(picked.map(q=>q.id)).size,10);
  assert.ok(picked.filter(q=>!mastery[q.id]).length>=3,'new material remains available despite review backlog');
  assert.ok(picked.filter(q=>mastery[q.id]?.dueAt<now).length>=5,'due reviews receive priority');
  const subset=questions.filter(q=>q.topic==='networking');
  assert.ok(L.select(subset,mastery,65,now).every(q=>q.topic==='networking'));
  assert.equal(L.select([],mastery,10,now).length,0);
});
test('content revision has substantive contexts, competing designs, accepted limitations, and visual review data',()=>{
  for(const q of exams.flatMap(e=>e.questions)){
    const text=C.segments(q.stem).map(s=>s.text).join(' ');
    assert.ok(text.split(/\s+/).length>=60,q.id+' context too short');
    assert.ok(!/brand palette|renovated office|root access key|public S3 bucket containing credentials/i.test(text+' '+q.options.map(o=>o.text).join(' ')),q.id+' implausible filler');
    assert.ok(q.decision.length>40&&q.caveat.length>30,q.id+' decision and trade-off');
    assert.ok(q.diagram.length>=2,q.id+' missing visual flow');
    for(const option of q.options)assert.ok(option.fit.length>20&&option.tradeoff.length>25,q.id+' comparison missing');
  }
  for(const family of context.window.CloudSprintBank.families){
    assert.equal(family.cases.length,5);
    assert.ok(new Set(family.cases.map(c=>JSON.stringify(c[1]))).size>=3,family.id+' cases should change the decision');
  }
});
