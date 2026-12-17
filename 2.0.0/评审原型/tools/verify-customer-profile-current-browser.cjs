'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const entry = process.argv[2] ? new URL(process.argv[2]) : pathToFileURL(path.resolve(__dirname,'../index.html'));
if (entry.protocol !== 'file:' && !['127.0.0.1','localhost'].includes(entry.hostname)) {
  throw new Error('Use an isolated local prototype.');
}
const importName = '客户档案回归手工导入';
const incomingRequest = 'QA-客户档案接入回执';
const incomingName = '回归天网来件客户';
const incomingCode = 'QA-DIRECTORY-INCOMING';
const directName = '回归专用直接联系';
const foreignName = '其他租户同号码资料';
const referenceHeaders = ['序号','客户称呼','客户号码','导入批次','批次跟进状态','通话次数','最近联系','操作'];
const referenceSections = ['客户业务信息','培育任务记录','联系历史','导入与分配记录'];

async function signIn(page) {
  await page.locator('details.demo-login-shortcut > summary').click();
  await page.locator('#auth-demo-accounts').click();
  await page.locator('[data-fill-account="ACC-ADMIN-018"]').click();
  await page.locator('#auth-submit').click();
  const nav = page.locator('#area-nav');
  const scope = page.locator('[data-login-scope="TEN-NISSAN-HQ"]');
  await nav.or(scope).first().waitFor();
  if (await scope.isVisible()) await scope.click();
  await nav.waitFor();
}

async function importCustomers(page, frame) {
  assert.equal(await page.evaluate(() => DApp.openPage('PAGE-2204',{menuEntry:true})),true);
  const open = frame.getByRole('button',{name:'手工导入',exact:true});
  await open.waitFor();
  const ruleId = await page.evaluate(async () => {
    const context = DSession.context();
    const state = await DReview21.ensureState({reload:true});
    const categoryId = 'lead';
    const cleaning = {...DSkynetConfig.defaultCleaning(categoryId),onMatch:'stop',onMismatch:'stop',nurtureTemplateId:''};
    const result = DSkynetConfig.save(state,context,'rules',{categoryId,name:'客户档案回归分配规则',cleaning});
    if (!result.value || !DReview21.save(state)) throw new Error(result.error || 'Could not save the temporary allocation rule.');
    return result.value.id;
  });
  await open.click();
  const drawer = frame.locator('#customer-import');
  await drawer.locator('#customer-import-primary-type').selectOption('LEAD');
  await drawer.locator('#customer-import-business-type').selectOption('lead');
  await drawer.locator('#customer-batch-name').fill(importName);
  await drawer.getByRole('button',{name:'填入示例',exact:true}).click();
  await drawer.getByRole('button',{name:'预览校验',exact:true}).click();
  await drawer.getByText(/8 条名单已通过校验/).waitFor();
  await drawer.locator('[data-manual-batch-rule]').selectOption(ruleId);
  await drawer.getByRole('button',{name:'确认导入',exact:true}).click();
  await drawer.waitFor({state:'hidden'});
  await frame.getByText(importName,{exact:true}).waitFor();
  return ruleId;
}

async function seedIncomingReceipt(page, ruleId) {
  await page.waitForFunction(() => DReview21.state({reload:true})?.skynetReceipts?.some(receipt =>
    receipt.sourceApplicationId === 'MANUAL-BATCH' && receipt.trace?.some(step => step.nodeId === 'fields' && step.branch === 'valid')));
  return page.evaluate(async ({ruleId,incomingRequest,incomingName,incomingCode}) => {
    const context = DSession.context();
    const state = await DReview21.ensureState({reload:true});
    const accepted = state.skynetReceipts.find(receipt =>
      receipt.sourceApplicationId === 'MANUAL-BATCH' && receipt.trace?.some(step => step.nodeId === 'fields' && step.branch === 'valid'));
    const result = DSkynetIntake.start(state,context,{...accepted.values,categoryId:'lead',requestId:incomingRequest,
      originalKey:incomingCode,name:incomingName,phone:'13900007320',assignmentRuleId:ruleId});
    if (!result.receipt) throw new Error(result.error || 'Could not seed the temporary intake request.');
    const w = document.querySelector('iframe[data-native-module=cloud]').contentWindow;
    const processed = DSkynetIntake.process(state,context,result.receipt.id,w);
    if (!processed.receipt?.trace.some(step => step.nodeId === 'fields' && step.branch === 'valid') || !DReview21.save(state)) {
      throw new Error('Could not save the validated intake receipt.');
    }
    return processed.receipt.source;
  },{ruleId,incomingRequest,incomingName,incomingCode});
}

async function seedDirectoryHistory(page) {
  return page.evaluate(({importName,directName,foreignName}) => {
    const w = document.querySelector('iframe[data-native-module=cloud]').contentWindow;
    const current = w.AppState.get();
    const batchKey = 'customer-task-batches-v1';
    const batches = JSON.parse(w.localStorage.getItem(batchKey) || '[]');
    const batch = batches.find(row => row.name === importName);
    const customer = batch.rows[0];
    const foreignTenant = w.CloudCallData.tenants.find(row => row.tenantId !== current.tenantId && row.enterpriseId);
    if (!foreignTenant) throw new Error('No separate tenant fixture.');
    const original = {...customer,name:customer.name,calls:[],history:[]};
    const extra = Array.from({length:11},(_,i) => {
      const suffix = String(i+1).padStart(2,'0');
      return {id:'QA-CUSTOMER-HISTORY-'+suffix, name:'同号码历史批次 '+suffix,
        tenantId:current.tenantId,enterpriseId:current.enterpriseId,createdBy:current.accountId,
        businessType:batch.businessType,source:'manual',createdAt:'2026-11-26T09:'+suffix+':00+08:00',
        rows:[{...original,id:'QA-OLDER-ROW-'+suffix,externalDocumentId:'QA-OLDER-CODE-'+suffix,
          followup:i%2?'已联系':'待联系',ownerId:current.accountId,method:'人工外呼'}]};
    });
    const other = {...extra[0],id:'QA-FOREIGN-BATCH',name:foreignName,tenantId:foreignTenant.tenantId,
      enterpriseId:foreignTenant.enterpriseId,rows:[{...original,id:'QA-FOREIGN-ROW',name:foreignName}]};
    const pagination = {...extra[0],id:'QA-PAGINATION-BATCH',name:'客户档案分页样例',
      rows:Array.from({length:3},(_,i) => ({...original,id:'QA-PAGINATION-'+i,phone:'1390000734'+i,name:'分页客户 '+i}))};
    w.localStorage.setItem(batchKey,JSON.stringify([...batches,...extra,pagination,other]));

    const key = 'native-workbench-records-v1';
    const calls = JSON.parse(w.localStorage.getItem(key) || '[]');
    const call = (id,phone,name,position,tenantId=current.tenantId,enterpriseId=current.enterpriseId) => {
      const minute = String(position).padStart(2,'0');
      return {callId:id,tenantId,enterpriseId,customerPhone:phone,customerName:name,callee:phone,
        caller:'6001', callType:position===1?'预外呼':'人工外呼',direction:'呼出',
        accountId:current.accountId,agentName:'回归坐席',callSource:'NATIVE_WORKBENCH',
        recordedAt:'2026-12-08T12:'+minute+':00+08:00',ringingAt:'2026-12-08T12:'+minute+':00+08:00',
        endedAt:'2026-12-08T12:'+minute+':30+08:00',durationSeconds:position===2?null:30,
        customerAnswered:true,agentAnswered:true,agentDisposition:'预约回访',processingStatus:'已完成',
        recordingStatus:'未记录',externalDocumentId:'QA-NATIVE-CALL-'+position,businessType:batch.businessType};
    };
    const history = Array.from({length:11},(_,i) =>
      call('QA-CUSTOMER-CALL-'+(i+1),customer.phone,customer.name,i+1));
    const directPhone = '13900007319';
    calls.push(...history,call('QA-DIRECT-CALL',directPhone,directName,12),
      call('QA-FOREIGN-CALL',customer.phone,foreignName,13,foreignTenant.tenantId,foreignTenant.enterpriseId));
    w.localStorage.setItem(key,JSON.stringify(calls));

    return {customerName:customer.name,customerPhone:customer.phone,directPhone,externalCode:customer.externalDocumentId};
  },{importName,directName,foreignName});
}


async function seedNurtureArchive(page, fixture) {
  return page.evaluate(async ({customerPhone,customerName}) => {
    const c = DSession.context();
    const state = await DReview21.ensureState({reload:true});
    if (!DReview21.isLatest(state)) throw Error('培养任务夹具未进入可写隔离状态。');
    const {id:tenantId,tenant:{brandId}} = c.scope;
    const seat = state.seats.find(row => row.tenant === tenantId && row.enabled && row.bindingState === '已关联');
    const accepted = state.skynetReceipts.find(receipt => receipt.sourceApplicationId === 'MANUAL-BATCH' &&
      receipt.values?.phone === customerPhone && receipt.trace?.some(step => step.nodeId === 'fields' && step.branch === 'valid'));
    if (!accepted) throw Error('缺少当前客户真实导入快照。');
    const task = (key,stage,createdAt)=>{
      const id = 'QA-ARCHIVE-ITEM-'+key;
      const taskId = 'QA-ARCHIVE-TASK-'+key;
      const roundId = taskId+'-ROUND-'+(key==='OLD'?2:1);
      return {
        id,taskId,tenant:tenantId,brandId,name:customerName,phone:customerPhone,createdAt,
        originalKey:accepted.originalKey,categoryId:'lead',category:'新线索',
        ownerId:seat?.id || '',taskStatus:stage,roundId,followupHistory:[],
        requiredMode:'人工外呼',
        skynet:{roundId,intakeId:accepted.id,assignmentRuleId:'QA-RULE-ARCHIVE',
          assignmentRuleName:'归档原规则',assignmentRuleVersion:'1.2',
          roundNumber:key==='OLD'?2:1}
      };
    };
    const old = task('OLD','已结束','2026-12-08T09:00:00+08:00');
    const pending = task('PENDING','待下发审核','2026-12-08T11:00:00+08:00');
    const visit = (row,roundId,roundNumber,suffix,at,details,result) => ({
      taskId:row.taskId,roundId,roundNumber,visitId:row.taskId+'-VISIT-'+suffix,at,seat:seat?.id || '',
      operatorName:'原回访办理人',callMode:'人工外呼',result,note:'保存时的备注 '+suffix,
      details,detailFields:[['intentLevel','保存时的意向字段'],['intentCar','保存时的车系字段'],['intentStore','保存时的门店字段']]
    });
    const oldVisit = visit(old,old.taskId+'-ROUND-1',1,'OLD-1','2026-12-08T09:40:00+08:00',
      {intentLevel:'旧意向不能被回填',intentCar:'旧车系不能被回填',intentStore:'旧门店不能被回填'},'旧轮回访已保存');
    const latestVisit = visit(old,old.roundId,2,'OLD-2','2026-12-08T13:30:00+08:00',
      {intentLevel:'末次唯一意向',intentCar:'末次唯一车系'},'末次回访已保存');
    old.followupHistory = [oldVisit,latestVisit];
    old.followupCount = 2;
    old.followupDraft = {result:'不应进入档案的未保存草稿',at:'2026-12-08T15:00:00+08:00'};
    pending.followupHistory = [
      visit(pending,pending.roundId,1,'P-1','2026-12-08T11:10:00+08:00',{intentLevel:'待审回访一'},'同轮第一条正式回访'),
      visit(pending,pending.roundId,1,'P-2','2026-12-08T11:20:00+08:00',{intentLevel:'待审回访二'},'同轮第二条正式回访')
    ];
    pending.followupCount = 2;
    pending.skynet.delivery = {taskId:pending.taskId,roundId:pending.roundId,status:'待下发审核',
      target:{id:'QA-APP-PENDING',label:'待审核目标不能当作下发',type:'externalSystem'}};
    const peers = (DOrganization.deliveryPeers('outgoing',{includeInactive:true}) || [])
      .filter(peer=>peer.id!==tenantId && peer.brandId===brandId).slice(0,2);
    const targets = peers.length===2 ?
      peers.map((peer,index)=>({id:peer.id,type:'internalTenant',label:'接收方-'+String(index+1)})) :
      [{id:'QA-APP-DELIVERY',type:'externalSystem',label:'接收方-1'}];
    const sentAt = '2026-12-08T14:00:00+08:00';
    old.skynet.delivery = {
      taskId:old.taskId,roundId:old.roundId,status:'已下发',sentAt,trigger:'manual',simulated:true,
      modeLabel:'一发多',templateName:'保存时的原下发模板',templateVersion:'5.2',targets,
      mappedFields:{覆盖原线索用的汇总字段:'误用汇总值不应显示'},
      leads:[
        {localLeadCode:'逐条线索-甲',storeId:targets[0].id,storeName:'原门店甲',mappedFields:{回写字段:'逐条发送值甲'}},
        {localLeadCode:'逐条线索-乙',storeId:(targets[1] || targets[0]).id,storeName:'原门店乙',mappedFields:{回写字段:'逐条发送值乙'}}
      ]
    };
    const recipient = targets[0];
    const reference = [tenantId,old.taskId,old.roundId].map(encodeURIComponent).join('/') +
      (targets.length > 1 ? '/to/'+encodeURIComponent(recipient.id) : '');
    const evidenceTenant = recipient.type === 'internalTenant' ? recipient.id : tenantId;
    localStorage.setItem('d-contact-210-skynet-delivery-result-v1:'+
      encodeURIComponent(evidenceTenant)+':DL-'+reference,JSON.stringify({
        requestId:'REQ-'+reference,targetId:recipient.id,targetType:recipient.type,sentAt,
        senderTenantId:tenantId,taskId:old.taskId,roundId:old.roundId,
        status:recipient.type==='internalTenant'?'received':'accepted',
        attempt:1,receiptId:'QA-ARCHIVE-RECEIPT-1',resultAt:'2026-12-08T14:01:00+08:00'
      }));
    const wrongTenant = task('FOREIGN','待办理','2026-12-08T18:00:00+08:00');
    wrongTenant.tenant = peers[0]?.id || 'QA-ANOTHER-TENANT';
    const wrongBrand = task('OTHER-BRAND','待办理','2026-12-08T18:05:00+08:00');
    wrongBrand.brandId = 'QA-ANOTHER-BRAND';
    state.records.push(old,pending,wrongTenant,wrongBrand);
    if (!DReview21.save(state)) throw Error('培养任务夹具未保存。');
    const sent = DSkynetDeliveryRecords.list('sent');
    const ownSends = sent.rows.filter(row=>row.taskId===old.taskId);
    if (sent.error || ownSends.length!==targets.length ||
        !ownSends.some(row=>row.receiptId==='QA-ARCHIVE-RECEIPT-1'&&row.target.id===recipient.id)) {
      throw Error(sent.error || '下发回执原始记录未能关联测试任务。');
    }
    return {oldId:old.id,pendingId:pending.id,oldTaskId:old.taskId,oldRoundId:old.roundId,targets,reference,
      wrongTenant:wrongTenant.id,wrongBrand:wrongBrand.id};
  },fixture);
}

async function checkNurtureArchive(frame, detail, fixture) {
  const section = detail.locator('[data-profile-tasks]');
  await section.getByRole('heading',{name:'培育任务记录',exact:true}).waitFor();
  const facts = detail.locator('[data-profile-basics]');
  await facts.getByRole('heading',{name:'末次回访摘要',exact:true}).waitFor();
  const value = async label => {
    const dt = facts.getByText(label,{exact:true});
    return (await dt.locator('xpath=..').locator('dd').innerText()).trim();
  };
  assert.equal(await value('最后一次意向'),'末次唯一意向');
  assert.equal(await value('最后一次意向车系'),'末次唯一车系');
  assert.match(await value('最后一次回访时间'),/13:30:00/);
  assert.equal(await value('最后一次意向门店'),'未记录');
  assert.doesNotMatch(await facts.innerText(),/旧门店不能被回填|草稿/);

  const taskIds = await section.locator('[data-profile-task-id]').evaluateAll(cards=>cards.map(card=>card.dataset.profileTaskId));
  assert.deepEqual(taskIds,[fixture.pendingId,fixture.oldId]);
  for (const id of [fixture.wrongTenant,fixture.wrongBrand]) assert.ok(!taskIds.includes(id));
  const old = section.locator('[data-profile-task-id="'+fixture.oldId+'"]');
  const pending = section.locator('[data-profile-task-id="'+fixture.pendingId+'"]');
  for (const card of [old,pending]) {
    assert.match(await card.innerText(),/归档原规则.*1.2/);
    assert.match(await card.locator('[data-task-visit-count]').innerText(),/2/);
  }
  assert.match(await old.locator('[data-task-round-count]').innerText(),/2/);
  assert.match(await pending.locator('[data-task-round-count]').innerText(),/1/);
  assert.match(await old.locator('[data-task-send-state]').innerText(),/已下发/);
  assert.match(await pending.locator('[data-task-send-state]').innerText(),/待下发审核|待审核|未下发/);
  await old.locator('[data-profile-task-visits] > summary').click();
  const savedVisits = old.locator('[data-profile-task-visit]');
  assert.equal(await savedVisits.count(),2);
  assert.match(await savedVisits.first().innerText(),/末次回访已保存/);
  assert.match(await savedVisits.first().innerText(),/保存时的意向字段/);
  assert.match(await savedVisits.last().innerText(),/旧轮回访已保存/);
  assert.doesNotMatch(await old.innerText(),/不应进入档案的未保存草稿/);

  await old.locator('[data-profile-task-deliveries] > summary').click();
  const deliveries = old.locator('[data-profile-task-delivery]');
  assert.equal(await deliveries.count(),fixture.targets.length);
  const accepted = deliveries.filter({hasText:fixture.targets[0].label});
  assert.match(await accepted.innerText(),new RegExp(fixture.oldRoundId));
  assert.match(await accepted.innerText(),/保存时的原下发模板/);
  assert.match(await accepted.innerText(),/v5.2/);
  assert.match(await accepted.innerText(),/QA-ARCHIVE-RECEIPT-1/);
  assert.match(await accepted.innerText(),/原门店甲/);
  assert.match(await accepted.innerText(),/逐条发送值甲/);
  assert.doesNotMatch(await accepted.innerText(),/误用汇总值不应显示/);
  if (fixture.targets.length===2) {
    const second = deliveries.filter({hasText:fixture.targets[1].label});
    assert.match(await second.innerText(),/待接收/);
    assert.match(await second.innerText(),/原门店乙/);
    assert.match(await second.innerText(),/逐条发送值乙/);
    assert.doesNotMatch(await second.innerText(),/逐条发送值甲|QA-ARCHIVE-RECEIPT-1/);
  }
  await pending.locator('[data-profile-task-deliveries] > summary').click();
  assert.equal(await pending.locator('[data-profile-task-delivery]').count(),0);

  await old.getByRole('button',{name:'查看任务',exact:true}).click();
  const taskDrawer = frame.locator('#customer-profile-nurture-task');
  await taskDrawer.getByRole('heading',{name:'培育任务详情',exact:true}).waitFor();
  await taskDrawer.getByText(fixture.oldTaskId,{exact:true}).first().waitFor();
  await taskDrawer.getByText('QA-ARCHIVE-RECEIPT-1',{exact:true}).first().waitFor();
  assert.equal(await taskDrawer.locator('button').filter({hasText:/提交|确认下发|重呼/}).count(),0);
  await taskDrawer.getByRole('button',{name:'关闭',exact:true}).last().click();
  await taskDrawer.waitFor({state:'hidden'});
  assert.equal(await detail.isVisible(),true);
}

async function checkDirectory(page, frame, fixture, intakeSource, nurture) {
  assert.equal(await page.evaluate(() => DApp.openPage('PAGE-2203',{menuEntry:true})),true);
  const list = frame.locator('.customer-directory-page');
  await list.waitFor();
  await frame.getByRole('heading',{name:'客户档案',exact:true}).waitFor();
  const columns = await list.locator('thead th').allTextContents();
  assert.deepEqual(columns.map(text => text.replace(/[?？]/g,'').trim()),referenceHeaders);
  const query = list.getByRole('button',{name:'查询',exact:true});
  const reset = list.getByRole('button',{name:'重置',exact:true});
  const keyword = list.locator('#directory-keyword');
  const contact = list.locator('#directory-contact');
  const source = list.locator('#directory-source');
  const direct = list.getByRole('row').filter({hasText:directName});
  const imported = list.getByRole('row').filter({hasText:fixture.customerPhone});

  assert.equal(await list.locator('tbody tr').count(),10);
  await list.getByRole('button',{name:'下一页',exact:true}).click();
  await list.locator('tbody tr:first-child td:first-child').filter({hasText:/^11$/}).waitFor();
  await list.getByRole('button',{name:'上一页',exact:true}).click();
  await list.locator('tbody tr:first-child td:first-child').filter({hasText:/^1$/}).waitFor();

  await keyword.fill(incomingCode);
  await query.click();
  const incoming = list.getByRole('row').filter({hasText:incomingName});
  await incoming.waitFor();
  assert.equal(await list.locator('tbody tr').count(),1);
  await incoming.getByRole('button',{name:'查看档案',exact:true}).click();
  const intakeDetail = frame.locator('#customer-directory-detail');
  const intakeRow = intakeDetail.getByRole('row').filter({hasText:incomingRequest});
  await intakeRow.getByText(intakeSource,{exact:true}).waitFor();
  assert.match(await intakeRow.innerText(),new RegExp(incomingCode));
  await intakeDetail.locator('.layer-footer').getByRole('button',{name:'关闭',exact:true}).click();
  await reset.click();

  await source.selectOption({label:'直接联系'});
  await query.click();
  await direct.waitFor();
  assert.equal(await imported.count(),0);
  await contact.selectOption('uncalled');
  await query.click();
  await direct.waitFor({state:'hidden'});
  await reset.click();
  assert.equal(await contact.inputValue(),'');
  assert.equal(await source.inputValue(),'');

  await keyword.fill(fixture.externalCode);
  await source.selectOption({label:'客户导入'});
  await contact.selectOption('called');
  await query.click();
  await imported.waitFor();
  assert.equal(await list.locator('tbody tr').count(),1);
  const cells = (await imported.locator('td').allInnerTexts()).map(text => text.trim());
  assert.equal(cells[1],fixture.customerName);
  assert.equal(cells[2],fixture.customerPhone);
  assert.equal(cells[3],'12 批');
  assert.equal(cells[5],'11');
  assert.doesNotMatch(await list.innerText(),new RegExp(foreignName));

  await imported.getByRole('button',{name:'查看档案',exact:true}).click();
  const detail = frame.locator('#customer-directory-detail');
  await detail.waitFor();
  const sections = await detail.locator('.layer-body h3').allTextContents();
  assert.deepEqual(sections.map(text => text.replace(/\s+\d+\s*(次|条)\s*$/,'').trim()),referenceSections);
  await checkNurtureArchive(frame,detail,nurture);
  const summary = detail.locator('.customer-directory-summary');
  for (const term of ['所属租户','导入批次','通话次数','已记录通话时长','12','11']) {
    assert.match(await summary.innerText(),new RegExp(term));
  }
  const recent = detail.locator('.customer-directory-section').filter({has:frame.getByRole('heading',{name:/^联系历史/})}).first();
  const imports = detail.locator('.customer-directory-section').filter({has:frame.getByRole('heading',{name:/^导入与分配记录/})}).first();
  assert.equal(await recent.locator('tbody tr').count(),10);
  assert.equal(await imports.locator('tbody tr').count(),10);
  await imports.getByText(importName,{exact:true}).waitFor();
  assert.doesNotMatch(await detail.innerText(),new RegExp(foreignName));
  const callFilter = detail.getByLabel('筛选联系历史类型',{exact:true});
  await callFilter.selectOption('预外呼');
  assert.equal(await recent.locator('tbody tr').count(),1);
  await recent.getByRole('button',{name:'通话详情',exact:true}).click();
  const callDetail = frame.locator('#cloud-call-detail');
  await callDetail.getByText('QA-CUSTOMER-CALL-1',{exact:true}).first().waitFor();
  await callDetail.locator('.layer-footer').getByRole('button',{name:'关闭',exact:true}).click();
  assert.equal(await detail.isVisible(),true);
  await callFilter.selectOption('');
  await recent.getByRole('button',{name:'下一页',exact:true}).click();
  await imports.getByRole('button',{name:'下一页',exact:true}).click();
  assert.equal(await recent.locator('tbody tr').count(),1);
  assert.equal(await imports.locator('tbody tr').count(),2);
  await detail.locator('.layer-footer').getByRole('button',{name:'关闭',exact:true}).click();
  await imported.waitFor();
  assert.equal(await keyword.inputValue(),fixture.externalCode);
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const context = await browser.newContext({viewport:{width:1480,height:920}});
    await context.route('**/*',route => {
      const url = new URL(route.request().url());
      return ['blob:','data:'].includes(url.protocol) ||
        (entry.protocol==='file:' ? url.protocol==='file:' : url.origin===entry.origin) ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    await page.goto(entry.href);
    await signIn(page);
    const frame = page.frameLocator('iframe[data-native-module="cloud"]');
    const ruleId = await importCustomers(page,frame);
    const intakeSource = await seedIncomingReceipt(page,ruleId);
    const fixture = await seedDirectoryHistory(page);
    const nurture = await seedNurtureArchive(page,fixture);
    await checkDirectory(page,frame,fixture,intakeSource,nurture);
    assert.deepEqual(errors,[]);
    console.log('PASS: 1.1.1 customer-directory columns, filters, summary, linked original calls and imported batches, separate detail pagination, exact authorized tasks and latest one-visit summary, immutable round and per-recipient delivery, tenant scope');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode=1;
});
