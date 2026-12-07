/* Expand authored constraint cases. No AI service is used at runtime. */
(() => {
  'use strict';
  const families=window.CloudSprintCatalog;
  const related={
    S03:['kms/latest/developerguide/keystore-external.html','cloudhsm/latest/userguide/introduction.html'],
    S04:['cognito/latest/developerguide/cognito-identity.html','singlesignon/latest/userguide/what-is.html'],
    S08:['config/latest/developerguide/WhatIsConfig.html','guardduty/latest/ug/what-is-guardduty.html','macie/latest/user/what-is-macie.html'],
    S11:['AmazonCloudFront/latest/DeveloperGuide/private-content-vpc-origins.html','AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html'],
    S14:['AmazonRDS/latest/UserGuide/rds-proxy.html'],
    R07:['amazondynamodb/latest/developerguide/GlobalTables.html'],
    R08:['filegateway/latest/files3/what-is-file-s3.html','storagegateway/latest/vgw/WhatIsStorageGateway.html'],
    P03:['amazondynamodb/latest/developerguide/DAX.html'],
    P11:['lambda/latest/dg/provisioned-concurrency.html','AmazonRDS/latest/UserGuide/rds-proxy.html'],
    C12:['AWSEC2/latest/UserGuide/ec2-reserved-instances.html']
  };
  const make=(family,variant)=>{
    const [constraint,answer,reason]=family.cases[variant];
    const winners=Array.isArray(answer)?answer:[answer];
    const indices=family.options.map((_,i)=>i);
    const selected=indices.filter(i=>winners.includes(i));
    for(const i of indices)if(!selected.includes(i)&&selected.length<(winners.length>1?5:4))selected.push(i);
    selected.sort((a,b)=>a-b);
    const options=selected.map((sourceIndex,i)=>{
      const [text,fit,tradeoff]=family.options[sourceIndex];
      const best=winners.includes(sourceIndex);
      return {id:String.fromCharCode(65+i),text,fit,tradeoff,
        why:`${fit} Trade-off: ${tradeoff} ${best?'This fits the deciding requirement:':'Compare that limitation with the deciding requirement:'} ${reason}`};
    });
    const correct=selected.filter(i=>winners.includes(i)).map(i=>String.fromCharCode(65+selected.indexOf(i)));
    const finalQuestion=winners.length>1?'Which TWO changes best complete this design?':'Which approach BEST meets these requirements?';
    return {
      id:`v2-${family.id}-${variant+1}`,family:family.id,revision:'2.0',topic:family.topic,domain:family.domain,title:family.title,
      stem:`<r>${family.context}</r> <g>${constraint}</g> <y>${finalQuestion}</y>`,
      options,correct,decision:reason,caveat:winners.map(i=>family.options[i][2]).join(' '),
      diagram:winners.length===1?family.options[winners[0]][3].split(' > '):['Stated missing controls',...winners.map(i=>family.options[i][3].split(' > ').slice(-1)[0]),'Both boundaries satisfied'],
      analysis:{g:reason,y:'Several options are valid AWS designs. Rank them against the stated interface, failure boundary, operating effort, and accepted trade-off.',r:'This context establishes the existing architecture and what may change. It is not automatically irrelevant; changing these assumptions can change the best answer.'},
      source:`https://docs.aws.amazon.com/${family.doc}`,
      references:(related[family.id]||[]).map(path=>`https://docs.aws.amazon.com/${path}`)
    };
  };
  window.CloudSprintBank={revision:'2.0',questions:families.map(f=>make(f,0)),families,make};
})();
