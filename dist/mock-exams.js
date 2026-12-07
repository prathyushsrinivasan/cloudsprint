(() => {
  'use strict';
  const B=window.CloudSprintBank;
  window.CloudSprintMocks={exams:Array.from({length:5},(_,i)=>({
    id:`saa-mock-${i+1}`,title:`Mock test ${i+1}`,minutes:130,
    description:i===0?'Core decisions; also used in topic practice.':'Changed constraints across the same decision families. Related concepts and alternatives recur.',
    questions:i===0?B.questions:B.families.map(f=>B.make(f,i))
  }))};
})();
