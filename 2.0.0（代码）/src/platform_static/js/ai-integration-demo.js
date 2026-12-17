'use strict';
const el = id => document.getElementById(id);
const business = '/api/platform/nurture';
const api = business + '/ai-integration';
let tenant = '', task = null, execution = null, seenCall = null, busy = false;

async function request(path, body) {
  const response = await fetch(path, body === undefined ? {cache:'no-store'} : {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error?.message || '服务暂不可用');
    error.code = result.error?.code;
    throw error;
  }
  return result;
}

function scoped(path, view = false) {
  const query = new URLSearchParams({expected_tenant_id:tenant});
  if (view) query.set('view', 'ai-simulation');
  return path + '?' + query;
}

function clearRecords() {
  task = execution = seenCall = null;
  el('records').replaceChildren(new Option('暂无任务', ''));
  refresh();
}

function refresh() {
  for (const id of ['create', 'logout', 'reload']) el(id).disabled = busy;
  for (const id of ['tenant','records']) el(id).disabled = busy || el(id).options.length < 2;
  el('login').querySelector('button').disabled = busy;
  el('dispatch').disabled = busy || task?.status !== '待AI外呼' || !el('target').value;
  el('poll').disabled = busy || !execution || execution.status === 'settled';
  el('result').textContent = task ? [
    '测试线索：' + task.lead_code, '培育任务：' + task.id,
    '当前轮次：' + task.round_id, '当前状态：' + task.status,
    ...(execution ? ['本地执行 ID：' + execution.id] : []),
    ...(seenCall ? ['最近话单：' + seenCall.call_id + '｜归回 ' + seenCall.round_id +
      '｜' + seenCall.call_status + '｜' + seenCall.duration_seconds + ' 秒'] : []),
  ].join('\n') : '本租户暂无模拟线索';
}

async function run(action) {
  if (busy) return;
  busy = true; refresh();
  el('notice').dataset.error = 'false';
  el('notice').textContent = '';
  try { el('notice').textContent = (await action()) || ''; }
  catch (error) {
    if (['UNAUTHENTICATED','TENANT_CONTEXT_CHANGED','CONTEXT_REQUIRED','FORBIDDEN'].includes(error.code)) {
      clearRecords();
      el('workflow').hidden = true;
      el('login').hidden = false;
    }
    el('notice').textContent = error.message; el('notice').dataset.error = 'true';
  } finally { busy = false; refresh(); }
}

async function loadDetail(id) {
  const {task: row} = await request(scoped(business + '/tasks/' + encodeURIComponent(id), true));
  task = row;
  execution = row.ai_outbound_executions?.[row.round_id] || null;
  seenCall = (row.calls || []).filter(call => call.mode === 'local-simulation').at(-1) || null;
  el('records').value = id;
}

async function loadRecords(preferred) {
  const {items} = await request(scoped(business + '/tasks', true));
  clearRecords();
  if (!items.length) return;
  el('records').replaceChildren(...items.map(row => new Option(row.lead_code + ' · ' + row.status, row.id)));
  await loadDetail(items.some(row => row.id === preferred) ? preferred : items[0].id);
}

async function showSession(session, preferred) {
  if (!session.tenant || !['SUPER','ADMIN'].includes(session.user.role)) throw new Error('请使用有权租户的管理员账号。');
  tenant = session.tenant.id;
  el('tenant').replaceChildren(...session.tenants.map(row => new Option(row.name, row.id)));
  el('tenant').value = tenant;
  const catalog = await request(scoped(api + '/catalog'));
  el('target').replaceChildren(...catalog.tasks.map(item => {
    const scene = catalog.scenes.find(row => row.scene_id === item.scene_id);
    const option = new Option(scene.name + ' / ' + item.name, item.task_id);
    option.dataset.sceneId = item.scene_id;
    return option;
  }));
  await loadRecords(preferred);
  el('workflow').hidden = false;
  el('login').hidden = true;
}

el('login').addEventListener('submit', event => {
  event.preventDefault();
  run(async () => {
    const password = el('password').value;
    el('password').value = '';
    const signedIn = await request('/api/login', {username:el('username').value, password});
    const initial = signedIn.tenants[0];
    if (!initial) throw new Error('当前账号没有可用租户。');
    await request('/api/context', {platform:'cloud'});
    await showSession(await request('/api/context', {platform:'cloud', tenant_id:initial.id}));
    return '已加载模拟任务目录。';
  });
});
el('tenant').addEventListener('change', () => {
  const next = el('tenant').value;
  run(async () => {
    clearRecords();
    await showSession(await request('/api/context', {platform:'cloud', tenant_id:next}));
    return '已切换租户，列表已重新读取。';
  });
});
el('logout').addEventListener('click', () => run(async () => {
  await request('/api/logout', {});
  tenant = '';
  clearRecords();
  el('workflow').hidden = true;
  el('login').hidden = false;
  return '已退出。';
}));
el('reload').addEventListener('click', () => run(async () => {
  await loadRecords(task?.id);
  return '已从业务库刷新任务。';
}));
el('records').addEventListener('change', () => {
  const id = el('records').value;
  run(async () => {
    task = execution = seenCall = null;
    refresh();
    await loadDetail(id);
    return '已读取任务详情。';
  });
});
el('create').addEventListener('click', () => run(async () => {
  const receipt = await request(scoped(api + '/leads'), {});
  await loadRecords(receipt.nurture_task_id);
  return '已创建测试线索，没有使用真实客户数据。';
}));
el('dispatch').addEventListener('click', () => run(async () => {
  const option = el('target').selectedOptions[0];
  const id = task.id;
  await request(scoped(api + '/dispatch/' + encodeURIComponent(id)), {
    round_id:task.round_id, target_task_id:option.value, scene_id:option.dataset.sceneId,
    fixture:el('fixture').value
  });
  await loadRecords(id);
  return '模拟派发已登记，等待最终话单。';
}));
el('poll').addEventListener('click', () => run(async () => {
  const id = task.id;
  const {execution: result} = await request(scoped(api + '/poll/' + encodeURIComponent(id)),
    {round_id:execution.round_id, execution_id:execution.id});
  await loadRecords(id);
  if (result.status !== 'settled') return '话单未结束，请再查一次；当前轮次未推进。';
  return '最终话单已归回 ' + result.round_id + '，并完成本轮下发判定。';
}));
run(async () => {
  const session = await request('/api/session');
  if (session.authenticated && session.platform === 'cloud' && session.tenant)
    await showSession(session);
});
