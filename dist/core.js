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
  const createMock = (exam, now=Date.now(), random=Math.random) => {
    if(exam.questions.length!==65||exam.minutes!==130)throw new Error('A full mock requires 65 questions and 130 minutes.');
    return {id:globalThis.crypto?.randomUUID?.()||`${exam.id}-${now}-${random()}`,mode:'exam',strict:true,
      examId:exam.id,examName:`SAA-C03 ${exam.title.toLowerCase()}`,topic:'all',questions:prepare(exam.questions,random),
      answers:{},revealed:[],flags:[],startedAt:now,deadline:now+exam.minutes*60000,index:0};
  };
  const setAnswers = (session, questionId, answers, now=Date.now()) => {
    const q=session.questions.find(q=>q.id===questionId);
    if(!q||session.finishedAt!==undefined||remaining(session,now)===0||session.revealed.includes(questionId))return false;
    if(new Set(answers).size!==answers.length||answers.length>q.correct.length||answers.some(id=>!q.options.some(o=>o.id===id)))return false;
    session.answers[questionId]=[...answers];return true;
  };
  const grade = session => {
    const rows=session.questions.map(q=>({id:q.id,topic:q.topic,domain:q.domain,correct:correct(q,session.answers[q.id]||[]),answered:!!session.answers[q.id]?.length}));
    const total=rows.length, right=rows.filter(r=>r.correct).length, answered=rows.filter(r=>r.answered).length;
    return {rows,total,right,answered,percent:total?Math.round(right/total*100):0};
  };
  const formatTime = ms => {
    const seconds=Math.ceil(Math.max(0,ms)/1000); return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  };
  window.CloudSprintCore={shuffle,equal,correct,segments,prepare,remaining,createMock,setAnswers,grade,formatTime};
})();
