(() => {
  'use strict';

  const business = '业务成效';
  const comparison = '分配规则效果对比';
  const cohortTime = '按北京时间的任务创建日选取任务，查看查询时已保存的结果。周期结束后完成的回访、收到的回执，也会更新这一批任务的结果。';
  const windowTime = '按北京时间的入培日筛选。入培日为第 1 天，观察到第 7 天结束，第 8 天零点起计入成熟任务。';
  const completedSource = 'skynet.completedRounds 与 lastRound，按任务内 roundId 去重。完成时间和方式优先取已保存轮次，缺少时读取对应回访记录。';
  const outcomeSource = '取最新完成轮次及对应正式回访的 intentLevelSnapshot，按任务、轮次、分类、字段与选项核对。旧回访优先读原生预置字段 field:intentionLevel，缺少该字段时读取本轮 intentLevel 的明确枚举值。';
  const callsSource = '已授权的本机或底座话单，按 taskId、roundId、callId 核对。接通看 connected，拨打时间取 at，方式取 mode。';
  const receiptSource = '取任务原提交的目标，通过 roundId、sentAt 和 targetKey 对应目标回执。内部接收状态为 received，外部受理状态为 accepted。原型使用本机模拟回执，生产外部受理量需要接收系统的回执。';
  const verifiedReceipt = '原下发凭据须匹配 taskId、deliveryRoundId、sentAt、targetKey 和原请求编号。内部目标收到 received 或外部目标收到 accepted，且回执时间有效并且不早于提交时间，视为该目标成功。';
  const deliveryTypeSource = '从原 skynet.delivery 和同轮已命中的下发规则核对 deliveryBusinessType，使用投影中的 sentAt、receipts 和 taskId。';
  const rateEdge = '分母为 0 或本次无法读取回执时，比例显示「—」，分母任务仍可核对。分母大于 0、回执来源可读且暂未确认任何成功目标时，显示 0%。';
  const coverageDefinitions = [
    ['B10','高意向','high','3 个高意向任务中，一个低质下发后获受理，一个意向下发尚待回执，一个尚未下发。高意向任务下发覆盖率为 1/3。'],
    ['B11','中意向','medium','2 个中意向任务中，一个正式下发后有两个目标受理，另一个尚未提交。中意向任务下发覆盖率为 1/2。'],
    ['B12','低意向','low','2 个低意向任务中，一个按意向下发并已受理，另一个尚未提交。低意向任务下发覆盖率为 1/2。'],
    ['B13','无意向','none','2 个明确记录「无意向」的任务，一个低质下发并收到成功回执，另一个尚未下发。无意向任务下发覆盖率为 1/2。'],
    ['B14','意向未确认','unknown','3 个意向未确认的入培任务，一个尚未回访，一个缺少等级，一个只有字母评级。若其中一个已有成功回执，本行覆盖率为 1/3。']
  ];
  function coverageMetric([id,level,key,example]) {
    const groupRule=key==='unknown'
      ? '纳入没有正式回访或最新完成轮次不能确认高、中、低、无意向的任务，含无效号码、等级缺失、不可识别或冲突的记录。'
      : '筛选最新完成轮次的 intent 为 '+key+' 的任务。';
    return {
      id,group:business,name:level+'任务下发覆盖率',
      meaning:level+'的入培任务中，截至查询时至少有一个下发目标确认接收或受理的比例。未提交的任务也在这一组的分母内。',
      example, source:outcomeSource+' '+verifiedReceipt,
      calculation:'分母从 B02 的入培任务中取数。'+groupRule+'分子取同组中 confirmedTargets 至少含一个目标的不同任务。按 taskId 去重，任务有多个成功目标也只计 1。',
      time:cohortTime,
      edge:(key==='unknown'?'明确选「无意向」的任务归 B13。':'')+'各下发业务类型的有效成功回执都可计入本组。'+rateEdge,
      acceptance:example+' 已提交尚待回执的任务计入所属等级的分母，收到第一个有效成功回执时分子才加 1。',
      ref:'js/nurture-report-dispatch-metrics.js:47',support:'部分有记录'
    };
  }
  function submissionMetric(id,label,type,example) {
    return {
      id,group:business,name:label+'任务成功率',
      meaning:'实际按「'+label+'」提交的任务中，有多少已有至少一个目标确认接收或受理。',
      example,source:deliveryTypeSource+' '+verifiedReceipt,
      calculation:'从所选创建期的任务中，筛选有有效原提交时间且 deliveryBusinessType 为 '+type+' 的任务，按 taskId 去重作为分母。分子为其中 confirmedTargets 至少含一个目标的任务数，同一任务多个成功目标和原请求重试均只计 1。',
      time:cohortTime,
      edge:'包括各种客户意向等级。待审批、尚未实际提交的任务不在分母。已下发但原提交时间缺失或无效的任务单列提示。已提交但待回执、待核或明确失败的任务留在分母。'+rateEdge,
      acceptance:example+' 接入直发和下发类型未确认的任务各单列数量。其他类型的成功不增加本行分子。',
      ref:'js/nurture-report-dispatch-metrics.js:48',support:'部分有记录'
    };
  }
  const rows = [
    {
      id:'B01', group:business, name:'培育任务数',
      meaning:'所选创建日期内，系统实际建立了多少个任务。接入后直接下发、尚待确定去向的任务也在内。',
      example:'收到 10 条来件，其中 2 条只关联原任务，其余各建 1 个任务，本指标为 8。',
      source:'从授权范围内的 records 取已建培育任务。读取 taskId、createdAt、categoryId，必要时使用原来件的 receivedAt。',
      calculation:'用创建日期选取任务，按 taskId 去重。合计取全部入选任务，分类行按二级分类汇总。',
      time:cohortTime, edge:'缺创建时间时取原来件接收日。两者都没有时无法归入查询周期。',
      acceptance:'同一任务有 3 轮回访只计 1 个。单独一条接入直发且已建任务，培育任务数加 1，进入培育数加 0。',
      ref:'js/nurture-task-report.js:353', support:'原型有记录'
    },
    {
      id:'B02', group:business, name:'进入培育数',
      meaning:'这批任务中，有多少确实进入过人工、预外呼、AI 或企微培育。多数成效占比用它作分母。',
      example:'8 个已建任务中，6 个进入培育，1 个直接下发，1 个去向待核，进入培育数为 6。',
      source:'原来件 trace 中的培育策略动作及任务状态，另读取已完成轮次、实际话单、企微进入或成功推送记录。',
      calculation:'在 B01 中统计 entryDay 有值的不同 taskId。先识别接入直发，再以命中的培育策略及建任务日确认入培。',
      time:cohortTime, edge:'旧任务缺少接入策略记录时，取最早可核实培育动作日代替入培日，日期可能偏晚。无此类凭据的任务不计。',
      acceptance:'只有一张已关联话单的旧任务可以确认入培。明确接入直发的任务即使已收到成功回执，仍不计入培育分母。',
      ref:'js/nurture-task-report.js:158', support:'部分有记录'
    },
    {
      id:'B03', group:business, name:'已回访任务数／占比',
      meaning:'看进入培育的任务中，有多少已完成至少一次回访。',
      example:'10 个入培任务中，6 个完成过回访，其中一人回访了 3 轮，仍显示 6/10，60.00%。',
      source:completedSource, calculation:'分子为 B02 中有完成轮次的任务数。分母为 B02，每个任务各计一次。',
      time:cohortTime, edge:'已拨号、已保存草稿或已推送企微移交包，均须等到轮次完成才能计入。没有入培任务时显示 —。',
      acceptance:'同任务同轮同时出现在 completedRounds 和 lastRound 中，分子只加 1。多轮也只增加一个已回访任务。',
      ref:'js/nurture-task-report.js:366', support:'原型有记录'
    },
    {
      id:'B04', group:business, name:'首访未完成',
      meaning:'已进入培育、仍然找不到已完成回访的任务。这份名单用于追首访。',
      example:'10 个入培任务中 6 个已完成回访，剩余 4 个列入首访未完成。',
      source:completedSource, calculation:'对 B02 的任务按 taskId 计数，条件为没有 latestRound。B03 的分子与 B04 合计为 B02。',
      time:cohortTime, edge:'接通过电话但尚未完成回访的任务仍在名单中。直发任务不进入这份名单。',
      acceptance:'一个已拨号的任务首次正式完成回访后，B04 减 1，B03 的分子加 1。',
      ref:'js/nurture-task-report.js:372', support:'原型有记录'
    },
    {
      id:'B05', group:business, name:'已回访待判定',
      meaning:'已经回访，但最新一轮还缺意向或战败判定。打开名单可按回访方式、缺失原因查找。',
      example:'3 个任务分别只缺意向、只缺战败、两项均缺，名单共 3 个，每项原因各 1 个。',
      source:outcomeSource+' 战败判定单独读取该轮正式回访结果，按 B09 认定。',
      calculation:'取 B03 分子中 intent 或 loss 至少一项缺失的不同任务。三个原因互斥，合计等于名单任务数。',
      time:cohortTime, edge:'新轮次缺判定时不借用上一轮。战败已确认但意向缺失的任务仍在待判名单中，也可进入战败分子。',
      acceptance:'同一批有两项待查任务。甲已入培且尚未首访，乙已回访且意向和战败都缺判定。首访未完成名单列甲，已回访待判定名单列乙，两份名单各 1 个任务。',
      ref:'js/nurture-task-report.js:373', support:'部分有记录'
    },
    {
      id:'B06', group:business, name:'意向判定覆盖率',
      meaning:'已完成回访的任务里，有多少能从最新轮次读到明确的意向判定。这个比例能帮助运营判断高意向占比的数据是否够用。',
      example:'8 个任务完成过回访，最新轮次中 4 个明确为高意向、2 个明确为其他、2 个待判，覆盖率为 6/8，75.00%。',
      source:outcomeSource+' 原生填写字段 intentionLevel 或引用 INTENT_LEVEL 字典的填写字段均可提供所选意向。',
      calculation:'分子为最新回访确认高、中、低或无意向的不同任务数，分母为 B03 的已回访任务数。分别保留四种原意向。',
      time:cohortTime, edge:'有回访但全部缺意向判定时显示 0/n。没有已回访任务时显示 —。',
      acceptance:'最新回访分别选 HIGH、MID、LOW、NO_INTENT、INVALID_NUM 的 5 个任务，覆盖率为 4/5。无效号码保留原值并列待判；只有字母评级 H 也待判。',
      ref:'js/nurture-task-report.js:367', support:'部分有记录'
    },
    {
      id:'B07', group:business, name:'高意向占比',
      meaning:'这批入培任务中，最新完成回访明确判定为高意向的任务占多少。结合旁边的意向判定覆盖率解读。',
      example:'10 个入培任务中，3 个明确高意向、2 个明确其他，其余尚无判定，高意向占比为 3/10，30.00%。',
      source:outcomeSource+' 确认高意向的值为 HIGH、高、高意向。回访结果和话单接通状态单独记录。',
      calculation:'分子为最新完成轮次意向等级明确为高的不同任务数，分母为全部 B02。低、中、无意向不计入高意向分子。',
      time:cohortTime, edge:'没有任务能确认意向时显示 —。已有任务明确判为非高意向，且没有任务确认高意向时，显示 0%。',
      acceptance:'上一轮 HIGH、最新轮 LOW 时，明细显示低意向。H、A 或回访文字「有意向」单独出现时，均不能确认高意向。',
      ref:'js/nurture-task-report.js:42', support:'部分有记录'
    },
    {
      id:'B08', group:business, name:'下发占比',
      meaning:'这批入培任务中，有多少至少收到过一个目标的成功回执。',
      example:'5 个入培任务中，有 1 个任务发给两家门店且都成功，另 1 个任务仍待回执，下发占比为 1/5，20.00%。',
      source:receiptSource+' '+verifiedReceipt, calculation:'分子为 B02 中 confirmedTargets 含至少一个目标的不同 taskId，分母为 B02。同一范围内 B10 至 B14 五个意向分组的成功任务数相加，等于本项分子。',
      time:cohortTime, edge:'提交待回执、回执待核和明确失败均不增加成功分子。回执来源本次读取失败时显示 —。',
      acceptance:'一单两个目标，一个成功、一个失败，按任务算成功 1 个。接入直发成功 1 个也不进入本指标。',
      ref:'js/nurture-report-delivery-tracking.js:44', support:'部分有记录'
    },
    {
      id:'B09', group:business, name:'战败占比',
      meaning:'这批入培任务中，最新完成轮次已明确判定为战败的任务占多少。',
      example:'10 个入培任务中，2 个最新回访结果是「战败」，1 个是「阶段性战败」，战败占比为 3/10，30.00%。',
      source:'查最新完成轮次的 result，缺失时取按原任务和轮次关联的正式回访结果。同时存在时核对两处是否给出一致的战败判定。',
      calculation:'回访结果为「战败」或「阶段性战败」时任务进入分子，其他可识别的正式业务结果判为非战败。按 taskId 去重后除以 B02。',
      time:cohortTime, edge:'所有方式共用回访结果口径。缺值、未知自由文本、同轮结果给出相反判定时待核，不借前轮结果。全部缺判定或无入培任务时显示 —。',
      acceptance:'3 个任务分别在 AI 轮登记「阶段性战败」、人工轮登记「有意向」、企微轮填写「可能战败，待确认」。战败、非战败、未确认各 1 个。',
      ref:'js/nurture-task-report.js:32', support:'原型有记录'
    },
    ...coverageDefinitions.map(coverageMetric),
    submissionMetric('B15','意向下发','intent','2 个按意向下发提交的任务，一条低意向任务发给两家且一家受理，另一条高意向任务仍待回执。意向下发任务成功率为 1/2。'),
    submissionMetric('B16','低质线索下发','lowQuality','2 个按低质线索下发提交的任务，一条高意向任务获受理，另一条低意向任务所有目标均明确失败。低质线索下发任务成功率为 1/2。'),
    {
      id:'B17',group:business,name:'接入直发已提交任务数',
      meaning:'所选创建期内，走接入直发且已经完成原提交的任务数。页面单列这批任务，便于核对提交总量。',
      example:'一条接入后直接下发的任务有两个目标，计 1 个接入直发已提交任务。',
      source:deliveryTypeSource,calculation:'有有效原提交时间，且 deliveryBusinessType 为 direct，按 taskId 去重计数。',
      time:cohortTime,edge:'直发不进入培育覆盖率的分母，也不并入意向下发、低质线索下发的成功率。回执来源不可读时仍可核对原提交数量。',
      acceptance:'同一批创建的任务中，1 条接入直发、1 条意向下发、1 条未提交，接入直发已提交任务数为 1。',
      ref:'js/nurture-report-delivery-tracking.js:170',support:'原型有记录'
    },
    {
      id:'B18',group:business,name:'下发类型未确认任务数',
      meaning:'已实际提交，但现有原下发记录无法确定业务类型的任务数。',
      example:'两个老任务已提交。甲只有兼容默认的“意向”字样，乙的原规则明确为低质线索下发。本行计甲 1 个。',
      source:deliveryTypeSource,calculation:'有有效原提交时间，且 deliveryBusinessType 为 unknown，按 taskId 去重计数。',
      time:cohortTime,edge:'可核对的原轮规则能补充历史业务类型。只有相互矛盾的类型凭据、未获佐证的旧默认值或缺失类型时，单列未确认。客户意向等级不能补出下发类型。整批回执不可读也不影响原提交归属。',
      acceptance:'两个任务均为低意向，一条按意向下发并已有原提交依据，一条已有原提交时间但类型无法核对。B15 分母为 1，本行计 1。',
      ref:'js/nurture-report-delivery-tracking.js:188',support:'部分有记录'
    },
    {
      id:'R01', group:comparison, name:'入培任务',
      meaning:'所选分类内，当前规则或绑定版本有多少任务实际开始培育。',
      example:'同一批次有 5 个任务，3 个已满 7 天、2 个仍在观察，这条规则的入培任务为 5。',
      source:'任务的 entryDay、category.value、原来件 importBatchId、skynet.assignmentRuleId。入培日期使用 B02 的来源。',
      calculation:'按入培日期选取并按 taskId 去重，按当前比较方式分组，以规则、实际绑定版本或同批次内的规则汇总。只计截至查询日已入培的任务。',
      time:windowTime, edge:'无可核实入培日的任务无法归入日期范围。缺少分类或规则时单列归属待确认。缺少来源批次的任务在跨批次视图标为「批次未记录」。',
      acceptance:'同任务两轮回访只计一个入培任务。同一规则跨多批次时，可查各批贡献的任务量。',
      ref:'js/nurture-report-rule-comparison.js:136', support:'部分有记录'
    },
    {
      id:'R02', group:comparison, name:'已满 7 天',
      meaning:'这条规则下，已有完整七天时间可观察成效的入培任务。用于计算下列三项七天比率。',
      example:'12 月 1 日入培的任务，12 月 7 日查询仍在观察，12 月 8 日零点起才计为已满 7 天。',
      source:'任务 entryDay 和查询时的北京时间自然日 asOfDay。',
      calculation:'在 R01 内按 taskId 去重，入培日北京时间零点加 7 天，小于或等于查询日零点的任务计入。',
      time:windowTime, edge:'按自然日计算。旧任务用首个可核实动作日代替入培日时，其成熟日期也随之顺延。',
      acceptance:'同日 00:10 与 23:50 入培的两条任务在同一个北京时间日期转为成熟。成熟后每个任务只计一次。',
      ref:'js/nurture-report-rule-comparison.js:41', support:'部分有记录'
    },
    {
      id:'R03', group:comparison, name:'观察中',
      meaning:'这条规则下，入培后仍在七天观察期内的任务。即便已接通、已回访，也要等观察期结束再比较成效。',
      example:'8 个入培任务中 5 个已满 7 天，另外 3 个显示观察中。',
      source:'R01 的入培任务及 R02 的成熟判定。',
      calculation:'R01 中 mature 为 false 的不同任务数。R01 等于 R02 加 R03。',
      time:windowTime, edge:'观察中的早期成功不提前进入首访、首次接通或下发成功率的分子和分母。',
      acceptance:'今天入培并成功下发的单个任务，今天入培任务和观察中各为 1，成熟任务为 0，三项比率均显示 —。',
      ref:'js/nurture-report-rule-comparison.js:164', support:'部分有记录'
    },
    {
      id:'R04', group:comparison, name:'7 天首访完成率',
      meaning:'已满 7 天的任务中，有多少在最初七天完成了首个可核实的回访。',
      example:'4 个成熟任务中 2 个在第 7 天结束前完成首访，1 个第 8 天才完成，1 个尚未完成，首访完成率为 2/4，50.00%。',
      source:completedSource+' 读取 roundId 和完成时间 at。',
      calculation:'各成熟任务先按有效完成时间升序找首轮，再判断该完成时间是否落在观察窗。分子按任务去重，分母为 R02。',
      time:windowTime, edge:'完成时间缺失的轮次在任务明细注明待核，因此旧历史只代表可核实首访。成熟任务为零时显示 —。',
      acceptance:'首访完成时间为第 7 天 23:59 时计入，第 8 天 00:00 时不计。同一任务窗内完成三轮只计 1 个。',
      ref:'js/nurture-report-rule-comparison.js:49', support:'原型有记录'
    },
    {
      id:'R05', group:comparison, name:'7 天已确认下发成功率',
      meaning:'已满 7 天的任务中，有多少在最初七天内提交下发，并在这七天内收到了至少一个目标的成功回执。',
      example:'4 个成熟任务中，1 个第 6 天提交、第 7 天受理，另 1 个第 7 天提交、第 8 天受理，指标为 1/4，25.00%。',
      source:receiptSource+' 进一步核对 taskId、原 deliveryRoundId、requestId、原提交 sentAt 和成功 resultAt。',
      calculation:'提交、回执均在窗口内且 resultAt 不早于 sentAt。任一合格目标即计该 taskId 一次，分母为 R02。',
      time:windowTime, edge:'回执来源不可读或没有成熟任务时显示 —。某目标缺原请求、时间倒置或仍待回执时，该目标无法确认成功。同一任务的其他目标若有窗内有效成功回执，任务仍计成功 1 个。',
      acceptance:'一单两个目标都成功，分子仍为 1。回执属于同任务其他轮次，或只有成功字样却没有原提交，分子不增加。',
      ref:'js/nurture-report-rule-comparison.js:63', support:'部分有记录'
    },
    {
      id:'R06', group:comparison, name:'7 天首次明确接通率',
      meaning:'已满 7 天的任务中，有多少在最初七天至少出现过一张明确接通的话单。',
      example:'4 个成熟任务中 2 个有明确接通话单，其中一人接通 3 次，首次明确接通率仍为 2/4，50.00%。',
      source:callsSource+' 人工、预外呼及独立 AI 外呼都可进入。预外呼转 AI 的同一通电话不重复计。',
      calculation:'筛选窗口内 connected === true 的话单，按发起时间取最早的明确接通记录。按 taskId 去重后除以 R02。',
      time:windowTime, edge:'判定窗使用话单发起时间。更早的话单结果未知时，使用后来有明确接通证据的一通。无法关联任务轮次的话单不计。',
      acceptance:'同一任务第一张话单未知、第二张明确接通，计 1 个接通任务，明细展示第二张。仅有回访字段「已接通」时不增加分子。',
      ref:'js/nurture-report-rule-comparison.js:72', support:'部分有记录'
    },
    {
      id:'R07', group:comparison, name:'有外呼任务数（逐轮）',
      meaning:'查看一条规则时，这一列显示每一轮实际打过电话的成熟任务数。',
      example:'同一任务第一轮打 3 通，第二轮打 1 通，两轮的有外呼任务数各加 1。',
      source:callsSource+' 轮号用已完成 roundId 对应的 num，或当前轮次 ID 和已保存的轮号。',
      calculation:'只取成熟任务及窗内有轮次、话单编号和有效发起时间的外呼。按任务、轮次序号去重，然后按轮次分别计数。',
      time:windowTime, edge:'无需接通才能计入。轮号缺失或冲突时列在「轮次序号待核」。同一任务可出现在多轮，逐轮相加可能大于成熟任务数。',
      acceptance:'同轮重复两张未接通话单，有外呼任务数为 1，首次明确接通任务数为 0。',
      ref:'js/nurture-report-rule-comparison.js:227', support:'部分有记录'
    },
    {
      id:'R08', group:comparison, name:'首次明确接通任务数（逐轮）',
      meaning:'这一轮首次接通了多少个此前还没有明确接通记录的任务。',
      example:'甲在第一、二轮都接通，乙在第一轮未接通、第二轮接通，第一轮和第二轮各有 1 个首次明确接通任务。',
      source:callsSource+' 使用当前任务保存的轮次号和已完成轮次，不从轮次编号后缀反推轮号。',
      calculation:'每个成熟任务仅取窗口内发起时间最早的明确接通话单，归入该话单的轮次。每个有明确接通的任务只归一行。',
      time:windowTime, edge:'同一时刻不同轮次均有最早接通凭据，或轮号不明确时，计入「轮次序号待核」，总接通任务数仍保留。',
      acceptance:'同一时刻两轮均报明确接通时，待核行加 1，两个明确轮次行均不增加首次任务数。下钻可查原话单编号。',
      ref:'js/nurture-report-rule-comparison.js:88', support:'部分有记录'
    },
    {
      id:'R09', group:comparison, name:'占成熟任务比（逐轮首次接通）',
      meaning:'这一轮首次明确接通的任务，占这条规则全部成熟任务的多少，可据此看后续轮次又联系上多少任务。',
      example:'10 个成熟任务中有 4 个在第二轮拨打，其中 2 个第二轮才首次接通，本行显示 2/10，20.00%。',
      source:'同一比较行的 R08 逐轮首次明确接通任务数和 R02 成熟任务数。版本比较各自使用该版本下的成熟任务。',
      calculation:'分子为本行 R08，分母为整条规则的 R02，各轮使用同一分母。',
      time:windowTime, edge:'分母包括成熟但从未拨打的任务。含轮次待核行的各轮分子相加，应等于 R06 分子。显示百分比可能有四舍五入差异。',
      acceptance:'某轮有 5 个任务拨打、1 个首次接通，整条规则有 20 个成熟任务。本行显示 1/20，5.00%。',
      ref:'js/nurture-report-rule-comparison.js:293', support:'部分有记录'
    },
    {
      id:'R10', group:comparison, name:'归属待确认任务',
      meaning:'已知道何时入培，但缺少当前比较方式所需归属信息的任务。打开名单可以看到缺哪项。',
      example:'同一任务同时缺少批次和规则，只在待确认名单里列 1 行，注明这两项缺失。',
      source:'entryDay 以及 category.value、batch、rule.id。来源批次取原始来件的 importBatchId。',
      calculation:'不同规则、版本比较都把缺分类或分配规则的任务单列。同批次明细还要求原批次有记录，各清单均按 taskId 去重。',
      time:windowTime, edge:'缺版本而规则已知的任务在版本表内单列「版本未记录」。原入培日期也缺失时无法按日期选中。',
      acceptance:'3 个任务中，1 个归属完整，1 个只缺批次，1 个缺分类和规则。跨批次规则样本合计 2，归属待核 1。同批次明细样本合计 1，归属待核 2。',
      ref:'js/nurture-report-rule-comparison.js:152', support:'原型有记录'
    },
    {
      id:'R11', group:comparison, name:'同批次多规则比较范围',
      meaning:'在同一个二级分类、同一个来源批次内，按任务绑定的分配规则并排查看。当前标准手工导入为整批指定一条规则。',
      example:'演示批次中有 A、B 两条规则时会显示两行。正常导入某批只选 A，则该批只有 A 一行。',
      source:'二级分类取 category.value，批次取原始来件 importBatchId，规则取 skynet.assignmentRuleId。手工导入按一个已确认的规则 ID 和版本路由整批。',
      calculation:'先按二级分类 ID 与批次 ID 分组，再按规则 ID 汇总 R01 至 R09。各版本合计入对应规则行。可切换「同一规则的版本」查看版本构成。',
      time:windowTime, edge:'多个规则同批对照的现成样本来自模拟数据。不同批次分开显示，同一分类但不同来源批次不会被拼成同批对照。',
      acceptance:'同一分类下，批次甲只有 A，批次乙只有 B，应显示两个组各一行。模拟样本在同分类同批次内有 A、B 时才显示同组两行。',
      ref:'js/nurture-report-rule-comparison.js:113', support:'模拟对照样本'
    },
    {
      id:'R12',group:comparison,name:'不同规则的跨批次比较',
      meaning:'在同一二级分类内，对照不同分配规则的七天结果。展开来源批次可以查看各批任务量。',
      example:'规则甲来自批次 A 的 3 个成熟任务、批次 B 的 1 个成熟任务。其中 2 个在七天内成功下发，甲的成功率是 2/4。',
      source:'taskId、category.value、rule.id、entryDay 及原来件 importBatchId。按筛选后的任务范围统计。',
      calculation:'先按分类分组，再按稳定的规则 ID 汇总各批任务。比率用汇总后的成熟任务数计算。批次构成列含观察中任务。',
      time:windowTime,edge:'两条规则的批次、样本量及入培日期可能不同。结果用于复盘，不能单凭两行的比例判定规则导致差异。',
      acceptance:'同一规则在两批的成功结果分别为 1/1、1/3，规则行显示 2/4。选定批次 A 后只统计该批任务。',
      ref:'js/nurture-report-rule-comparison.js:103',support:'原型有记录'
    },
    {
      id:'R13',group:comparison,name:'同一规则的版本比较',
      meaning:'在同一分类、同一条分配规则内，对照任务实际使用的不同版本，核对入培日期、来源批次和逐轮首次接通。',
      example:'同一规则的 1.0 版有 3 个成熟任务，1.1 版有 5 个，另有 1 个老任务未留版本号，分成三行。',
      source:'取任务原绑定的 skynet.assignmentRuleId、skynet.assignmentRuleVersion，分类与入培日期、批次均来自同一任务。',
      calculation:'分类、规则 ID 相同后按原版本号分行，各行独立计算 R01 至 R09。已知版本按本组最早样本入培日排列，缺版本单列在后。',
      time:windowTime,edge:'样本日期展示实际入培范围，不代表版本启停时间。原版本信息缺失时，不用最新配置或创建日补填。',
      acceptance:'任务甲、乙同规则但分别绑定 1.0 和 1.1，任务丙缺版本。三行样本各 1。另一规则的 1.0 版另建一组。',
      ref:'js/nurture-report-rule-comparison.js:113',support:'部分有记录'
    }
  ];

  window.DNurtureMetricSections ||= {};
  window.DNurtureMetricSections.business = rows;
})();
