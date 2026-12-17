'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const copy = value => JSON.parse(JSON.stringify(value));
let passed = 0;

function storage() {
  const rows = new Map();
  return {getItem:key=>rows.get(key) ?? null, setItem:(key,value)=>rows.set(key,String(value))};
}

function harness() {
  const box = {console, localStorage:storage(), sessionStorage:storage()};
  box.window = box;
  vm.createContext(box);
  for (const file of ['base/js/nav.js', 'base/js/components/role-permissions.js',
    'base/mock/data.js', 'js/session-store.js', 'js/menu-layout.js']) {
    vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),box,{filename:file});
  }
  return {nav:box.DNav, session:box.DSession, box};
}

function menu(nav, pages) {
  const result = [];
  for (const area of nav.sidebar.areas(pages)) {
    const groups = nav.sidebar.sections(area,pages);
    assert(groups.length > 0,'visible tab must contain a menu: '+area);
    for (const group of groups) {
      assert(group.pages.length > 0,'visible group must contain a menu: '+area+'/'+group.label);
      for (const page of group.pages) result.push({id:page.id,area,group:group.label || '',name:page.name});
    }
  }
  const ids = result.map(row=>row.id);
  assert.equal(new Set(ids).size,ids.length,'each page has exactly one menu entry across all tabs');
  assert.deepEqual([...ids].sort(),Array.from(pages,page=>page.id).sort(),'all and only permitted menu pages are reachable');
  return result;
}

const location = row => [row.area,row.group,row.name].filter(Boolean).join(' → ');
function assertStable(nav, pages, baseline) {
  const expected = new Map(baseline.map(row=>[row.id,location(row)]));
  for (const row of menu(nav,pages)) assert.equal(location(row),expected.get(row.id),'stable menu path for '+row.id);
}
function test(name,run) {run();passed++;console.log('PASS '+name);}

const roles = [
  ['headquarters administrator','ACC-ADMIN-018','TEN-NISSAN-HQ','hq_admin'],
  ['store administrator','ACC-ADMIN-018','TEN-NISSAN-SH','store_admin'],
  ['headquarters operator','ACC-OPS-108','TEN-NISSAN-HQ','hq_ops'],
  ['store operator','ACC-OPS-066','TEN-NISSAN-SH','store_ops'],
  ['telephone seat','ACC-OPS-CHEN','TEN-NISSAN-HQ','hq_ops'],
  ['super administrator / Nissan','ACC-SUPER-001','TEN-NISSAN-HQ','super'],
  ['super administrator / Epi','ACC-SUPER-001','TEN-EPI-HQ','super']
];

for (const [label,account,scope,role] of roles) {
  test(label+' keeps fixed paths and original permissions',()=>{
    const {nav,session} = harness();
    session.login(account);
    session.selectScope(scope);
    assert.equal(session.roleKey(),role);
    const permissions = nav.pages.map(page=>[page.id,session.allowed(page.id)]);
    const all = nav.pages.filter(page=>page.menu);
    const baseline = menu(nav,all);
    const available = session.available();
    assertStable(nav,available,baseline);
    const rows = menu(nav,available);
    for (const id of ['PAGE-2102','PAGE-2112']) {
      const matches = rows.filter(row=>row.id===id);
      assert.equal(matches.length,Number(session.allowed(id)),id+' uses existing permission');
      if (matches.length) {
        assert.equal(matches[0].area,'呼叫中心');
        assert.equal(matches[0].group,'AI 外呼');
      }
    }
    assert.equal(session.allowed('PAGE-2112'),role==='super','recharge remains super-only');
    if (account==='ACC-OPS-CHEN') assert.equal(session.allowed('PAGE-2102'),false,'cloud-only seat cannot see AI service');
    assert.deepEqual(nav.pages.map(page=>[page.id,session.allowed(page.id)]),permissions,'rendering cannot change permissions');
    for (const area of nav.sidebar.areas(available)) {
      const landing = session.areaLanding(area);
      assert(landing && session.allowed(landing),'visible tab has a permitted landing: '+area);
      assert.equal(nav.sidebar.areaFor(session.page(landing),available,area),area,'landing highlights its tab');
    }
  });
}

test('both tenant administrator roles can maintain the two rule pages in their current scope only',()=>{
  const {nav,session,box}=harness();
  for(const file of ['js/field-linkage-rules.js','js/racing-store-rules.js','js/field-linkage-page.js','js/racing-store-page.js']) {
    vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),box,{filename:file});
  }
  const rules=[['PAGE-21025','填写联动规则',box.DFieldLinkageRules],['PAGE-21026','赛马门店配置',box.DRacingStoreRules]];
  session.login('ACC-ADMIN-018');
  session.selectScope('TEN-NISSAN-HQ');
  const oldScope=session.context();
  for (const tenantId of ['TEN-NISSAN-HQ','TEN-NISSAN-SH']) {
    session.selectScope(tenantId);
    const current=session.context(),entries=menu(nav,session.available());
    for (const [id,name,engine] of rules) {
      assert.equal(location(entries.find(row=>row.id===id)),'业务&客户 → 业务配置 → '+name);
      assert.equal(session.canWrite(id),true);
      assert.equal(engine.canManage(current),true);
      const forged=copy(current);
      forged.scope.tenant.brandId='UNRELATED-BRAND';
      assert.equal(engine.canManage(forged),false);
      if (tenantId!==oldScope.scope.id) {
        assert.equal(engine.canManage(oldScope),false);
        assert.equal(engine.save(oldScope,{}).ok,false);
      }
    }
  }
  session.logout();
  session.login('ACC-SUPER-001');
  session.selectScope('TEN-NISSAN-HQ');
  const superHq=session.context();
  for (const tenantId of ['TEN-NISSAN-HQ','TEN-NISSAN-SH']) {
    session.selectScope(tenantId);
    const current=session.context();
    for (const [id,,engine] of rules) {
      assert.equal(session.canWrite(id),true);
      assert.equal(engine.canManage(current),true);
      if (tenantId!==superHq.scope.id) assert.equal(engine.save(superHq,{}).ok,false);
    }
  }
  session.logout();
  session.login('ACC-OPS-CHEN');
  session.selectScope('TEN-NISSAN-HQ');
  for (const [id,,engine] of rules) {
    assert.equal(session.allowed(id),false);
    assert.equal(session.canWrite(id),false);
    assert.equal(engine.save(session.context(),{}).ok,false);
  }
});

test('single-page and two-page grants never move any existing menu',()=>{
  const {nav} = harness();
  const pages = nav.pages.filter(page=>page.menu);
  const baseline = menu(nav,pages);
  for (let i=0;i<pages.length;i++) {
    assertStable(nav,[pages[i]],baseline);
    const fixed = baseline.find(row=>row.id===pages[i].id);
    assert.equal(nav.sidebar.areaFor(pages[i],[pages[i]],'系统管理'),fixed.area,'single-grant selected tab follows the fixed path');
    assert.equal(copy(nav.sidebar.path(pages[i])).join(' → '),location(fixed),'reported paths match the visible menu');
    for (let j=i+1;j<pages.length;j++) assertStable(nav,[pages[i],pages[j]],baseline);
  }
});

test('service-only grants create the call-center tab without an empty system tab',()=>{
  const {nav} = harness();
  for (const ids of [['PAGE-2102'],['PAGE-2112'],['PAGE-2102','PAGE-2112']]) {
    const pages = nav.pages.filter(page=>ids.includes(page.id));
    const rows = menu(nav,pages);
    assert.deepEqual(copy(nav.sidebar.areas(pages)),['呼叫中心']);
    assert.equal(nav.sidebar.sections('系统管理',pages).length,0);
    assert(rows.every(row=>row.area==='呼叫中心' && row.group==='AI 外呼'));
  }
});

test('empty permissions produce no tabs or groups',()=>{
  const {nav} = harness();
  assert.deepEqual(copy(nav.sidebar.areas([])),[]);
  for (const area of nav.areas) assert.deepEqual(copy(nav.sidebar.sections(area,[])),[]);
});

test('later registered pages retain their declared area and group without displacing existing pages',()=>{
  const {nav} = harness();
  const pages = nav.pages.filter(page=>page.menu);
  const baseline = menu(nav,pages);
  const extra = [
    {id:'QA-LATER-GROUP',name:'New grouped page',area:'系统管理',group:'接入配置',menu:true},
    {id:'QA-LATER-OWN-GROUP',name:'New own group',area:'业务&客户',group:'新增配置',menu:true},
    {id:'QA-LATER-DIRECT',name:'New direct page',area:'报表中心',group:'',menu:true}
  ];
  nav.pages.push(...extra);
  const rows = menu(nav,[...pages,...extra]);
  const expected = new Map(baseline.map(row=>[row.id,location(row)]));
  for (const row of rows.filter(row=>expected.has(row.id))) assert.equal(location(row),expected.get(row.id),'late registration keeps existing paths');
  for (const page of extra) {
    const row = rows.find(row=>row.id===page.id);
    assert.equal(row.area,page.area);
    assert.equal(row.group,page.group);
    assert.deepEqual(menu(nav,[page]),[row],'late page also stays reachable when it is the sole grant');
  }
});

test('detail pages keep their established parent menu and selected tab',()=>{
  const {nav} = harness();
  const pages = nav.pages.filter(page=>page.menu);
  for (const [detail,parent,area] of [['PAGE-2226','PAGE-2204','业务&客户'],['PAGE-2227','PAGE-2204','业务&客户'],['PAGE-2225','PAGE-2202','坐席工作台']]) {
    assert.equal(nav.sidebar.menuId(detail),parent);
    assert.equal(nav.sidebar.areaFor(nav.pages.find(page=>page.id===detail),pages,'系统管理'),area);
  }
});

test('business list is reached from a batch and retained as an authorized internal route',()=>{
  const {nav,session}=harness();
  session.login('ACC-ADMIN-018');
  session.selectScope('TEN-NISSAN-HQ');
  const entries=menu(nav,session.available());
  assert(entries.some(row=>row.id==='PAGE-2204'));
  assert(!entries.some(row=>row.id==='PAGE-2226'));
  assert.equal(session.allowed('PAGE-2226'),true);
  assert.equal(session.allowed('PAGE-2227'),true);
  session.remember('PAGE-2226',{},'业务&客户');
  assert.equal(session.landing(),'PAGE-2204');
  assert.equal(session.areaLanding('业务&客户'),'PAGE-2204');
  assert.equal(session.canResume('PAGE-2226'),false);
});

test('stored system-management service locations recover into the fixed call-center menu',()=>{
  for (const account of ['ACC-ADMIN-018','ACC-OPS-066']) {
    const {nav,session} = harness();
    session.login(account);
    session.selectScope('TEN-NISSAN-SH');
    session.remember('PAGE-2102',{savedFilter:'preserve'},'系统管理');
    const restored = session.restore();
    assert.equal(restored.pageId,'PAGE-2102');
    assert.equal(nav.sidebar.areaFor(session.page(restored.pageId),session.available(),session.lastMenuArea(restored.pageId)),'呼叫中心');
    assert.deepEqual(copy(session.filters('PAGE-2102')),{savedFilter:'preserve'});
    const next = session.areaLanding('呼叫中心');
    assert(next && session.allowed(next));
    assert.equal(nav.sidebar.areaFor(session.page(next),session.available(),'呼叫中心'),'呼叫中心');
    const systemLanding = session.areaLanding('系统管理');
    assert.notEqual(systemLanding,'PAGE-2102','obsolete service location is not a system-management landing');
    if (account==='ACC-OPS-066') assert.equal(systemLanding,undefined,'operators have no empty system tab');
  }
});

test('navigation and tenant selection survive denied preference writes in both stores',()=>{
  for (const allowTabStorage of [true,false]) {
    const {session,box} = harness();
    const positionKey = session.prefix+'positions';
    session.login('ACC-ADMIN-018');
    session.selectScope('TEN-NISSAN-HQ');
    const before = box.localStorage.getItem(positionKey);
    const writeLocal = box.localStorage.setItem, writeTab = box.sessionStorage.setItem;
    box.localStorage.setItem = (key,value) => {
      if (key===positionKey) throw Object.assign(Error('quota'),{name:'QuotaExceededError'});
      return writeLocal(key,value);
    };
    box.sessionStorage.setItem = (key,value) => {
      if (!allowTabStorage && key===session.prefix+'positions-tab') throw Object.assign(Error('denied'),{name:'SecurityError'});
      return writeTab(key,value);
    };
    session.remember('PAGE-2204',{keyword:'总部'},'业务&客户');
    session.selectScope('TEN-NISSAN-SH');
    session.remember('PAGE-2204',{keyword:'门店'},'业务&客户');
    assert.deepEqual(copy(session.filters('PAGE-2204')),{keyword:'门店'});
    assert.equal(box.localStorage.getItem(positionKey),before);
    if (allowTabStorage) {
      vm.runInContext(fs.readFileSync(path.join(root,'js/session-store.js'),'utf8'),box,{filename:'js/session-store.js'});
      const reopened = box.DSession;
      assert.equal(reopened.restore().pageId,'PAGE-2204');
      assert.equal(reopened.context().scope.id,'TEN-NISSAN-SH');
      assert.deepEqual(copy(reopened.filters('PAGE-2204')),{keyword:'门店'});
      reopened.selectScope('TEN-NISSAN-HQ');
      assert.deepEqual(copy(reopened.filters('PAGE-2204')),{keyword:'总部'});
    }
  }
});

test('damaged saved positions remain intact and do not block navigation',()=>{
  const {session,box} = harness();
  const positionKey = session.prefix+'positions', damaged = 'invalid position bytes';
  box.localStorage.setItem(positionKey,damaged);
  session.login('ACC-ADMIN-018');
  session.selectScope('TEN-NISSAN-HQ');
  session.remember('PAGE-2204',{keyword:'继续浏览'},'业务&客户');
  assert.equal(session.landing(),'PAGE-2204');
  assert.equal(box.localStorage.getItem(positionKey),damaged);
});

console.log(passed+' menu layout checks passed');
