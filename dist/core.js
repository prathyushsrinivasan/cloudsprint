(() => {
  const shuffle = (items, random = Math.random) => {
    const result = [...items];
    for (let i=result.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [result[i],result[j]]=[result[j],result[i]]; }
    return result;
  };
  const equal = (a,b) => a.length === b.length && [...a].sort().every((item,i)=>item===[...b].sort()[i]);
  const correct = (question, answers=[]) => equal(question.correct, answers);
  const segments = stem => {
    const parts=[]; const pattern=/<([gyr])>([\s\S]*?)<\/\1>/g; let previous=0,match;
    while ((match=pattern.exec(stem))) {
      if(match.index>previous) parts.push({kind:'plain',text:stem.slice(previous,match.index)});
      parts.push({kind:match[1],text:match[2]}); previous=pattern.lastIndex;
    }
    if(previous<stem.length) parts.push({kind:'plain',text:stem.slice(previous)});
    return parts;
  };
  const prepare = (questions, random = Math.random) => shuffle(questions,random).map(question=>{
    const opts=shuffle(question.options,random);
    const newCorrect=[];
    const options=opts.map((option,i)=>{
      const id=String.fromCharCode(65+i);
      if(question.correct.includes(option.id)) newCorrect.push(id);
      return {...option,id};
    });
    return {...question,options,correct:newCorrect};
  });
  const remaining = (session, now=Date.now()) => session.deadline ? Math.max(0,session.deadline-now) : null;
  const grade = session => {
    const rows=session.questions.map(q=>({id:q.id,topic:q.topic,domain:q.domain,correct:correct(q,session.answers[q.id]||[]),answered:!!session.answers[q.id]?.length}));
    const total=rows.length, right=rows.filter(r=>r.correct).length, answered=rows.filter(r=>r.answered).length;
    return {rows,total,right,answered,percent:total?Math.round(right/total*100):0};
  };
  const formatTime = ms => {
    const seconds=Math.ceil(Math.max(0,ms)/1000); return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  };
  window.CloudSprintCore={shuffle,equal,correct,segments,prepare,remaining,grade,formatTime};
})();
