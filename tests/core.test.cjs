const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context={window:{}};vm.createContext(context);
for(const file of ['data.js','core.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context);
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
  assert.deepEqual(counts,{cost:13,resilience:17,performance:15,security:20});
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
