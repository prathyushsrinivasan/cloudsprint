const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context={window:{}};vm.createContext(context);
for(const file of ['data.js','mock-exams.js','core.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context);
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
