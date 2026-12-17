// Illustrative reporting evidence only. Never write to business storage or invoke a supplier.
(() => {
  'use strict';
  const shift=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
  const sample=(today,ownAccount)=>{
    const from=shift(today,-7),to=shift(today,-1);
    const scopes=[
      {categoryId:'DEMO-NEW',categoryLabel:'新车咨询（模拟）',ruleId:'DEMO-R-N',ruleName:'新客培育（模拟）',ruleVersion:'1.1',batch:'DEMO-BATCH-01'},
      {categoryId:'DEMO-RETURN',categoryLabel:'意向复访（模拟）',ruleId:'DEMO-R-R',ruleName:'老客复访（模拟）',ruleVersion:'1.0',batch:'DEMO-BATCH-02'},
      {categoryId:'DEMO-NEW',categoryLabel:'新车咨询（模拟）',ruleId:'DEMO-R-N2',ruleName:'新客分轮跟进（模拟）',ruleVersion:'1.0',batch:'DEMO-BATCH-01'}
    ];
    scopes.push({...scopes[0],ruleVersion:'1.0',batch:'DEMO-BATCH-03'},
      {...scopes[2],batch:'DEMO-BATCH-04'}, {...scopes[0],ruleVersion:null,batch:'DEMO-BATCH-05'});
    const actors=ownAccount?[{accountId:ownAccount.id,actorName:'本人（模拟）'}]:[
      {accountId:'DEMO-SEAT-A',actorName:'模拟坐席 A'},
      {accountId:'DEMO-SEAT-B',actorName:'模拟坐席 B'},
      {accountId:'DEMO-SEAT-C',actorName:'模拟坐席 C'}
    ];
    const records=[],receipts=[],calls=[],workRounds=[],delivery=[],seatDelivery=[];
    const seats=actors.map(actor=>({id:actor.accountId,accountId:actor.accountId,name:actor.actorName,enabled:true,bindingState:'已关联'}));
    const tasks=new Map();
    const at=(offset,hour)=>shift(from,offset)+'T'+hour+':00+08:00';
    const add=(num,offset,channel,worker=0,category=0,status='待办理',hour='09:00')=>{
      const taskId='DEMO-TASK-'+String(num).padStart(2,'0'),roundId=taskId+'-01';
      const actor=actors[worker%actors.length],scope=scopes[category],createdAt=at(offset,hour);
      const task={id:taskId,taskId,roundId,ownerId:actor.accountId,requiredMode:channel,taskStatus:status,createdAt,
        categoryId:scope.categoryId,category:scope.categoryLabel,skynet:{intakeId:'DEMO-IN-'+num,roundId,roundNumber:1,
          assignmentRuleId:scope.ruleId,assignmentRuleName:scope.ruleName,
          ...(scope.ruleVersion?{assignmentRuleVersion:scope.ruleVersion}:{}),processing:{method:channel},completedRounds:[]}};
      records.push(task);
      receipts.push({id:task.skynet.intakeId,receivedAt:createdAt,importBatchId:scope.batch,entryRoute:channel,
        entryStatus:status,entryRoundId:roundId});
      tasks.set(num,{task,scope,actor});
    };
    const dial=(num,suffix,channel,when,connected,talkSeconds,worker)=>{
      const {task,actor,scope}=tasks.get(num);
      calls.push({...scope,...(worker===undefined?actor:actors[worker%actors.length]),taskId:task.taskId,roundId:task.roundId,
        callId:'DEMO-CALL-'+num+'-'+suffix,mode:channel,at:when,connected,talkSeconds:talkSeconds??null});
    };
    const complete=(num,channel,when,result)=>{
      const {task,actor,scope}=tasks.get(num);
      const number=task.skynet.roundNumber;
      task.skynet.completedRounds.push({roundId:task.roundId,number,callMethod:channel,at:when,result});
      if(channel!=='AI 外呼')workRounds.push({...scope,...actor,taskId:task.taskId,roundId:task.roundId,num:number,method:channel,at:when});
    };
    const send=(num,when,outcomes,manual=true,type='')=>{
      const {task,scope,actor}=tasks.get(num),targets=outcomes.map((_,i)=>({type:'externalSystem',id:'DEMO-TARGET-'+(i+1),label:'模拟下发目标 '+(i+1)}));
      task.skynet.delivery={status:'已下发',roundId:task.roundId,taskId:task.taskId,trigger:manual?'manual':'automatic',sentAt:when,targets};
      if (type) {
        const round=task.skynet.completedRounds.find(r=>r.roundId===task.roundId);
        round.deliveryGate={outcome:'matched',type,typeRuleNumber:1};
        Object.assign(task.skynet.delivery,{type,typeRuleNumber:1,typeSource:'deliveryGate'});
      }
      for(const [i,[status,resultAt,retry]] of outcomes.entries()){
        const target=targets[i],row={taskId:task.taskId,roundId:task.roundId,sentAt:when,status,resultAt,
          targetKey:target.type+':'+target.id,target:target.label,requestId:'DEMO-REQ-'+num+'-'+(i+1)};
        if(retry){
          const ids={requestId:row.requestId,taskId:row.taskId,roundId:row.roundId,targetKey:row.targetKey};
          row.attempt=2;
          row.failures=[retry.failedAt];
          row.scenarioCalls=[
            {...ids,callId:row.requestId+'-FAILED-1',operation:'外部下发回执',status:'failed',at:retry.failedAt},
            {...ids,callId:row.requestId+'-RETRY-2',operation:'外部下发重试',status:'awaitingReceipt',at:retry.retriedAt}
          ];
        }
        delivery.push(row);
        if(manual)seatDelivery.push({...row,...scope,...actor});
      }
    };
    const wecom=(num,when,successAt)=>{
      const {task}=tasks.get(num),visitId='DEMO-VISIT-'+num;
      task.skynet.wecomEntries=[{roundId:task.roundId,at:when}];
      if(successAt)task.skynet.wecom={roundId:task.roundId,visitId,status:'待企微完成回包',firstPushedAt:successAt,
        handoff:{taskId:task.taskId,roundId:task.roundId,visitId}};
    };
    add(1,0,'人工外呼');dial(1,'A','人工外呼',at(0,'23:56'),false);
    dial(1,'B','人工外呼',at(1,'00:04'),true,75);complete(1,'人工外呼',at(1,'00:08'),'意向线索下发');
    send(1,at(1,'15:40'),[['accepted',at(2,'10:12')],['failed',at(2,'10:16')]],true,'intent');
    add(2,0,'预外呼',1,1,'待预外呼');dial(2,'A','预外呼',at(0,'10:20'),true,53);complete(2,'预外呼',at(0,'10:30'),'已回访');
    add(3,1,'企微培育',0,1,'待企微培育');wecom(3,at(1,'09:00'),at(2,'14:03'));
    complete(3,'企微培育',at(2,'17:03'),'已邀约到店');
    add(4,1,'不经培育直接下发',1,0,'已结束');send(4,at(1,'10:40'),[['accepted',at(1,'10:44')]],false);
    add(5,2,'人工外呼',1,1);dial(5,'A','人工外呼',at(2,'11:14'),true,31);complete(5,'人工外呼',at(2,'11:23'),'战败');
    send(5,at(2,'16:40'),[
      ['awaitingReceipt','',{failedAt:at(2,'17:10'),retriedAt:at(3,'09:00')}],
      ['unknown',at(3,'09:20')]
    ],true,'lowQuality');
    add(6,2,'AI 外呼',2,0,'待AI外呼');dial(6,'A','AI 外呼',at(2,'10:06'),false);
    dial(6,'B','AI 外呼',at(2,'13:09'),null);dial(6,'C','AI 外呼',at(2,'16:40'),true);complete(6,'AI 外呼',at(2,'16:47'),'AI 回访完成');
    add(7,4,'预外呼',2,1,'待预外呼');dial(7,'A','预外呼',at(4,'09:30'),null);
    dial(7,'B','预外呼',at(4,'13:20'),true);complete(7,'预外呼',at(4,'13:40'),'阶段性战败');
    add(8,4,'企微培育',2,0,'待企微培育');wecom(8,at(4,'09:00'),'');
    add(9,4,'人工外呼',0,1);dial(9,'A','人工外呼',at(4,'14:23'),false);
    add(10,5,'人工外呼',0,2);dial(10,'A','人工外呼',at(5,'10:23'),true,102,1);
    complete(10,'人工外呼',at(5,'10:26'),'意向线索下发');send(10,at(5,'12:35'),[['accepted',at(5,'12:50')]],true,'intent');
    add(11,5,'预外呼',1,0,'待预外呼');dial(11,'A','预外呼',at(5,'11:11'),false);
    add(12,6,'预外呼',2,1,'待预外呼');dial(12,'A','预外呼',at(6,'11:11'),true,88);
    complete(12,'预外呼',at(6,'11:25'),'有意向');send(12,at(6,'14:15'),[['accepted',at(6,'15:21')]],true,'lowQuality');
    add(13,6,'企微培育',1,1,'待企微培育');wecom(13,at(6,'09:00'),at(6,'12:02'));
    const intentLevels={1:'HIGH',2:'无意向',3:'高',5:'MID',6:'INVALID_NUM',10:'LOW',12:'HIGH'};
    for(const [num,level] of Object.entries(intentLevels))
      tasks.get(Number(num)).task.skynet.completedRounds.at(-1).intentLevel=level;
    // The first visit was completed by B. The next appointment now belongs to A.
    const revisit=tasks.get(2).task;
    Object.assign(revisit,{ownerId:actors[0].accountId,taskStatus:'下次回访',requiredMode:'人工外呼',
      roundId:revisit.taskId+'-02',nextAt:at(6,'16:30')});
    Object.assign(revisit.skynet,{roundId:revisit.roundId,roundNumber:2,processing:{method:'人工外呼',status:'下次回访'}});
    for(const num of [1,3,4,5,6,7,10,12])tasks.get(num).task.taskStatus='已结束';
    add(14,7,'人工外呼',1,0,'待办理','00:00');
    if(!ownAccount){
      add(15,7,'人工外呼',0,1,'待分配','00:00');
      tasks.get(15).task.ownerId='';
    }
    // These completed cohorts predate the seven-day activity report. Both
    // assignment rules draw from the same import batch and business category.
    function historicalTask(num,scopeIndex,start,contacts,acceptedDay){
      add(num,start,'人工外呼',0,scopeIndex);
      const {task}=tasks.get(num);
      for(const [index,[dayOffset,connected]] of contacts.entries()){
        const round=index+1;
        task.roundId=task.taskId+'-'+String(round).padStart(2,'0');
        Object.assign(task.skynet,{roundId:task.roundId,roundNumber:round});
        dial(num,'R'+round,'人工外呼',at(start+dayOffset,'10:00'),connected,connected?60:null);
        complete(num,'人工外呼',at(start+dayOffset,'10:10'),connected?'已接通并记录回访':'未接通，已登记回访');
      }
      if(acceptedDay!=null){
        const sentDay=start+contacts.at(-1)[0];
        send(num,at(sentDay,'14:00'),[['accepted',at(start+acceptedDay,'16:00')]]);
      }
      task.taskStatus='已结束';
    }
    historicalTask(16,0,-14,[[0,false],[2,true]],3);
    historicalTask(17,0,-14,[[0,false],[1,false],[3,true]],8);
    historicalTask(18,0,-13,[],null);
    historicalTask(19,2,-14,[[0,true]],1);
    historicalTask(20,2,-13,[[0,false],[2,true]],null);
    historicalTask(21,2,-13,[[8,true]],9);
    historicalTask(22,3,-21,[[0,false],[2,true]],3);
    historicalTask(23,3,-21,[[0,false]],null);
    historicalTask(24,4,-15,[[0,true]],2);
    historicalTask(25,5,-22,[],null);
    return {from,to,snapshot:{records,receipts,seats,calls,workRounds},delivery,seatDelivery};
  };
  window.DNurtureReportMock=Object.freeze({sample});
})();
