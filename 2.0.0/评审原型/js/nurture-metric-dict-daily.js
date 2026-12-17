(() => {
  'use strict';
  const group='任务日报与趋势';
  const local='原型有记录', external='依赖外部接入';
  const rows=[];
  function add(id,name,support,meaning,example,source,calculation,time,edge,acceptance,ref) {
    rows.push({id,group,name,support,meaning,example,source,calculation,time,edge,acceptance,ref});
  }
  add('T01','进入培育',local,
    '首次进入人工、预外呼、AI 或企微培育的任务数。用来判断当天接进了多少培育任务。',
    '一条上午进入 AI 外呼的任务，下午转人工，进入培育仍计 1 个任务。',
    'records.taskId、createdAt、skynet.intakeId 关联 skynetReceipts.id、receivedAt、trace。旧记录也读取已完成轮次、企微进入或推送凭据、首通话单。',
    '按任务 ID 去重。接入策略匹配培育方式及有效待办状态时记入。否则，取该任务最早可核对的培育动作。接入直接下发的任务排除。',
    '北京时间。优先用首次进入培育时的建任务日，其次用关联来件日。旧任务没有首次进入凭据时，归最早可核对的培育动作日。',
    '既无已确认去向又无培育动作的任务暂缺进入日。该项仍可计入建任务数。',
    '同日建 3 个任务，甲命中人工、乙直接下发、丙去向待核。当天进入培育为 1。丙次日首次有有效话单，次日进入培育为 1。',
    'js/nurture-task-report.js:101');
  add('T02','培育任务数',local,
    '当天创建的任务数。含接入后直接下发和去向待确认的任务。',
    '同一任务今天回访两轮，在创建日计 1 个任务。',
    '当前有权读取的 records.taskId、createdAt。创建时间缺失时，用 skynet.intakeId 关联原来件的 skynetReceipts.receivedAt。',
    '按 taskId 去重，每个有创建日期的任务计 1。同一客户确有两个不同任务 ID 时计 2。',
    '按创建日归入北京时间自然日。创建日期不可用时按原来件接收日归日。',
    '被清洗掉且未建任务的来件没有任务 ID。创建时间及原来件时间都缺失时无法计入指定日期。',
    '4 条来件中 1 条过滤、1 条进入培育、1 条直发、1 条已建任务但去向待核。当日培育任务数为 3。',
    'js/nurture-task-report.js:87');
  add('T03','回访次数',local,
    '当天正式完成的回访轮数，反映人工、预外呼、AI 和企微合计完成的回访工作量。',
    '同一任务上午完成第一轮，下午完成第二轮，当天计 2 次。',
    'records.skynet.completedRounds 和 lastRound 的 roundId、at。按 taskId、roundId 和已有 visitId 关联 followupHistory 中的 at 或 date。',
    '每个任务按已完成 roundId 去重。lastRound 与 completedRounds 中的同一轮计一次，同轮补录计一次。',
    '按轮次完成时间取北京时间自然日。缺少轮次时间时，使用能对上该轮的回访时间。',
    '正在通话、已暂存或仅有未完成回访的任务不增加完成轮数。缺少轮次编号或可用完成日的记录不入日报。',
    '甲完成 2 轮且末轮在两处重复保存，乙完成 1 轮，丙只存了草稿。当天回访次数为 3。',
    'js/nurture-task-report.js:47');

  const originalSend='records.skynet.delivery 的 status、roundId、sentAt、targets[].type 和 id。单目标旧记录也读取 target。';
  const receiptSource='原下发目标关联本机交接凭据。nurtureReportRows 返回 taskId、roundId、requestId、targetKey、sentAt、status 和 resultAt。';
  add('T04','提交下发总数',local,
    '当天已提交下发的目标数。同一任务发给几家接收方，就可有几个提交目标。',
    '一单向两个门店租户下发，其中一个门店承接三条线索，合计 2 个提交目标。',
    originalSend,
    '取已下发记录。在同一任务的原提交轮次内，按目标类型和目标 ID 去重，每个已知目标计 1。含直发，重试复用原请求。',
    '按原提交时间的北京时间日期统计。跨日回执或重试沿用原提交日。',
    '待申请、待审核或没有原提交时间的任务暂不计。原目标明细缺失时只统计能核对的目标。原型下发是本机模拟操作。',
    '甲发往 A、B 两个目标，向 A 重试一次。乙直接发往 C。三次原目标提交归在同一天，指标为 3。',
    'js/nurture-task-report.js:76');
  add('T05','下发成功数','部分有记录',
    '有成功回执的下发目标数。内部接收方确认已接收，外部应用确认已受理。',
    '一单发给两家接收方，目前只有一家确认接收，下发成功数为 1。',
    receiptSource,
    '按原任务、提交轮次、提交时间和目标匹配最新回执。每个当前状态为 received 或 accepted 的原目标计 1，含接入直发。',
    '按最新成功回执的北京时间日期归日。前一日提交、次日受理，成功数归次日。',
    '原型在本机模拟内部接收和外部受理。生产外部受理量需要应用回执。待回执或凭据不符都不会增加成功数。整批回执不可读时显示「—」。',
    '周一向 3 个目标提交。周二两个收到成功回执，第三个尚在等待。周一提交数为 3、成功数为 0，周二成功数为 2。',
    'js/skynet-delivery-records.js:103');
  add('T06','下发失败数','部分有记录',
    '最新回执明确失败的下发目标数，可用于核对哪些请求仍需处理。',
    '同一目标失败两次，若最新回执仍为失败，在最新失败回执日计 1 个目标。',
    receiptSource+' 历次失败事件保存在 failures 中。',
    '每个原请求目标取最新 status。仅 failed 进入本项，按目标计一次。原申请再次发送并进入 awaitingReceipt 后，重新查询时该目标退出失败数。',
    '按最新明确失败回执的北京时间日期归日。查询反映当时可读的最新状态，历史日期的失败数可能随重试变化。',
    '待回执、待核和缺少可用失败时间都不算明确失败。整批回执不可读时显示「—」。生产失败量需接入接收方的失败回执。',
    '两个原目标均明确失败，显示 2。随后其中一个按原请求重试、等待新回执，重新查询原失败日显示 1。',
    'js/nurture-task-report.js:241');

  const callsSource='本机 qualityCallAttempts、callRecords 和嵌入呼叫模块 CloudCallData.calls。按 taskId、roundId、callId 关联，按 callMode 或 callType 识别方式。';
  const callIdentity='在有权查询的培育任务和已知轮次内，按 taskId、roundId、callId 去重。';
  const channelFacts=[
    {first:7,label:'人工外呼',record:'人工外呼',support:local,
      operation:'坐席主动拨出的通话',origin:'人工话单的 callAt、startedAt 或原生拨号时间。',
      counted:'同一轮重新拨号，取得不同通话编号时另计一次。',
      outcome:'从原生话单 answered、明确的 connected 或 contact 判断客户是否接通。',
      exception:'坐席把回访填写为已接通，仍须有话单接通凭据才能计接通数。'},
    {first:10,label:'预外呼',record:'预外呼',support:local,
      operation:'系统安排的预外呼通话',origin:'预外呼话单的 callAt、startedAt 或原生拨号时间。',
      counted:'同一通预外呼转交给 AI，原预外呼计一次。',
      outcome:'从原生话单 answered、明确的 connected 或 contact 判断客户是否接通。',
      exception:'客户接通后即使转人工失败，也按话单中明确的客户接通结果统计。'},
    {first:13,label:'AI 外呼',record:'AI 外呼',support:local,
      operation:'独立发起的 AI 外呼通话',origin:'AI 话单的 callAt、startedAt 或 startTime。',
      counted:'具有 predictiveParentCallId 或 predictiveCallId 的记录属于已有预外呼转 AI，独立 AI 外呼次数不加数。',
      outcome:'按 statusDomain、rawStatusCode 或 aiCallStatus 规范化状态，取明确的已接通。没有原始状态码时可用布尔 connected。',
      exception:'伪接通按未接通处理。语音导航、状态未确认、通话后任务完成均不能证明客户接通。'}
  ];
  for (const ch of channelFacts) {
    const id=offset=>'T'+String(ch.first+offset).padStart(2,'0');
    const time='按原话单实际发起时间取北京时间自然日，跨午夜的通话归发起日。';
    const source=callsSource+ch.origin;
    const edge='缺任务或轮次关联、通话 ID 或有效发起时间时剔除。同一通话在不同来源的外呼方式冲突时剔除。报表读取原型已有话单。生产统计需同步相应话单。';
    add(id(0),ch.label+'次数',ch.support,
      '当天'+ch.operation+'有多少通。接通、未接通和结果未知均可计入拨打量。',
      ch.counted,source,callIdentity+'仅统计方式为'+ch.record+'且发起时间有效的话单。'+ch.counted,
      time,edge,
      '三条同方式记录中，前两条是同一任务、同一轮、同一通话编号，第三条是另一次实际呼出。次数为 2。',
      'js/integrate.js:642');
    add(id(1),ch.label+'接通数',ch.support,
      '当天'+ch.operation+'中，话单明确记录客户接通的通数。',
      ch.exception,source+ch.outcome,callIdentity+'在'+ch.label+'次数中，计 connected 为 true 的话单。',
      time,'接通结果缺失或同一话单在不同来源的接通状态冲突时仍保留拨打次数，接通数不加数。'+ch.exception,
      '4 通有效外呼中，2 通明确接通、1 通未接通、1 通未知。外呼次数为 4，接通数为 2。',
      'js/integrate.js:672');
    add(id(2),ch.label+'接通率',ch.support,
      '每拨出 100 通'+ch.label+'，其中有多少通明确接通客户。',
      '同一客户拨打两次、只接通一次，该客户的这两通对接通率贡献为 1/2。',
      source+ch.outcome,
      ch.label+'接通数 ÷ '+ch.label+'次数 × 100%。分子、分母均按任务、轮次、通话编号去重，周期合计用合计的通数相除。',
      time,'结果未知的话单仅计入分母。分母为零显示「—」。按日趋势中无有效外呼的日期没有可计算的比例。',
      '首日 1 通接通 1 通，次日 3 通接通 1 通。两日合计为 2 ÷ 4 = 50.00%。',
      'js/nurture-task-report.js:258');
  }

  add('T16','转企微培育次数',local,
    '首次进入企微培育的轮次数，表示已有多少轮任务交给企微流程。',
    '客户第一轮通过电话跟进，第二轮转企微，第二轮进入企微时计 1 次。',
    '原来件的 entryRoute、entryStatus、entryRoundId、receivedAt 及任务 createdAt。后续轮次读取 records.skynet.wecomEntries[].roundId、at。',
    '首轮接入后匹配企微培育且状态有效时记录一次进入事件。合并后续的 wecomEntries，每任务每轮去重，取该轮最早的有效进入时间。',
    '按首次进入该企微轮次的北京时间日期统计。',
    '该轮改派、重复推送移交包都不增加进入次数。只有发送记录而缺进入时间的历史轮次无法补算进入日。',
    '同一任务的第 2 轮进入企微后改派一次，第 4 轮又进入企微。查询包含两轮进入日期时合计为 2。',
    'js/nurture-task-report.js:94');
  add('T17','转交企微成功数',external,
    '企微移交包首次成功推送的轮数。客户回复和回访完成另有各自的办理记录。',
    '周一进入企微，周二移交包重试成功，周二计 1 次转交成功。',
    'skynet.wecom、followupHistory[].wecom 的 firstPushedAt 和 handoff 中的 taskId、roundId、visitId。也读取 skynet.scenarioCalls 的 operation、status、callId、externalId、at。',
    '移交包须对应本任务、本轮和回访编号。或场景调用明确记录本任务本轮的「转企微跟进 / 企微移交包推送」成功，并有调用编号与外部编号。两种凭据按任务和轮次合并，取首次成功。',
    '按本轮首次成功推送的北京时间日期统计，可晚于进入企微的日期。',
    '好友核验、单次失败、仅待推送均不增加成功数。原型可生成模拟移交记录，生产统计需要企微服务提供可关联的推送结果。',
    '两轮各尝试推送 2 次。甲先失败后成功，乙两次都失败。两轮合计转交成功 1 次。',
    'js/nurture-task-report.js:96');

  const sections=window.DNurtureMetricSections ||= {};
  sections.daily=rows;
})();
