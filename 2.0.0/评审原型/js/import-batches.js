(() => {
  'use strict';

  // These functions run in the native Cloud workspace alongside its existing import and list helpers.
  function batchPageScope() {
    const session = parent.DSession;
    const scope = session?.context();
    const frameScope = window.DNativeContext?.context;
    if (parent.DApp?.currentPage() !== 'PAGE-2204' || !session?.allowed('PAGE-2204') ||
        scope?.scope.kind !== 'tenant' || scope.account.id !== frameScope?.account.id ||
        scope.scope.id !== frameScope?.scope.id || RouteRuntime.snapshot()?.key !== 'customer-tasks') return null;
    return scope;
  }

  function canImportManualBatch() {
    return !!batchPageScope() && parent.DSession.canWrite('PAGE-2204') &&
      parent.DSession.can('F24') && canImportCustomers();
  }

  function legacyBatchCanAssign(batch) {
    return Boolean(batch && !batch.ruleDriven && !['PAGE-2204','PAGE-2226','PAGE-2227'].includes(parent.DApp?.currentPage()));
  }

  function manualBatchCategories() {
    const scope = batchPageScope()?.scope;
    if (!scope?.tenant?.brandId) return {status:'failed',message:'当前租户的业务分类暂无法读取。'};
    const {brandId,enterpriseId} = scope.tenant;
    const result = flowCall('catalogs',brandId);
    if (result.status !== 'success') return result;
    const directory = CustomerBusiness.catalog({brandId,tenantId:scope.id,enterpriseId});
    if (!directory.ok || !Array.isArray(directory.categoryFamilies)) {
      return {status:'failed',message:'当前品牌的一级分类暂无法读取，请刷新后重试。'};
    }
    const families = new Map(directory.categoryFamilies.map(row => [row.id,row]));
    const definitions = new Map(directory.rows.filter(row=>row.enabled!==false).map(row=>[row.id,row]));
    const data = (result.data.categories || []).flatMap(category => {
      const latest = flowLatest(category);
      const definition = definitions.get(category.categoryId);
      if (!definition || category.enabled === false || !latest || latest.enabled === false ||
          (category.brandId && category.brandId !== brandId)) return [];
      const family = families.get(CustomerBusiness.familyId(definition));
      return family ? [{...category,manualFamilyId:family.id,manualFamilyName:family.label}] : [];
    });
    const usable = new Set(data.map(row=>row.manualFamilyId));
    return {...result,data,families:directory.categoryFamilies.filter(row=>usable.has(row.id))};
  }

  function manualBatchSelected(categories = templateImportMeta?.categories) {
    const family = document.getElementById('customer-import-primary-type')?.value;
    const category = document.getElementById('customer-import-business-type')?.value;
    return family && category ? categories?.find(row=>row.manualFamilyId===family && row.categoryId===category) : undefined;
  }

  function manualBatchFamilyChanged() {
    if (!templateImportMeta?.manualBatch) return;
    const family = document.getElementById('customer-import-primary-type').value;
    const select = document.getElementById('customer-import-business-type');
    const rows = templateImportMeta.categories.filter(row => row.manualFamilyId === family);
    select.innerHTML = '<option value="">' + (family ? '请选择二级业务分类' : '请先选择一级业务分类') + '</option>' +
      rows.map(row=>'<option value="'+esc(row.categoryId)+'">'+esc(flowLatest(row).name || row.name)+'</option>').join('');
    select.value = '';
    select.disabled = !rows.length;
    templateTypeChanged();
  }

  function manualBatchSchemaIssue(category = manualBatchSelected()) {
    return (category?.issues || []).find(issue=>typeof issue==='string' && issue.startsWith('导入字段配置需复核：')) || '';
  }

  function manualBatchSampleValue(column, row, localTime) {
    if (column.type === 'datetime') return localTime;
    if (column.type === 'date') return localTime.slice(0,10);
    if (column.type === 'select' || column.type === 'multiselect') {
      const options = (column.options || []).filter(option=>option.enabled!==false);
      const first = options[0];
      if (!first) return '';
      return options.filter(option=>[option.id,option.label,option.businessKey].includes(first.label)).length === 1 ?
        first.label : first.id;
    }
    return dImportSampleValue(column,row);
  }

  function fillManualBatchSample() {
    if (!canImportManualBatch() || templateImportMeta.context !== batchContext()) {
      return showToast('账号或租户已变化，请重新打开手工导入','warning');
    }
    const category = manualBatchSelected();
    const meta = flowLatest(category);
    if (!meta) return showToast('请先选择二级业务分类','warning');
    const issue = manualBatchSchemaIssue(category);
    if (issue) return showToast(issue,'warning');
    const input = document.getElementById('customer-import-text');
    if (!input) return false;
    if (dCustomerReading) return showToast('正在读取文件，请稍候','warning');
    const file = document.getElementById('customer-import-file');
    if (input.value.trim() && (file?.files?.length || input.value !== templateImportMeta.exampleText)) {
      return showToast('请先清空名单，再填入示例，以免覆盖已填写内容','warning');
    }
    const columns = dCustomerSchema();
    const base = window.CustomerImportSamples?.[category.categoryId] || window.CustomerImportSamples?.lead;
    if (!columns.length || !base?.rows?.length) return showToast('当前分类暂无可用示例','warning');
    const prefix = String(meta.prefix || category.categoryId).slice(0,50);
    const sample = prefix + '-SAMPLE-' + String(id()).slice(-28);
    const localTime = new Date(Date.now()+8*3600000).toISOString().slice(0,16);
    const table = [columns.map(column=>column.label),...base.rows.map((row,index)=>columns.map(column=>
      column.key === 'code' ? sample+'-'+String(index+1).padStart(2,'0') : manualBatchSampleValue(column,row,localTime)
    ))];
    try {
      const result = DImportFiles.inspect(table,columns,{codeKey:'code'});
      const invalid = result.rows.find(row=>row._schemaErrors.length);
      if (invalid) throw Error(invalid._schemaErrors[0]);
    } catch (error) {
      return showToast('请核对当前分类的导入字段。'+error.message,'warning');
    }
    input.value = DImportFiles.toCsv(table);
    templateImportMeta.exampleText = input.value;
    if (file?.files?.length) {
      file.value = '';
      const filename = document.getElementById('customer-import-filename');
      if (filename) filename.textContent = '尚未选择文件';
    }
    const name = document.getElementById('customer-batch-name');
    if (name && !name.value.trim()) name.value = base.name;
    invalidateTemplatePreview();
    dCustomerFileError = '';
    dCustomerReadiness();
  }

  function manualBatchInput() {
    if (!canImportManualBatch() || templateImportMeta.context !== batchContext()) {
      throw Error('账号或租户已变化，请重新打开手工导入');
    }
    const reason = dCustomerReason();
    if (reason) throw Error(reason);
    const categoryId = document.getElementById('customer-import-business-type').value;
    const name = document.getElementById('customer-batch-name').value.trim();
    const text = document.getElementById('customer-import-text').value;
    const result = manualBatchCategories();
    if (result.status !== 'success') throw Error(result.message);
    const chosen = manualBatchSelected(result.data);
    const previous = manualBatchSelected();
    const latest = flowLatest(chosen);
    if (!latest || !previous || previous.manualFamilyName!==chosen.manualFamilyName ||
        JSON.stringify(latest) !== JSON.stringify(importCategoryMeta())) {
      throw Error('业务分类或导入字段已更新，请重新打开手工导入');
    }
    const issue = manualBatchSchemaIssue(chosen);
    if (issue) throw Error(issue);
    const context = batchPageScope();
    const config = parent.DSkynetConfig;
    const profile = config?.businessType(context,categoryId) && config.intakeFieldProfile(context,categoryId);
    const validateRow = parent.DReview21InlineIntake?.validateManualBatchRow;
    if (profile && !validateRow) throw Error('当前分类的导入字段暂不可核对，请刷新后重试。');
    const schema = dCustomerSchema();
    const parsed = dMappedImportRows(text, schema);
    const duplicateCheck = flowCall('manualBatchConflicts', categoryId, parsed.rows.map(row => String(row.code || '').trim()));
    if (duplicateCheck.status !== 'success') throw Error(duplicateCheck.message);
    const existingCodes = new Set(duplicateCheck.data);
    const customFields = schema.filter(field => !['code', 'name', 'phone', 'note'].includes(field.key));
    const importFields = customFields.map(({key,label,businessKey}) => ({key,label,businessKey}));
    const good = [], errors = [], seenCodes = new Set();
    for (const row of parsed.rows) {
      const phone = String(row.phone || '').replace(/[\s-]/g, '');
      const code = String(row.code || '').trim();
      const importedRow = {name: String(row.name || '').trim(), phone, note: row.note || '',
        externalDocumentId: code, sourceLine:row._line,
        importedValues:Object.fromEntries(customFields.filter(field => Object.hasOwn(row, field.key))
          .map(field => [field.key, row[field.key]]))};
      const problems = [...row._schemaErrors];
      if (profile && !problems.length) problems.push(...validateRow(profile,importedRow,importFields));
      if (code.length > 100) problems.push('业务编码不能超过100字');
      if (!problems.length && seenCodes.has(code)) problems.push('本批名单中的业务编码重复');
      if (!problems.length && existingCodes.has(code)) problems.push('当前业务分类已存在该业务编码');
      if (problems.length) {
        errors.push({line: row._line, phone, leadCode:code, reason: problems.join('；')});
        continue;
      }
      seenCodes.add(code);
      good.push(importedRow);
    }
    return {name, text, categoryId, familyId:chosen.manualFamilyId, familyName:chosen.manualFamilyName, categoryName: latest.name || latest.label, codeLabel: latest.codeLabel || '业务编码', importFields, good, errors};
  }

  function manualBatchConflicts(categoryId, codes) {
    return safe(() => {
      const actor = access();
      requireThat(actor.roleCode === 'ADMIN' && window.AppState?.canAction('customer.import'), 'IMPORT_DENIED', '当前人员没有本租户导入资格');
      const brand = bind(actor.tenantId).brandId;
      const category = canonicalCategory(categoryId);
      const submitted = new Set(codes.filter(Boolean));
      const matches = record => record.brandId === brand && canonicalCategory(record.categoryId) === category && submitted.has(record.businessCode);
      return [...new Set([...read().records, ...professionalEntries()].filter(matches).map(record => record.businessCode))];
    });
  }

  function fitManualBatchDrawer() {
    const layer = document.getElementById('customer-import');
    if (!layer?.querySelector('.r8-import-drawer')) return;
    const viewport = parent.innerWidth || window.innerWidth;
    layer.style.setProperty('--r8-import-width',viewport <= 760 ? '100%' : Math.round(viewport * 0.8) + 'px');
  }

  function setManualBatchStep(review) {
    const layer = document.getElementById('customer-import');
    if (!layer?.querySelector('.r8-import-drawer')) return;
    layer.dataset.r8ImportStep = review ? 'review' : 'prepare';
    for (const step of layer.querySelectorAll('[data-r8-import-indicator]')) {
      if (step.dataset.r8ImportIndicator === layer.dataset.r8ImportStep) step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    }
    if (review) {
      layer.querySelector('.layer-body').scrollTop = 0;
      (layer.querySelector('[data-manual-batch-rule]:not([disabled])') ||
        layer.querySelector('#customer-import-confirm'))?.focus();
    }
  }

  function openManualImport() {
    if (!canImportManualBatch()) return showToast('当前账号没有手工导入权限','warning');
    const catalog = manualBatchCategories();
    if (catalog.status !== 'success') return showToast(catalog.message,'error');
    dImportMapping = null;
    templateImport = true;
    templatePreview = null;
    templateImportBusy = false;
    templateImportMeta = {
      manualBatch:true,categories:catalog.data || [],requestId:'BATCH-IMPORT-' + id(),
      context:batchContext(),unknown:false
    };
    const primaryOptions = catalog.families.map(row =>
      '<option value="' + esc(row.id) + '">' + esc(row.label) + '</option>').join('');
    ui.openLayer('customer-import', `
      <style>
        #customer-import > .r8-import-drawer{width:min(100%,var(--r8-import-width,80vw));max-width:none}
        .r8-import-drawer .layer-body{min-width:0}
        .r8-import-drawer [data-r8-import-indicator][aria-current=step]{color:#0958d9;font-weight:600}
        .r8-import-drawer .customer-import-steps{margin-bottom:20px}
        .r8-import-drawer .customer-import-basics{grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:20px}
        .r8-import-drawer .r8-import-label{margin:0 0 12px;font-size:15px}
        .r8-import-drawer .r8-import-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
        .r8-import-drawer .r8-import-upload{align-items:center;background:#f7faff;border:1px dashed #b8d2f6;border-radius:6px;gap:12px;padding:14px;margin-bottom:12px}
        .r8-import-drawer .r8-import-file-meta{display:grid;gap:4px;min-width:0;overflow-wrap:anywhere;font-size:13px}
        .r8-import-drawer .r8-import-field-list{display:flex;gap:6px 16px;flex-wrap:wrap;padding:10px 0}
        .r8-import-drawer .r8-import-field-list small{color:var(--muted,#667085)}
        .r8-import-drawer details summary{cursor:pointer;margin-bottom:6px}
        .r8-import-drawer .r8-import-review-card{padding:16px;border:1px solid #dde5ef;border-radius:6px;margin-bottom:12px}
        .r8-import-drawer .r8-import-review-card .field{max-width:520px}
        .r8-import-drawer .r8-import-preview-tables{display:grid;gap:14px;margin-top:14px}
        .r8-import-drawer .r8-import-preview-table{min-width:0;overflow-x:auto}
        .r8-import-drawer .r8-import-preview-table h3{margin:0 0 8px}
        #customer-import[data-r8-import-step=prepare] [data-r8-import-review],
        #customer-import[data-r8-import-step=review] [data-r8-import-prepare]{display:none}
        @media(max-width:640px){.r8-import-drawer .customer-import-basics{grid-template-columns:1fr}}
      </style>
      <div class="layer-header"><h2>导入客户名单</h2></div>
      <div class="layer-body customer-import-body">
        <div class="customer-import-steps" aria-label="导入步骤">
          <span data-r8-import-indicator="prepare">1 选择分类与名单</span><span aria-hidden="true">→</span>
          <span data-r8-import-indicator="review">2 校验预览与规则确认</span>
        </div>
        <div data-r8-import-prepare>
          <div class="customer-import-basics">
            <label class="field"><span>一级业务分类 <em>*</em></span>
              <select id="customer-import-primary-type" required onchange="CustomerTasks.manualBatchFamilyChanged()">
                <option value="">${primaryOptions ? '请选择一级业务分类' : '暂无可导入的一级业务分类'}</option>${primaryOptions}
              </select>
            </label>
            <label class="field"><span>二级业务分类 <em>*</em></span>
              <select id="customer-import-business-type" required disabled onchange="CustomerTasks.templateTypeChanged()">
                <option value="">请先选择一级业务分类</option>
              </select>
            </label>
            <label class="field customer-import-name"><span>批次名称 <em>*</em></span>
              <input id="customer-batch-name" maxlength="50" placeholder="例如：本周回访名单" oninput="CustomerTasks.invalidateTemplatePreview()">
            </label>
          </div>
          <section class="customer-import-section">
            <h3 class="r8-import-label">客户名单</h3>
            <div class="customer-import-upload r8-import-upload">
              <label for="customer-import-file" class="btn">选择 Excel / CSV 文件</label>
              <input id="customer-import-file" type="file" hidden accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                onchange="CustomerTasks.readTemplateFile(this.files[0])">
              <div class="r8-import-file-meta"><span id="customer-import-filename">尚未选择文件</span>
                <span class="field-hint">支持 .xlsx、UTF-8 CSV，最大 1 MB。</span>
              </div>
            </div>
            <div class="r8-import-toolbar">
              <button type="button" class="btn" onclick="CustomerTasks.downloadImportTemplate('xlsx')">下载 Excel 模板</button>
              <button type="button" class="btn" onclick="CustomerTasks.downloadImportTemplate('csv')">下载 CSV 模板</button>
              <button type="button" class="btn" onclick="CustomerTasks.fillTemplateSample()">填入示例</button>
            </div>
            <details><summary>查看本分类导入字段</summary><div id="customer-import-schema"></div></details>
            <label class="field"><span>粘贴或编辑名单</span>
              <textarea id="customer-import-text" rows="6" oninput="CustomerTasks.invalidateTemplatePreview()"
                placeholder="选择分类后上传或粘贴名单"></textarea>
            </label>
          </section>
        </div>
        <div id="customer-import-preview" data-r8-import-review aria-live="polite"></div>
      </div>
      <div class="layer-footer">
        <span id="customer-import-readiness" role="status" aria-live="polite" style="margin-right:auto;color:#667085"></span>
        <button type="button" class="btn" onclick="PlatformUI.closeLayer('customer-import')">取消</button>
        <button type="button" class="btn" id="customer-import-edit" data-r8-import-review onclick="CustomerTasks.invalidateTemplatePreview()">返回编辑</button>
        <button type="button" class="btn btn-primary" id="customer-import-check" data-r8-import-prepare
          aria-describedby="customer-import-readiness" onclick="CustomerTasks.previewTemplateImport()">预览校验</button>
        <button type="button" class="btn btn-primary" id="customer-import-confirm" data-r8-import-review
          disabled aria-describedby="customer-import-readiness" onclick="CustomerTasks.confirmTemplateImport()">确认导入</button>
      </div>`, 'r8-import-drawer');
    fitManualBatchDrawer();
    window.addEventListener('resize',fitManualBatchDrawer);
    templateTypeChanged();
    dCustomerOpened();
  }

  function showManualBatchSchema(meta, columns, host) {
    const issue = manualBatchSchemaIssue();
    if (issue && host) {
      host.innerHTML = '<p class="field-hint" role="alert">'+esc(issue)+'</p>';
      return;
    }
    if (host) host.innerHTML = meta ? '<div class="r8-import-field-list">' + columns.map(field =>
      '<span>' + esc(field.label) + (field.required ? ' <em>*</em>' : '') +
      (field.key === 'leadAt' ? ' <small>YYYY-MM-DDTHH:mm</small>' : '') + '</span>').join('') + '</div>' :
      '<p class="field-hint">请选择二级业务分类。</p>';
  }

  function updateManualBatchConfirm() {
    const preview = templatePreview;
    if (!preview) return;
    const ruleField = document.querySelector('#customer-import-preview [data-manual-batch-rule]');
    const ruleAvailable = preview.rules.some(rule => rule.id === ruleField?.value && rule.version);
    const checking = templateImportMeta?.unknown;
    const button = document.getElementById('customer-import-confirm');
    const status = document.getElementById('customer-import-readiness');
    const edit = document.getElementById('customer-import-edit');
    if (edit) edit.disabled = templateImportBusy || checking;
    if (ruleField) ruleField.disabled = templateImportBusy || checking || !preview.rules.length;
    if (button) {
      button.textContent = templateImportBusy ? '处理中…' : checking ? '核对导入结果' : preview.good.length ? '确认导入' : '记录失败';
      button.disabled = templateImportBusy || (!checking && ((!preview.good.length && !preview.errors.length) || !ruleAvailable));
    }
    if (status) status.textContent = checking || ruleAvailable ? '' : preview.rules.length ? '请选择本批分配规则。' :
      '当前分类暂无可用分配规则，不能提交。';
  }

  function previewManualBatch() {
    if (templateImportBusy || templateImportMeta?.unknown) return;
    invalidateTemplatePreview();
    try {
      const input = manualBatchInput();
      const host = document.getElementById('customer-import-preview');
      const rules = parent.DReview21InlineIntake?.manualAllocationRules?.(batchPageScope(), input.categoryId) || [];
      templatePreview = {...input,rules};
      const ruleField = '<label class="field"><span>本批分配规则 <em>*</em></span><select data-manual-batch-rule required' +
        (rules.length ? '' : ' disabled') + '><option value="">' +
        (rules.length ? '请选择分配规则' : '当前分类暂无可用分配规则') + '</option>' +
        rules.map(rule=>'<option value="'+esc(rule.id)+'">'+esc((rule.name || rule.id) + ' · v' + rule.version)+'</option>').join('') +
        '</select></label><p class="field-hint">' + (!rules.length ?
          '请先在当前租户为此分类启用可用分配规则，再重新预览；本次不保存名单。' :
          input.good.length ? '有效行将按选定规则办理。' : '选定分配规则后，可将未通过的记录保存到本批次的失败列表。') + '</p>';
      const good = input.good.length ? '<section class="r8-import-preview-table"><h3>有效行</h3>' +
        ui.table([{key:'sourceLine',label:'文件行号'},{key:'externalDocumentId',label:input.codeLabel},
          {key:'name',label:'客户称呼'},{key:'phone',label:'客户号码'}],input.good.slice(0,10)) +
        (input.good.length > 10 ? '<p class="field-hint">预览前 10 条有效行。</p>' : '') + '</section>' : '';
      const errors = input.errors.length ? '<section class="r8-import-preview-table"><h3>未通过的行</h3>' +
        ui.table([{key:'line',label:'文件行号'},{key:'leadCode',label:input.codeLabel},
          {key:'reason',label:'未通过原因'}],input.errors.slice(0,30)) +
        (input.errors.length > 30 ? '<p class="field-hint">预览前 30 条失败行。保存后可点击批次的导入失败数查看全部。</p>' : '') + '</section>' : '';
      host.innerHTML = '<section class="r8-import-review-card"><h3 class="r8-import-label">校验结果</h3><p>' +
        esc(input.familyName) + ' / ' + esc(input.categoryName) + ' · ' + esc(input.name) + '</p><p>' + input.good.length +
        ' 条名单已通过校验，' + input.errors.length + ' 条未通过。</p>' + ruleField +
        '<p id="customer-import-save-status" role="status" hidden></p>' +
        '</section><div class="r8-import-preview-tables">' + good + errors + '</div>';
      host.querySelector('[data-manual-batch-rule]')?.addEventListener('change',updateManualBatchConfirm);
      updateManualBatchConfirm();
      setManualBatchStep(true);
    } catch (error) { showToast(error.message, 'warning'); }
  }

  function commitImportBatchResult(batch, verifyOnly = false) {
    if (!guardLegacyBatch(batch, !batch?.ruleDriven) || !canImportCustomers() || !batch?.id ||
        batch.tenantId !== ctx().tenantId || batch.enterpriseId !== ctx().enterpriseId ||
        !AppState.authorizeObject('customer.import',batch)) {
      return {status:'failed', reason:'当前租户或账号没有保存此批次的权限。'};
    }
    if (batch.manualBatch === true && (!batch.assignmentRuleId || !batch.assignmentRuleVersion)) {
      return {status:'failed', reason:'请重新确认本批分配规则。'};
    }

    let wrote = false;
    try {
      const snapshot = JSON.stringify(batch);
      const raw = localStorage.getItem(key);
      const current = JSON.parse(raw || '[]');
      if (!Array.isArray(current)) throw Error('Invalid customer journal');
      const existing = current.find(row => row.id === batch.id);
      if (existing) {
        if (JSON.stringify(existing) !== snapshot) {
          return {status:'failed', reason:'本次批次编号已被占用，请在导入批次列表核对。'};
        }
        batches = current;
        return {status:'saved'};
      }
      if (verifyOnly) return {status:'missing'};
      if (localStorage.getItem(key) !== raw) {
        return {status:'failed', reason:'其他窗口已更新导入批次，请再次确认导入。'};
      }
      const next = [structuredClone(batch), ...current];
      const nextBytes = JSON.stringify(next);
      localStorage.setItem(key,nextBytes);
      wrote = true;
      if (localStorage.getItem(key) === nextBytes) {
        batches = next;
        return {status:'saved'};
      }
    } catch (error) {
      if (!wrote && !verifyOnly) {
        if (['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(error.name)) {
          return {status:'failed', quota:true, reason:'浏览器本地存储空间不足，无法保存批次。'};
        }
        if (error.name === 'SecurityError' || error.name === 'NotAllowedError') {
          return {status:'failed', reason:'浏览器拒绝访问本地存储，无法保存批次。'};
        }
        return {status:'failed', reason:'导入批次存储暂不可用，请检查后重试。'};
      }
    }
    return {status:'unknown', reason:'暂时无法核对批次是否已保存，请点击「核对导入结果」。'};
  }

  async function confirmManualBatch() {
    if (!templatePreview || templateImportBusy) return false;
    const scope = batchPageScope();
    if (!scope) return false;
    const savedPreview = templatePreview;
    const {rules,...preview} = savedPreview;
    const metadata = templateImportMeta;
    const hadSelection = document.querySelector('#customer-import-preview [data-manual-batch-rule]')?.value || '';
    const saveStatus = document.getElementById('customer-import-save-status');
    let didSave = false;
    templateImportBusy = true;
    updateManualBatchConfirm();
    try {
      if (metadata.unknown) {
        if (!canImportManualBatch() || metadata.context !== batchContext()) {
          throw Error('当前账号或租户无法核对这次导入。');
        }
        const batch = metadata.pendingBatch.batch;
        const result = commitImportBatchResult(batch,true);
        if (result.status === 'saved') {
          didSave = true;
          finishManualBatch(batch,preview,scope);
          return;
        }
        if (result.status === 'missing') {
          metadata.unknown = false;
          throw Error('未查到已保存的批次，请再次确认导入。名单已保留。');
        }
        throw Error(result.reason);
      }
      if (!rules.length) throw Error('当前分类暂无可用分配规则，不能提交。');
      const previousRule = rules.find(rule => rule.id === hadSelection && rule.version);
      if (!previousRule) throw Error('请先选择本批分配规则。');
      const review = parent.DReview21;
      const state = await review.ensureState({reload:true});
      const current = batchPageScope();
      if (templatePreview !== savedPreview || templateImportMeta !== metadata ||
          current?.scope.id !== scope.scope.id || current.account.id !== scope.account.id) return false;
      if (!state || !review.isLatest(state)) throw Error('当前分配规则暂无法核对，名单已保留，请重新预览。');
      const currentRules = parent.DReview21InlineIntake.manualAllocationRules(current,preview.categoryId);
      const currentRule = currentRules.find(rule => rule.id === hadSelection);
      if (!currentRule || currentRule.version !== previousRule.version) {
        templateImportBusy = false;
        invalidateTemplatePreview();
        throw Error('可用分配规则或所选版本已变化，名单已保留，请重新预览并确认规则。');
      }
      templateImportBusy = false;
      const input = manualBatchInput();
      if (JSON.stringify(input) !== JSON.stringify(preview)) throw Error('名单或分类导入字段已变化，请重新校验');
      if (!input.good.length && !input.errors.length) return false;
      const ruleId = document.querySelector('#customer-import-preview [data-manual-batch-rule]')?.value || '';
      if (ruleId !== hadSelection) throw Error('分配规则选择已变化，请再次确认导入。');
      const ruleVersion = currentRule.version;
      templateImportBusy = true;
      const {tenantId, enterpriseId, accountId} = ctx();
      const pending = metadata.pendingBatch;
      if (pending?.preview !== savedPreview || pending.batch.assignmentRuleId !== ruleId ||
          pending.batch.assignmentRuleVersion !== ruleVersion) {
        const batch = {id:metadata.requestId, name: input.name, source: 'manual', manualBatch: true, ruleDriven: true,
          businessType: input.categoryId, businessTypeLabel: input.categoryName, codeLabel: input.codeLabel,
          brandId: scope.scope.tenant.brandId, tenantId, enterpriseId, createdBy: accountId,
          assignmentRuleId:ruleId,assignmentRuleVersion:ruleVersion,
          createdAt: new Date().toISOString(), importFields: input.importFields, importFailureCount: input.errors.length, errors: [],
          rows: input.good.map(row => ({...row, id: id(), businessType: input.categoryId, ownerId: '', method: '',
            followup: '待联系', calls: [], history: []}))};
        metadata.pendingBatch = {batch,preview:savedPreview};
      }
      const {batch} = metadata.pendingBatch;
      const logError = recordManualImportErrors(batch,input,scope);
      if (logError) throw Error('导入失败。' + logError + ' 名单已保留。');
      let result = commitImportBatchResult(batch);
      if (result.quota && review.reclaimStorage?.(state)) result = commitImportBatchResult(batch);
      if (result.status === 'unknown') {
        metadata.unknown = true;
        throw Error(result.reason);
      }
      if (result.status === 'failed') {
        const logged = parent.DBatchFailureLog?.record(scope,'import',{
          key:'manual-import/'+batch.id+'/save',requestId:batch.id,reason:result.reason
        });
        throw Error('导入失败。' + result.reason + ' 名单已保留。' + (logged?.ok ? '' : ' 失败记录也未保存。'));
      }
      didSave = true;
      finishManualBatch(batch,input,scope);
    } catch (error) {
      const message = didSave ? '批次已保存，列表暂未刷新。' : error.message;
      if (saveStatus) {
        saveStatus.textContent = message;
        saveStatus.hidden = false;
      }
      showToast(message, 'warning');
    } finally {
      if (templateImportMeta === metadata) {
        templateImportBusy = false;
        updateManualBatchConfirm();
      }
    }
  }

  function recordManualImportErrors(batch,input,scope,batchId) {
    for (const error of input.errors) {
      const saved = parent.DBatchFailureLog?.record(scope,'import',{
        key:'manual-import/'+batch.id+'/row/'+error.line,requestId:batch.id,batchId,
        reason:error.reason,leadCode:error.leadCode,phone:error.phone,rowNumber:error.line
      });
      if (!saved?.ok) return saved?.error || '导入失败日志暂未保存。';
    }
    return '';
  }

  function finishManualBatch(batch,input,scope) {
    const count = batch.rows.length;
    processManualBatch(batch,input,scope);
    templatePreview = null;
    templateImport = false;
    ui.closeLayer('customer-import');
    FourNodeWorkspace.resetBatches();
    showToast(count ? '已导入 '+count+' 条客户名单' : '已记录 '+input.errors.length+' 条导入失败','success');
  }

  function processManualBatch(batch,input,scope) {
    Promise.resolve().then(()=>{
      if (recordManualImportErrors(batch,input,scope,batch.id)) {
        showToast('批次已保存，失败记录暂未关联。','warning');
      }
      return batch.rows.length ? parent.DReview21InlineIntake.routeManualBatch(batch,batch.assignmentRuleId,window) : null;
    }).then(result=>{
      if (!result || !batchPageScope()) return;
      if (result.error || result.failed) showToast('名单已导入。'+(result.error || '部分名单分配失败，请在本批次的名单中核对办理结果。'),'warning');
      else if (result.pending) showToast('部分名单进入待处理，请在导入批次核对去向。','warning');
      else if (result.routed) showToast('已按规则办理 '+result.routed+' 条名单。','success');
      if (RouteRuntime.refreshCurrent) RouteRuntime.refreshCurrent();
    }).catch(()=>{ if (batchPageScope()) showToast('批次已保存，处理结果暂不可读取。','warning'); });
  }

  function visibleBatchImportErrors(batch) {
    const errors = batch.errors || [];
    const context = batchPageScope();
    if (!context || !batch.manualBatch || !batch.ruleDriven) return errors;
    const log = parent.DBatchFailureLog;
    if (batch.importFailureCount != null) return (log?.list(context,[batch.id]).rows || [])
      .filter(row=>row.kind==='import' && row.batchId===batch.id && row.rowNumber)
      .map(row=>({line:row.rowNumber,phone:row.phone,reason:row.reason}));
    return errors.filter(row => !log?.isImportRowDeleted(context,batch.id,row.line));
  }

  function manualBatches() {
    const context = batchPageScope();
    if (!context) return {status:'success', data:[]};
    const data = visible().filter(batch=>selectableCustomerBatch(batch,context)).map(batch => {
      const list = rows(batch);
      const failed = manager() ? (batch.importFailureCount ?? batch.errors?.length ?? 0) : 0;
      const sourceLabel = batch.manualBatch === true || batch.source === 'manual' ? '手工导入' : '来源未记录';
      return {batchId: batch.id, name: batch.name, categoryId: batch.businessType, categoryName: CustomerBusiness.typeLabel(batch),
        at: batch.createdAt, kind: 'manual', sourceLabel, disposition: batch.ruleDriven ? '按培育模板规则处理' : '历史导入',
        counts: {total: list.length + failed, success: list.length, failed, unknown: 0}};
    });
    return batchReadError ? {status:'failed', message:batchReadError} : {status:'success', data};
  }

  function historicalManualBatchFailures(id) {
    if (!batchPageScope() || !manager()) return [];
    const batch = find(id);
    return isCustomerBatch(batch) && batch.importFailureCount == null ? visibleBatchImportErrors(batch) : [];
  }

  function isCustomerBatch(batch) {
    return !!batch && (batch.manualBatch === true || batch.source === 'manual' ||
      (!batch.source && !!batch.createdBy && !batch.sourceApplicationId));
  }

  function selectableCustomerBatch(batch, context) {
    if (!isCustomerBatch(batch)) return false;
    if (!window.DBusinessRegulation?.current()) return true;
    const {id,tenant} = context.scope;
    return batch.tenantId === id && batch.enterpriseId === tenant.enterpriseId &&
      (!batch.brandId || batch.brandId === tenant.brandId);
  }

  function quotaDay(value) {
    const at = window.DListOrder.parse(value);
    return at == null ? '' : new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai',dateStyle:'short'}).format(at);
  }

  function batchSeat(batch, accountId, identityId) {
    if (!accountId) return null;
    const seats = CloudCallData.agents.filter(seat => seat.accountId === accountId && seat.tenantId === batch.tenantId &&
      seat.enterpriseId === batch.enterpriseId && seat.lifecycleStatus !== '已删除' && (!identityId || seat.contactCenterIdentityId === identityId));
    return seats.length === 1 && seats[0].agentRecordId ? String(seats[0].agentRecordId) : null;
  }

  function batchQuotaRecord(batch, row) {
    if (row.reviewQuota) return structuredClone(row.reviewQuota);
    const legacy = batch.manualBatch && row.method === '人工外呼' && row.ownerId &&
      [...(row.history || [])].reverse().find(event => event.action === '分配' && event.method === '人工外呼' && event.targetId === row.ownerId);
    const seatId = legacy && batchSeat(batch, row.ownerId), day = legacy && quotaDay(legacy.at);
    const counted = {};
    if (day && seatId) counted[day+'|'+seatId] = {kind:'new', started:row.calls.length>0, refunded:false};
    return {seatId:seatId || '', day:day || '', counted};
  }

  function manualBatchSeatUsage(tenant, day, seatId) {
    const {accountId,enterpriseId,tenantId} = ctx();
    const scope = parent.DSession?.context()?.scope;
    if (!valid() || scope?.id !== tenant || scope.tenant?.enterpriseId !== enterpriseId ||
        (tenantId !== tenant && !manager())) return null;
    if (!manager() && batchSeat({tenantId:tenant,enterpriseId},accountId) !== seatId) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      let newCount = 0, followCount = 0;
      for (const batch of saved) {
        if (batch.tenantId !== tenant || batch.enterpriseId !== enterpriseId) continue;
        for (const row of batch.rows) {
          if (!batch.manualBatch && !row.reviewQuota) continue;
          const entry = batchQuotaRecord(batch, row).counted[day+'|'+seatId];
          if (entry && !entry.refunded) {
            if (entry.kind === 'new') newCount++;
            else if (entry.kind === 'continued') followCount++;
          }
        }
      }
      return {newCount,followCount};
    } catch (_) { return null; }
  }

  function planBatchQuota(batch, selectedRows, method, accountId) {
    if (!batch.manualBatch) return new Map();
    if (method !== '人工外呼' && selectedRows.every(row => !row.ownerId && !row.reviewQuota?.seatId)) return new Map();
    const state = parent.DReview21?.state();
    if (state?.tenant !== batch.tenantId || !parent.DReview21.isLatest(state)) throw Error('当前坐席资料已变化，请刷新后重新选择。');
    const id = method === '人工外呼' ? batchSeat(batch, accountId) : '';
    const seat = id && state.seats.find(item => item.id === id);
    if (method === '人工外呼' && !seat) throw Error('该账号的有效坐席未能核对。');
    const plan = new Map();
    let added = 0;
    for (const row of selectedRows) {
      const quota = batchQuotaRecord(batch, row);
      if (seat && row.ownerId === accountId && quota.seatId === id) continue;
      const prior = quota.counted[state.today+'|'+quota.seatId];
      if (prior?.kind === 'new' && !prior.started) prior.refunded = true;
      quota.seatId = id;
      quota.day = id ? state.today : '';
      const key = state.today+'|'+id;
      if (seat && (!quota.counted[key] || quota.counted[key].refunded)) {
        quota.counted[key] = {kind:'new', started:false, refunded:false};
        added++;
      }
      plan.set(row.id,quota);
    }
    const reason = added && parent.DReview21Workbench.seatCapacity(state, seat, added);
    if (reason) throw Error(reason);
    return plan;
  }

  function batchQuotaReason(batch, method, accountId) {
    try {
      planBatchQuota(batch, batch.rows.filter(row => assignment.ids.includes(row.id)), method, accountId);
      return '';
    } catch (error) { return error.message; }
  }

  function recordBatchQuotaCall(batch, row, call, predictive) {
    if (!batch.manualBatch) return;
    const seatId = batchSeat(batch, call.accountId, call.contactCenterIdentityId);
    const day = quotaDay(predictive ? call.agentAnsweredAt : call.ringingAt);
    if (!seatId || !day) return;
    const quota = batchQuotaRecord(batch, row);
    const key = day+'|'+seatId;
    const previous = quota.counted[key];
    const continued = quota.seatId === seatId && quota.day && quota.day < day;
    if (previous && !previous.refunded) previous.started = true;
    else if (predictive || continued) {
      quota.counted[key] = {kind:continued?'continued':'new', started:true, refunded:false};
    }
    if (predictive && quota.seatId !== seatId && day >= quota.day) { quota.seatId = seatId; quota.day = day; }
    row.reviewQuota = quota;
  }

  function renderManualBatch(options) {
    const context = batchPageScope();
    if (!context || !selectableCustomerBatch(find(options.batchId),context)) return null;
    selectedBatchKey = '';
    selectedMechanism = 'LEGACY';
    return render(options).replace("RouteRuntime.back({fallback:'legacy-customer-tasks'})", 'FourNodeWorkspace.openBatches()');
  }

  function manualBatchResults(batch) {
    const scope = batchPageScope();
    if (!scope || !isCustomerBatch(batch)) return new Map();
    const receipts = (parent.DReview21InlineIntake?.readBatchReceipts(window) || [])
      .filter(receipt => receipt.skynet && receipt.importBatchId === batch.id);
    const byRowId = new Map(receipts.filter(receipt => receipt.importBatchRowId)
      .map(receipt => [receipt.importBatchRowId, receipt]));
    const legacy = receipts.filter(receipt => !receipt.importBatchRowId);
    const byRequest = new Map(legacy.map(receipt => [receipt.name, receipt]));
    const byLeadCode = new Map();
    for (const receipt of legacy) {
      if (receipt.originalKey) byLeadCode.set(receipt.originalKey,
        byLeadCode.has(receipt.originalKey) ? null : receipt);
    }
    const sourceCodeFields = (batch.importFields || []).filter(field =>
      ['originalKey', 'hclueid', 'clueid'].includes(field.businessKey || field.key));
    const fileRows = batch.rows || [];
    const historicalCodes = new Map();
    const ordinalMatches = new Map();
    const reserved = new Set();
    for (const [index, row] of fileRows.entries()) {
      if (byRowId.has(row.id) || !legacy.length) continue;
      const codes = [row.externalDocumentId,...sourceCodeFields.map(field => row.importedValues?.[field.key])]
        .map(value => String(value ?? '').trim()).filter(Boolean);
      const ordinal = byRequest.get('FILE-' + batch.id + '-' + (index + 1));
      if (ordinal && codes.includes(ordinal.originalKey)) {
        ordinalMatches.set(row.id,ordinal);
        reserved.add(ordinal);
      } else {
        historicalCodes.set(row.id,codes);
      }
    }
    const fallbackByRow = new Map();
    const fallbackUse = new Map();
    for (const [id,codes] of historicalCodes) {
      const matches = new Set(codes.map(code=>byLeadCode.get(code)).filter(receipt=>receipt && !reserved.has(receipt)));
      for (const receipt of matches) fallbackUse.set(receipt,(fallbackUse.get(receipt) || 0) + 1);
      if (matches.size===1) fallbackByRow.set(id,matches.values().next().value);
    }
    const failures = (parent.DBatchFailureLog?.list(scope).rows || [])
      .filter(entry => entry.kind === 'assignment' && entry.batchId === batch.id);
    const results = new Map();
    for (const row of fileRows) {
      const fallback = fallbackByRow.get(row.id);
      const receipt = byRowId.get(row.id) || ordinalMatches.get(row.id) || (fallbackUse.get(fallback)===1 ? fallback : null);
      if (receipt) {
        results.set(row.id, {
          taskId: receipt.taskId || receipt.details?.find(([label]) => label === '培育任务')?.[1],
          disposition: receipt.disposition || receipt.receiptStatus,
          receiptId: receipt.batchId,
          receiptSource: receipt.receiptSource
        });
        continue;
      }
      const failure = failures.find(entry => entry.leadCode === row.externalDocumentId &&
        (!entry.rowNumber || !row.sourceLine || entry.rowNumber === row.sourceLine));
      if (failure) results.set(row.id, {
        taskId: failure.taskId,
        disposition: '分配失败 · ' + failure.reason
      });
    }
    return results;
  }

  function manualBatchReceiptButton(result) {
    if (!result?.receiptId || !result.receiptSource) return '';
    const action = 'FourNodeWorkspace.showBatchReceipt(' + JSON.stringify(result.receiptId) + ',' +
      JSON.stringify(result.receiptSource) + ')';
    return '<button type="button" class="btn-link" data-manual-batch-receipt onclick="' + esc(action) +
      '">查看来件</button>';
  }

  function readManualBatchBusiness(id) {
    const context = batchPageScope();
    if (!context) return null;
    const batch = find(id);
    if (!selectableCustomerBatch(batch,context)) return null;
    const visibleRows = rows(batch), routing = manualBatchResults(batch);
    const {name,businessType,businessTypeLabel,importFields,createdAt,assignmentRuleId,assignmentRuleVersion} = batch;
    return {name,businessType,businessTypeLabel,importFields,createdAt,assignmentRuleId,assignmentRuleVersion,
      rows:visibleRows,routing:new Map(visibleRows.map(row=>[row.id,routing.get(row.id)]))};
  }

  function batchList() {
    sync();
    view = 'list';
    workspaceSurface = 'batches';
    const result = call('batches');
    const manual = root.CustomerTasks.manualBatches();
    const live = (root.parent.DReview21InlineIntake?.readBatchReceipts(root) || []).filter(row=>!row.importBatchId);
    const imports = rows(result).map(row => ({...row, kind:'batch'}));
    const importedIds = new Set(imports.map(row => row.batchId));
    const all = [...imports, ...rows(manual).filter(row => !importedIds.has(row.batchId)), ...live];
    const categories = new Map(categoryRows().map(row => [row.categoryId, row]));
    const context = root.DNativeContext?.context;
    const scope = context?.scope;
    const business = root.CustomerBusiness;
    const catalog = scope?.tenant && business?.catalog({
      tenantId:scope.id, enterpriseId:scope.tenant.enterpriseId, brandId:scope.tenant.brandId
    });
    const families = new Map((catalog?.ok ? (catalog.categoryFamilies || []) : []).map(family => [family.id,family.label]));
    const definitions = new Map((catalog?.ok ? (catalog.rows || []) : []).map(category => [category.id,category]));
    const intakeFamilies = new Map((root.parent.DSkynetConfig?.categoryTree?.(context) || [])
      .flatMap(family => family.children.map(category => [category.value,family.label])));
    for (const row of live) {
      if (row.skynet && !categories.has(row.categoryId)) {
        categories.set(row.categoryId, {categoryId:row.categoryId, name:row.categoryName});
      }
    }
    const {labels:sourceLabels,options:sources} = root.parent.DReview21InlineIntake?.batchImportSources(root,all) ||
      {labels:new Map(),options:['手工导入']};
    if (batchFilters.source && !sources.includes(batchFilters.source)) batchFilters.source = '';
    const filter = batchFilters;
    const dayFormat = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', dateStyle:'short'});
    const withinDates = value => {
      if (!filter.from && !filter.to) return true;
      const timestamp = root.DListOrder.parse(value);
      if (timestamp == null) return false;
      const day = dayFormat.format(timestamp);
      return (!filter.from || day >= filter.from) && (!filter.to || day <= filter.to);
    };
    const list = sorted(all.filter(row =>
      (!filter.categoryId || row.categoryId === filter.categoryId) &&
      (!filter.source || sourceLabels.get(row) === filter.source) && withinDates(row.at) &&
      (!filter.keyword || [row.name, row.batchId, row.originalKey, row.categoryName, row.taskImportSource?.taskName]
        .some(value => String(value || '').includes(filter.keyword))))
      .map(row => ({...row,sourceLabel:sourceLabels.get(row)})), ['at']);
    batchPage = Math.min(Math.max(1, batchPage), Math.ceil(list.length / 10) || 1);
    const filtersHtml = '<div class="filter-panel">' +
      field('批次', '<input id="fnw-batch-keyword" value="' + e(filter.keyword) + '" placeholder="批次名称或来件编号">') +
      field('业务分类', '<select id="fnw-batch-category">' + selectOptions([...categories.values()], filter.categoryId, 'categoryId', 'name', '全部分类') + '</select>') +
      field('导入来源', '<select id="fnw-batch-source">' + selectOptions(sources.map(source => ({id:source,name:source})), filter.source, 'id', 'name', '全部来源') + '</select>') +
      '<div class="field" role="group" aria-label="导入日期"><span>导入日期</span>' +
      '<input type="date" id="fnw-batch-from" aria-label="起始日期" value="' + e(filter.from) + '"><span>至</span>' +
      '<input type="date" id="fnw-batch-to" aria-label="截止日期" value="' + e(filter.to) + '"></div>' +
      '<div class="filter-actions">' + button('重置', 'resetBatches') + button('查询', 'queryBatches', [], false, true) + '</div></div>';

    const countLabel = value => Number.isSafeInteger(value) && value >= 0 ? e(value + ' 条') : '—';
    const canReadFailures = root.parent.DBatchFailureLog?.canView(root.parent.DSession?.context());
    const columns = [
      {key:'name', label:'导入批次', width:'22%', className:'fnw-batch-name', render:(name, row) => '<strong>' + e(name || '未命名批次') + '</strong>' +
        (row.kind === 'receipt' || name === row.batchId ? '' : '<small class="fnw-secondary">' + e(row.batchId) + '</small>')},
      {key:'categoryId', label:'一级分类', render:(id, row) => {
        const definition = row.categorySnapshot?.categoryDefinition || definitions.get(id);
        const label = definition && families.get(business?.familyId(definition));
        return e(label || intakeFamilies.get(id) || '—');
      }},
      {key:'categoryName', label:'二级分类', render:(name, row) => e(name || row.categorySnapshot?.name || categories.get(row.categoryId)?.name || '—')},
      {key:'counts', label:'导入成功', width:'86px', render:counts => countLabel(counts?.success)},
      {key:'counts', label:'导入失败', width:'86px', render:(counts,row) => {
        const label = countLabel(counts?.failed);
        return (canReadFailures || row.kind === 'receipt') && Number.isSafeInteger(counts?.failed) && counts.failed > 0 ?
          '<button type="button" class="btn-link" title="查看本批次导入失败列表" onclick="' +
          requestJs('showBatchImportFailures',row.batchId,row.kind,row.receiptSource || '') + '">' + label + '</button>' : label;
      }},
      {key:'sourceLabel', label:'导入来源', render:label => e(label || '—')},
      {key:'at', label:'导入时间', width:'158px', render:at => e(time(at))},
      {key:'batchId', label:'操作', width:'108px', className:'action-column', render:(id, row) => '<div class="table-actions"><button type="button" onclick="' +
        requestJs('openBatchBusinessList',row.kind,id,row.receiptSource || '') + '">查看名单</button></div>'}
    ];
    const offset = (batchPage - 1) * 10;
    const actions = root.CustomerTasks.canImportManualBatch() ? '<button type="button" class="btn btn-primary" onclick="CustomerTasks.openManualBatch()">手工导入</button>' : '';
    const operator = root.parent.DSession?.roleKey().endsWith('_ops');
    return '<section class="platform-page fnw-workspace fnw-batches-page">' +
      ui.pageHeader('导入批次', operator ? '手工导入名单按本人分配范围显示。' : '查看客户名单的导入结果与实时来件。') +
      notice() + (result.status === 'success' ? '' : notice(result)) + (manual.status === 'success' ? '' : notice(manual)) + filtersHtml +
      '<div class="management-list-shell">' + (actions ? ui.toolbar(actions) : '') +
      table(columns, list.slice(offset, offset + 10), {rowOffset:offset, emptyText:all.length ? '暂无符合条件的记录' :
        operator ? '暂无分配给你的导入名单' : '暂无导入批次'}) +
      pagination(list.length, 'setBatchPage', 10, batchPage) + '</div></section>';
  }

  function showBatchImportFailures(batchId, kind, source) {
    const parent = root.parent;
    const context = parent.DSession?.context();
    const currentFrame = root.DNativeContext?.context;
    if (parent.DApp?.currentPage() !== 'PAGE-2204' || !parent.DSession?.allowed('PAGE-2204') ||
        context?.scope.kind !== 'tenant' || context.account.id !== currentFrame?.account.id ||
        context.scope.id !== currentFrame?.scope.id) return false;
    const receipt = kind === 'receipt' ? findBatchReceipt(batchId,source) : null;
    if (receipt?.importBatchId) return false;
    if (!receipt && !parent.DBatchFailureLog?.canView(context)) return false;
    const batch = kind === 'receipt' ? receipt :
      (kind === 'manual' ? rows(root.CustomerTasks.manualBatches()) :
        kind === 'batch' ? rows(call('batches')) : []).find(row => row.batchId === batchId);
    if (!Number.isSafeInteger(batch?.counts?.failed) || batch.counts.failed < 1) return false;
    const layer = 'fnw-batch-failure-logs';
    const query = {keyword:'',page:1};
    let prepared = null, listStatus = '';
    const value = input => e(input == null || input === '' ? '—' : String(input));
    const close = 'PlatformUI.closeLayer(&quot;' + layer + '&quot;)';
    const inScope = () => {
      const current = parent.DSession?.context();
      return parent.DApp?.currentPage() === 'PAGE-2204' && current?.scope.id === context.scope.id &&
        current.account.id === context.account.id && parent.DSession.allowed('PAGE-2204',current);
    };
    ui.openLayer(layer, '<div class="layer-header"><div><h2>导入失败列表</h2><p>' + e(batch.name || batchId) + '</p></div>' +
      '<button type="button" aria-label="关闭导入失败列表" onclick="' + close + '">×</button></div>' +
      '<div class="layer-body" data-batch-failure-logs></div><div class="layer-footer">' +
      '<button type="button" class="btn" onclick="' + close + '">关闭</button></div>', 'wide');
    const panel = root.document.querySelector('#'+layer+' [data-batch-failure-logs]');
    if (!panel) return false;
    function logRows() {
      if (!inScope()) return {rows:[],error:'当前租户或权限已变化，请重新打开失败列表。'};
      const canReadLogs = parent.DBatchFailureLog?.canView(context);
      const currentReceipt = receipt && findBatchReceipt(batchId,source);
      if (receipt ? !currentReceipt || currentReceipt.importBatchId : !canReadLogs) {
        return {rows:[],error:'当前记录已无法查看。'};
      }
      if (kind === 'batch') return {rows:(batch.rows || []).filter(row => row.status === 'failed').map(row => ({
        batchId,rowNumber:row.sourceLine,leadCode:row.code,phone:row.phone,reason:row.message,at:row.failedAt
      }))};
      const receiptFailure = currentReceipt?.importFailureReason ? [{
        batchId,leadCode:currentReceipt.leadCode || currentReceipt.originalKey,phone:currentReceipt.leadPhone,
        reason:currentReceipt.importFailureReason,at:currentReceipt.importFailureAt
      }] : [];
      const visibleReceiptFailure = () => ({rows:currentReceipt.skynet &&
        parent.DBatchFailureLog.isReceiptImportDeleted(context,batchId) ? [] : receiptFailure});
      if (currentReceipt && (!currentReceipt.skynet || !canReadLogs)) return visibleReceiptFailure();
      const result = parent.DBatchFailureLog.list(context,kind === 'manual' ? [batchId] : []);
      if (result.error) return result;
      const recorded = result.rows.filter(row => row.kind === 'import' && row.batchId === batchId &&
        (receipt ? row.requestId === receipt.name : row.requestId === batchId && row.rowNumber > 0));
      if (recorded.length) return {rows:recorded};
      if (currentReceipt) return visibleReceiptFailure();
      return {rows:root.CustomerTasks.historicalManualBatchFailures(batchId)
        .map(row => ({batchId,rowNumber:row.line,leadCode:row.leadCode,phone:row.phone,reason:row.reason}))};
    }
    function draw() {
      prepared = null;
      const result = logRows();
      const keyword = query.keyword.toLowerCase();
      const records = sorted((result.rows || []).filter(row=>!keyword ||
        [row.serial,row.leadCode,row.phone,row.reason].some(item=>
          String(item ?? '').toLowerCase().includes(keyword))), ['at']);
      const last = Math.max(1, Math.ceil(records.length / 10));
      query.page = Math.min(query.page,last);
      const pageRows = records.slice((query.page-1)*10,query.page*10).map(row =>
        '<tr data-batch-failure-row="'+e(row.serial)+'"><td>'+value(row.rowNumber)+'</td><td>'+value(row.leadCode)+'</td><td>'+value(row.phone)+'</td>'+
        '<td class="fnw-failure-reason">'+value(row.reason)+'</td><td>'+value(time(row.at))+'</td>'+
        '<td>'+(row.serial?'<button type="button" class="btn-link" data-batch-failure-detail="'+e(row.serial)+'">查看详情</button>':'—')+'</td></tr>').join('');
      panel.innerHTML = (listStatus ? '<p role="status">'+e(listStatus)+'</p>' : '') +
        '<form class="filter-panel fnw-failure-filter" data-batch-failure-filter>' +
        '<label class="field"><span>搜索</span><input type="search" name="keyword" data-batch-failure-keyword value="'+
        e(query.keyword)+'" placeholder="流水、线索编号、号码或原因"></label><div class="filter-actions">' +
        '<button type="submit" class="btn btn-primary">查询</button><button type="button" class="btn" data-batch-failure-reset>重置</button></div></form>' +
        (result.error ? '<p role="alert">'+e(result.error)+'</p>' :
          '<div class="table-scroll" role="region" tabindex="0" aria-label="失败记录"><table class="platform-table">'+
          '<thead><tr>'+['文件行号','线索编码','客户号码','失败原因','失败时间','操作']
            .map(title=>'<th scope="col">'+title+'</th>').join('')+'</tr></thead><tbody>'+
          (pageRows || '<tr><td colspan="6">本批次暂无可查看的失败记录。</td></tr>')+'</tbody></table></div>'+
          '<div class="list-toolbar"><span role="status">共 '+records.length+' 条记录</span><div class="table-actions">'+
          '<button type="button" class="btn" data-batch-failure-page="-1" '+(query.page===1?'disabled':'')+'>上一页</button>'+
          '<span>第 '+query.page+' / '+last+' 页</span><button type="button" class="btn" data-batch-failure-page="1" '+
          (query.page===last?'disabled':'')+'>下一页</button></div></div>');
    }
    function inspect(serial) {
      prepared = null;
      const row = logRows().rows?.find(item=>item.serial===serial);
      if (!row) return draw();
      const fields = [['失败流水号',row.serial],['失败原因',row.reason],
        ['导入批次／来件',row.batchId],['本地线索编码',row.leadCode],['任务 ID',row.taskId],['原请求编号',row.requestId],
        ['文件行号',row.rowNumber],['号码',row.phone],['失败时间',time(row.at)]];
      panel.innerHTML = '<section data-batch-failure-inspect><button type="button" class="btn-link" data-batch-failure-back>返回失败列表</button>'+
        '<dl class="bf-facts">'+fields.map(([label,item])=>'<div><dt>'+e(label)+'</dt><dd>'+value(item)+'</dd></div>').join('')+
        '</dl>' + (row.kind==='import' && parent.DBatchFailureLog.canDeleteImport(context) ?
          '<p>下载此条失败记录后可删除。</p>' +
          '<div class="table-actions"><button type="button" class="btn" data-batch-failure-download="'+e(row.serial)+'">下载 CSV</button>' +
          '<button type="button" class="btn" data-batch-failure-delete disabled>删除失败记录</button></div>' +
          '<p role="status" data-batch-failure-action-status></p>' : '') +
        '</section>';
      panel.querySelector('[data-batch-failure-back]')?.focus();
    }
    function actionStatus(message) {
      const node = panel.querySelector('[data-batch-failure-action-status]');
      if (node) node.textContent = message;
    }
    function download(serial) {
      const remove = panel.querySelector('[data-batch-failure-delete]');
      if (!remove || !logRows().rows?.some(row=>row.serial === serial)) return;
      prepared = null;
      remove.disabled = true;
      const result = parent.DBatchFailureLog.prepareImportExport(context,serial);
      if (!result.ok) return actionStatus(result.error);
      try {
        const row=result.row;
        const csv = field => {
          let cell=String(field ?? '');
          if (/^[\s]*[=+@-]|^[\t\r\n]/.test(cell)) cell="'"+cell;
          return '"'+cell.replace(/"/g,'""')+'"';
        };
        const rows = [['失败流水号','失败类型','导入批次／来件','本地线索编码','任务 ID','原请求编号','文件行号','号码','失败原因','失败时间'],
          [row.serial,'导入失败',row.batchId,row.leadCode,row.taskId,row.requestId,row.rowNumber,row.phone,row.reason,row.at]];
        const url = root.URL.createObjectURL(new root.Blob(['\uFEFF'+rows.map(cols=>cols.map(csv).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
        const link = root.document.createElement('a');
        link.href=url;
        link.download='导入失败-'+row.serial.replace(/[^A-Za-z0-9-]/g,'')+'.csv';
        root.document.body.appendChild(link);
        try {link.click();}
        finally {link.remove();root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);}
        prepared = result.token;
        remove.disabled = false;
        actionStatus('下载已发起。确认文件已保存后，可删除此条失败记录。');
      } catch (_) { actionStatus('下载未发起，记录未删除。'); }
    }
    function removeFailure() {
      if (!prepared || !root.confirm('确认已下载，并删除此条导入失败记录？此操作不影响成功名单、批次及任务。')) return;
      const result = parent.DBatchFailureLog.deleteExportedImport(context,prepared);
      if (!result.ok) {
        prepared=null;
        panel.querySelector('[data-batch-failure-delete]').disabled=true;
        return actionStatus(result.error);
      }
      listStatus='已删除该条导入失败记录。';
      draw();
    }
    panel.addEventListener('submit',event=>{
      if (!event.target.matches('[data-batch-failure-filter]')) return;
      event.preventDefault();
      const form = new root.FormData(event.target);
      Object.assign(query,{keyword:String(form.get('keyword') || '').trim(),page:1});
      draw();
    });
    panel.addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button || !inScope()) return;
      if (button.hasAttribute('data-batch-failure-detail')) inspect(button.dataset.batchFailureDetail);
      else if (button.hasAttribute('data-batch-failure-download')) download(button.dataset.batchFailureDownload);
      else if (button.hasAttribute('data-batch-failure-delete')) removeFailure();
      else if (button.hasAttribute('data-batch-failure-back')) draw();
      else if (button.hasAttribute('data-batch-failure-reset')) {
        Object.assign(query,{keyword:'',page:1});
        draw();
      } else if (button.hasAttribute('data-batch-failure-page')) {
        query.page = Math.max(1,query.page+Number(button.dataset.batchFailurePage));
        draw();
      }
    });
    draw();
    return true;
  }

  function showManualBatch(id) {
    if (!rows(root.CustomerTasks.manualBatches()).some(row => row.batchId === id)) return false;
    return navigate('customer-tasks', {batchId:id, batchDetail:true, preserveFilters:true});
  }

  function findBatchReceipt(id, source) {
    return (root.parent.DReview21InlineIntake?.readBatchReceipts(root) || [])
      .find(row => row.batchId === id && row.receiptSource === source);
  }

  function batchBusinessData(kind, id, source) {
    const parent = root.parent;
    const context = parent.DSession?.context();
    const frameScope = root.DNativeContext?.context;
    if (parent.DApp?.currentPage() !== 'PAGE-2204' || root.RouteRuntime?.snapshot?.()?.key !== 'customer-tasks' ||
        context?.scope.kind !== 'tenant' || !parent.DSession.allowed('PAGE-2204',context) ||
        frameScope?.account.id !== context.account.id || frameScope?.scope.id !== context.scope.id) return null;
    const intake = parent.DReview21InlineIntake;
    const tenantId = context.scope.id;
    const sourceFor = batch => {
      const row = {...batch,kind};
      return intake?.batchImportSources?.(root,[row])?.labels.get(row);
    };
    const receiptKey = receipt => JSON.stringify([receipt.batchId,receipt.receiptSource]);
    const baseFields = (code,name,phone) => [['线索编码',code],['客户称呼',name],['客户号码',phone]];
    const normalizeMethod = method => methods[method] || method;
    if (kind === 'receipt') {
      const receipt = findBatchReceipt(id,source);
      if (!receipt || receipt.importBatchId) return null;
      const facts = intake?.batchListTaskFacts?.(root,[receipt])?.get(receiptKey(receipt)) || {};
      const sourceLabel = sourceFor(receipt);
      return {...receipt,sourceLabel,records:[{
        recordId:receipt.batchId,businessCode:receipt.leadCode || receipt.originalKey,categoryName:receipt.categoryName,
        fields:{name:receipt.leadName,phone:receipt.leadPhone},ownerTenantId:tenantId,
        currentNode:facts.node,method:normalizeMethod(facts.method),target:facts.target,assigned:facts.assigned === true,
        updatedAt:facts.updatedAt || receipt.at,receipt,
        facts:{...facts,source:sourceLabel,sourceRef:receipt.name,
          status:receipt.counts?.failed ? '导入失败' : facts.status || receipt.receiptStatus,
          statusDetail:receipt.counts?.failed ? receipt.importFailureReason : facts.statusDetail}
      }]};
    }
    if (kind === 'manual') {
      const batch = root.CustomerTasks.readManualBatchBusiness(id);
      if (!batch) return null;
      const receipts = new Map((intake?.readBatchReceipts(root) || []).filter(row=>row.importBatchId === id)
        .map(receipt=>[receiptKey(receipt),receipt]));
      const taskFacts = intake?.batchListTaskFacts?.(root,[...receipts.values()]);
      const categoryName = root.CustomerBusiness.typeLabel(batch);
      const rule = [batch.assignmentRuleId,batch.assignmentRuleVersion ? 'v'+String(batch.assignmentRuleVersion).replace(/^v/i,'') : '']
        .filter(Boolean).join(' · ');
      const records = batch.rows.map(row => {
        const route = batch.routing.get(row.id);
        const key = JSON.stringify([route?.receiptId,route?.receiptSource]);
        const receipt = receipts.get(key), facts = taskFacts?.get(key) || {};
        return {recordId:row.id,businessCode:row.externalDocumentId,categoryName,
          fields:{name:row.name,phone:row.phone},ownerTenantId:tenantId,
          currentNode:facts.node,method:normalizeMethod(facts.method || row.method),
          target:facts.target || (!receipt ? row.taskName || row.taskId || (row.ownerId ? accountName(row.ownerId) : '') : ''),
          assigned:receipt ? facts.assigned === true : Boolean(row.taskId || row.ownerId),
          updatedAt:facts.updatedAt || row.updatedAt || batch.createdAt,receipt,
          originalFields:[...baseFields(row.externalDocumentId,row.name,row.phone),...(batch.importFields || [])
            .map(field=>[field.label,row.importedValues?.[field.key]])],
          facts:{...facts,source:'手工导入',sourceRef:batch.name || id,rule:facts.rule || rule,
            status:facts.status || route?.disposition || row.followup}};
      });
      return {name:batch.name,categoryName,sourceLabel:'手工导入',at:batch.createdAt,records};
    }
    if (kind !== 'batch') return null;
    const batch = rows(call('batches')).find(row=>row.batchId === id);
    if (!batch) return null;
    const imported = new Set((batch.rows || []).filter(row=>row.status === 'success' && row.recordId).map(row=>row.recordId));
    const records = rows(call('query',{})).filter(row=>row.batchId === id && imported.has(row.recordId));
    const batchFacts = parent.DReview21InlineHandoff?.readBusinessListFacts?.(root,records,id);
    const sourceLabel = sourceFor(batch);
    return {...batch,sourceLabel,records:records.map(row => {
      const snapshot = row.originalImportSnapshot;
      const facts = batchFacts?.get(row.recordId) || {};
      return {recordId:row.recordId,businessCode:row.businessCode,categoryName:row.categoryName || batch.categoryName,
        fields:row.fields,ownerTenantId:row.ownerTenantId,currentNode:row.currentNode?.name || row.nodeName,
        method:normalizeMethod(recordMethod(row)),target:executionTargetLabel(row),assigned:Boolean(executionResourceId(row)),
        updatedAt:row.updatedAt || row.createdAt, facts:{...facts,source:sourceLabel || facts.source,sourceRef:batch.name || id},
        originalFields:snapshot?.batchId === id ? [...baseFields(row.businessCode,snapshot.values?.name,snapshot.values?.phone),
          ...(snapshot.fields || []).map(field=>[field.label,snapshot.values?.[field.key || field.id]])] : []};
    })};
  }

  function batchBusinessColumns(records) {
    const value = input => e(input || '—');
    const columns = [
      {key:'businessCode',label:'业务编码',render:code=>'<strong>'+value(code)+'</strong>'},
      {key:'categoryName',label:'业务分类'},
      {key:'fields',label:'客户',render:fields=>value(fields?.name)+'<small class="fnw-secondary">'+value(fields?.phone)+'</small>'},
      {key:'ownerTenantId',label:'负责租户',render:id=>value(tenantName(id))},
      {key:'handlingMode'},
      {key:'currentNode',label:'当前节点',render:value},
      {key:'method',label:'呼叫方式',render:value},
      {key:'resourceId',label:'执行任务／坐席',render:(_,row)=>value(row.target)},
      {key:'executionPriority'}, {key:'workState'}, {key:'state'}, {key:'businessOutcome'},
      {key:'updatedAt',label:'更新时间',render:at=>e(time(at))},
      {key:'recordId',label:'操作',className:'action-column',render:(id,row)=>row.receipt || row.originalFields?.length ?
        '<button type="button" class="btn-link" data-batch-business-origin="'+e(id)+'">查看来件</button>' : '—'}
    ];
    businessListHeaderHelp(columns,records,new Map(records.map(row=>[row.recordId,row.facts])));
    columns[columns.length-1].help = '查看原始来件或本条线索的原始导入字段。';
    return columns;
  }

  function openBatchBusinessList(kind,id,source) {
    const load = () => batchBusinessData(kind,id,source);
    const initial = load();
    if (!initial) return false;
    const layer = 'fnw-batch-business-list';
    const query = {keyword:'',assignment:'',page:1};
    const info = [initial.name || id,initial.categoryName,initial.sourceLabel,time(initial.at)].filter(Boolean).join(' · ');
    ui.openLayer(layer,'<div class="layer-header"><div><h2>业务名单</h2><p>'+e(info)+'</p></div></div>'+
      '<div class="layer-body fnw-workspace" data-batch-business-list></div><div class="layer-footer">'+
      '<button type="button" class="btn" onclick="PlatformUI.closeLayer(\'fnw-batch-business-list\')">关闭</button></div>','wide');
    const panel = root.document.querySelector('#'+layer+' [data-batch-business-list]');
    function draw(batch=load()) {
      if (!batch) {
        panel.innerHTML = '<p role="alert">当前批次已无法查看。</p>';
        return;
      }
      const keyword = query.keyword.toLowerCase();
      const matches = batch.records.filter(row=>
        (!keyword || [row.businessCode,row.fields?.name,row.fields?.phone].some(value=>String(value ?? '').toLowerCase().includes(keyword))) &&
        (!query.assignment || row.assigned === (query.assignment === 'assigned')));
      const pages = Math.max(1,Math.ceil(matches.length/10));
      query.page = Math.min(pages,Math.max(1,query.page));
      const offset = (query.page-1)*10;
      panel.innerHTML = '<form class="filter-panel" data-batch-business-filter>'+
        field('关键词','<input id="fnw-batch-business-keyword" name="keyword" placeholder="业务编码、客户称呼或号码" value="'+e(query.keyword)+'">')+
        field('执行安排','<select id="fnw-batch-business-assignment" name="assignment">'+
          selectOptions([{id:'pending',name:'待分配'},{id:'assigned',name:'已分配'}],query.assignment,'id','name','全部')+'</select>')+
        '<div class="filter-actions"><button type="button" class="btn" data-batch-business-reset>重置</button>'+
        '<button type="submit" class="btn btn-primary">查询</button></div></form>'+
        '<div class="management-list-shell">'+table(batchBusinessColumns(matches),matches.slice(offset,offset+10),
          {rowOffset:offset,businessScrollLabel:'批次业务名单，横向滚动表格',sequenceHelp:'按本批次筛选后显示的顺序编号。',emptyText:'本批次暂无符合条件的业务'})+
        '<div class="list-toolbar"><span>共 '+matches.length+' 条</span><div class="table-actions">'+
        '<button type="button" class="btn" data-batch-business-page="-1" '+(query.page===1?'disabled':'')+'>上一页</button>'+
        '<span>'+query.page+' / '+pages+'</span><button type="button" class="btn" data-batch-business-page="1" '+
        (query.page===pages?'disabled':'')+'>下一页</button></div></div></div>';
    }
    panel.addEventListener('submit',event=>{
      if (!event.target.matches('[data-batch-business-filter]')) return;
      event.preventDefault();
      const values = new root.FormData(event.target);
      Object.assign(query,{keyword:String(values.get('keyword')||'').trim(),assignment:values.get('assignment')||'',page:1});
      draw();
    });
    panel.addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-batch-business-reset')) {
        Object.assign(query,{keyword:'',assignment:'',page:1});
        draw();
      } else if (button.hasAttribute('data-batch-business-page')) {
        query.page += Number(button.dataset.batchBusinessPage);
        draw();
      } else if (button.hasAttribute('data-batch-business-origin')) {
        const row = load()?.records.find(row=>row.recordId === button.dataset.batchBusinessOrigin);
        if (!row) { draw(); return; }
        if (row.receipt) showBatchReceipt(row.receipt.batchId,row.receipt.receiptSource);
        else if (row.originalFields?.length) {
          const fields = row.originalFields.map(([label,value])=>'<div><dt>'+e(label)+'</dt><dd>'+
            e(Array.isArray(value)?value.join('、'):value ?? '—')+'</dd></div>').join('');
          ui.openLayer('fnw-batch-receipt','<div class="layer-header"><h2>来件明细</h2></div>'+
            '<div class="layer-body"><h3>原始来件字段</h3><dl class="bf-facts">'+fields+'</dl></div>'+
            '<div class="layer-footer"><button type="button" class="btn" onclick="PlatformUI.closeLayer(\'fnw-batch-receipt\')">关闭</button></div>','wide');
        }
      }
    });
    draw(initial);
    return true;
  }

  function showReceiptBatch(id, source) {
    const receipt = findBatchReceipt(id,source);
    if (!receipt || receipt.importBatchId) return false;
    return navigate('customer-tasks',{batchId:id, receiptBatch:true, receiptSource:source, batchDetail:true, preserveFilters:true});
  }

  function receiptBatchDetail(options) {
    sync();
    view = 'list';
    workspaceSurface = 'batch';
    const receipt = findBatchReceipt(options.batchId,options.receiptSource);
    const back = button('返回导入批次','openBatches');
    if (!receipt || receipt.importBatchId) {
      return '<section class="platform-page fnw-workspace">' +
        ui.pageHeader('批次线索名单','当前批次已无法查看。',back) + '</section>';
    }
    const columns = [
      {key:'leadCode', label:'线索编码', render:value => e(value || '—')},
      {key:'leadName', label:'客户称呼', render:value => e(value || '—')},
      {key:'leadPhone', label:'客户号码', render:value => e(value || '—')},
      {key:'counts', label:'导入结果', render:counts => counts?.success === 1 ? '导入成功' : counts?.failed === 1 ? '导入失败' : '待核对'},
      {key:'taskId', label:'培育任务 ID', render:value => e(value || '—')},
      {key:'disposition', label:'处理去向', render:value => e(value || '—')},
      {key:'batchId', label:'操作', className:'action-column', render:id => '<button type="button" class="btn-link" onclick="' +
        requestJs('showBatchReceipt',id,receipt.receiptSource) + '">查看来件</button>'}
    ];
    const sourceLabel = root.parent.DReview21InlineIntake?.batchImportSources(root,[receipt]).labels.get(receipt);
    const batchInfo = [receipt.categoryName,sourceLabel,time(receipt.at)].filter(Boolean);
    return '<section class="platform-page fnw-workspace" data-receipt-batch-leads>' + ui.pageHeader('批次线索名单','',back) +
      '<div class="fnw-note"><strong>' + e(receipt.name || receipt.batchId) + '</strong> · ' + e(batchInfo.join(' · ')) +
      '</div><div class="management-list-shell">' + table(columns,[receipt]) + '</div></section>';
  }

  function showBatchReceipt(id, source) {
    const receipt = findBatchReceipt(id,source);
    if (!receipt) return false;
    const layer = 'fnw-batch-receipt';
    const close = 'PlatformUI.closeLayer(&quot;' + layer + '&quot;)';
    const valueText = value => {
      if (value == null || value === '') return '—';
      return typeof value === 'object'
        ? Object.entries(value).map(([key, item]) => key + ' ' + String(item ?? '—')).join(' · ') || '—'
        : String(value);
    };
    const facts = items => '<dl class="bf-facts">' + items.map(([label,value]) =>
      '<div><dt>' + e(label) + '</dt><dd>' + e(valueText(value)) + '</dd></div>').join('') + '</dl>';
    const originalFields = receipt.skynet ?
      '<section class="skynet-receipt-section"><h3>原始来件字段</h3>' + facts(receipt.values) + '</section>' : '';
    ui.openLayer(layer, '<div class="layer-header"><h2>' + (receipt.skynet ? '天网来件明细' : '来件明细') +
      '</h2><button type="button" aria-label="关闭" onclick="' + close + '">×</button></div>' +
      '<div class="layer-body"' + (receipt.skynet ? ' data-skynet-batch-detail="' + e(id) + '"' : '') + '>' +
      facts(receipt.importBatchId ? [['导入批次',receipt.importBatchId], ...receipt.details] : receipt.details) +
      originalFields + '</div><div class="layer-footer">' +
      '<button type="button" class="btn" onclick="' + close + '">关闭</button>' +
      (receipt.canResume ? '<button type="button" class="btn" data-skynet-resume>继续处理本次来件</button>' : '') +
      '</div>', receipt.skynet ? 'wide' : 'small');
    const detail = root.document.getElementById(layer);
    const resume = detail.querySelector('[data-skynet-resume]');
    if (resume) resume.onclick = () => {
      const accepted = root.parent.DReview21InlineIntake?.resumeSkynetReceipt(root, id, () => { resume.disabled = false; });
      if (accepted) resume.disabled = true;
    };
    return true;
  }

  function businessListSamples() {
    const session = root.parent.DSession;
    const context = session?.context();
    const access = actor();
    if (root.parent.DApp?.currentPage() !== 'PAGE-2226' || context?.scope.kind !== 'tenant' ||
        !session.allowed('PAGE-2226',context) || !access.valid || access.regulationOnly ||
        access.tenantId !== context.scope.id || root.DBusinessRegulation?.current?.()) return [];
    return (root.parent.DBusinessListSamples || []).filter(row => row.ownerTenantId === access.tenantId);
  }

  function businessListSampleMatches(row) {
    const search = [row.businessCode,row.fields?.name,row.fields?.phone].join(' ').toLowerCase();
    const assigned = Boolean(executionResourceId(row));
    return (!filters.keyword || search.includes(filters.keyword.toLowerCase())) &&
      (!filters.categoryId || filters.categoryId === row.categoryId) &&
      (!filters.assignment || assigned === (filters.assignment === 'assigned')) &&
      (!filters.status || filters.status === recordState(row));
  }

  function businessListFactColumns() {
    return [
      {key:'handlingMode', label:'接入来源', help:'取原导入记录或来件回执，副行显示对应的批次号或来件编号。',
        values:facts => [facts.source,facts.sourceRef]},
      {key:'executionPriority', label:'分配规则', help:'取原来件或批次保存的分配规则名称和版本。',
        values:facts => [facts.rule]},
      {key:'workState', label:'当前办理状态', help:'取已关联任务或业务的当前办理状态，副行显示记录的等待或处理原因。',
        values:facts => [facts.status,facts.statusDetail]},
      {key:'state', label:'最近回访', help:'显示这条业务或任务最近一次已保存回访的时间和结果。',
        values:facts => [facts.visitAt ? time(facts.visitAt) : '',facts.visitResult]},
      {key:'businessOutcome', label:'下发进展', help:'取对应任务轮次的下发记录和回执，或原业务已关联的结果交接记录。',
        values:facts => [facts.delivery,facts.deliveryDetail]}
    ];
  }

  function businessListHeaderHelp(columns, records, scopedFacts) {
    const definitions = {
      businessCode:'单条业务的识别编号，可用来搜索并打开详情。',
      categoryName:'该业务当前归属的二级业务分类。',
      fields:'业务记录中的客户称呼和联系电话。',
      ownerTenantId:'当前负责办理这条业务的租户。',
      currentNode:'流程当前所处的节点。直接跟进的业务显示直接跟进。',
      method:'当前办理环节使用的呼叫方式，例如人工外呼、预外呼或 AI 外呼。',
      resourceId:'当前安排的执行任务或坐席。尚无执行对象时显示待分配。',
      updatedAt:'业务最近一次更新的时间。缺少更新时间时取创建时间，按北京时间显示。',
      recordId:'查看本条业务详情。实际业务按权限提供可用的办理操作。'
    };
    const realRows = records.filter(row => !row.listSample);
    const facts = scopedFacts || (realRows.length ? root.parent.DReview21InlineHandoff?.readBusinessListFacts?.(root,realRows) : null);
    const replacements = new Map(businessListFactColumns().map(column => [column.key,column]));
    for (const column of columns) {
      const replacement = replacements.get(column.key);
      if (!replacement) {
        column.help = definitions[column.key];
        continue;
      }
      column.label = replacement.label;
      column.help = replacement.help;
      column.render = (_,row) => {
        const data = row.listSample ? row.listFacts : facts?.get(row.recordId);
        const [value,detail] = replacement.values(data || {});
        return e(value || '—') + (detail ? '<small class="fnw-secondary">' + e(detail) + '</small>' : '');
      };
    }
  }

  function openBusinessListSample(id) {
    const row = businessListSamples().find(item => item.recordId === id);
    if (!row) return false;
    const nodeType = row.currentNode?.type;
    const callMethod = methods[recordMethod(row)] || (nodeType === 'TRANSFER' ? '先转交' : nodeType === 'END' ? '无需呼叫' : '待确定');
    const fields = [
      ['业务编码',row.businessCode], ['业务分类',row.categoryName], ['负责租户',tenantName(row.ownerTenantId)],
      ['客户称呼',row.fields.name], ['客户号码',row.fields.phone],
      ['当前节点',isDirect(row) ? '直接跟进' : row.currentNode?.name || '未明确'], ['呼叫方式',callMethod],
      ['执行任务／坐席',executionTargetLabel(row)],
      ...businessListFactColumns().map(column => [column.label,column.values(row.listFacts || {}).filter(Boolean).join(' · ')]),
      ['更新时间',time(row.updatedAt || row.createdAt)]
    ];
    const facts = '<dl class="bf-facts">' + fields.map(([label,value]) =>
      '<div><dt>' + e(label) + '</dt><dd>' + e(value || '—') + '</dd></div>').join('') + '</dl>';
    ui.openLayer('fnw-business-list-sample','<div class="layer-header"><h2>模拟业务详情</h2></div>' +
      '<div class="layer-body">' + facts + (row.sampleSummary ? '<p>' + e(row.sampleSummary) + '</p>' : '') + '</div><div class="layer-footer">' +
      '<button type="button" class="btn" onclick="PlatformUI.closeLayer(\'fnw-business-list-sample\')">关闭</button></div>','wide');
    return true;
  }

  const cloud = window.DNativeModules.cloud;
  const manualFunctions = [batchPageScope, canImportManualBatch, legacyBatchCanAssign, manualBatchCategories, manualBatchSelected, manualBatchFamilyChanged,
    manualBatchSchemaIssue, manualBatchSampleValue, fillManualBatchSample, manualBatchInput,
    fitManualBatchDrawer, setManualBatchStep, openManualImport, showManualBatchSchema, updateManualBatchConfirm,
    previewManualBatch, commitImportBatchResult, confirmManualBatch, recordManualImportErrors, finishManualBatch, processManualBatch,
    isCustomerBatch, selectableCustomerBatch, manualBatches, historicalManualBatchFailures, visibleBatchImportErrors, renderManualBatch, manualBatchResults, manualBatchReceiptButton, readManualBatchBusiness,
    quotaDay, batchSeat, batchQuotaRecord, manualBatchSeatUsage,
    planBatchQuota, batchQuotaReason, recordBatchQuotaCall].map(fn => fn.toString()).join('\n');
  cloud.html = cloud.html
    .replace('  function openUnifiedImport(){', manualFunctions + '\n  function openUnifiedImport(){')
    .replace(/manager\(\)&&b\.errors\?\.length\?[^\n]+/,part=>part.replace(/b\.errors\??/g,'visibleBatchImportErrors(b)'))
    .replace(/  function commitImportBatch\(batch\) \{[\s\S]*?\n  \}/,
      "  function commitImportBatch(batch) { return commitImportBatchResult(batch).status === 'saved'; }")
    .replace('return manager()?scoped:scoped.filter(b=>b.rows.some(owned));}',
      'return manager()?scoped:scoped.filter(b=>rows(b).length);}')
    .replace('  function rows(b){return manager()?b.rows:b.rows.filter(owned);}', `  function rows(b){
    if(manager())return b.rows;
    if(b.manualBatch===true&&b.ruleDriven===true&&batchPageScope()){
      const ids=new Set(parent.DReview21InlineIntake?.manualBatchOwnedRowIds(window,b)||[]);
      return b.rows.filter(row=>ids.has(row.id));
    }
    return b.rows.filter(owned);
  }`)
    .replace('function templateImportColumns(){', 'function templateImportColumns(){if(templateImportMeta?.manualBatch&&manualBatchSchemaIssue())return [];')
    .replace("host=document.getElementById('customer-import-schema');if(host)host.innerHTML='<table",
      "host=document.getElementById('customer-import-schema');if(templateImportMeta?.manualBatch){showManualBatchSchema(meta,columns,host);return;}if(host)host.innerHTML='<table")
    .replace('function importCategoryMeta(){', 'function importCategoryMeta(){if(templateImportMeta?.manualBatch)return flowLatest(manualBatchSelected());')
    .replace("if(!dCustomerSchema().length)return '请先选择业务类型';",
      "if(templateImportMeta?.manualBatch&&!document.getElementById('customer-import-primary-type')?.value)return '请先选择一级业务分类';if(!dCustomerSchema().length)return templateImportMeta?.manualBatch?(manualBatchSchemaIssue()||'请选择该一级下的二级业务分类'):'请先选择业务类型';")
    .replace('function templateTypeChanged(){invalidateTemplatePreview();', 'function templateTypeChanged(){invalidateTemplatePreview();dCustomerReadiness();')
    .replace('templatePreview=null;importRevision++;const host=', 'templatePreview=null;if(templateImportMeta?.manualBatch)setManualBatchStep(false);importRevision++;const host=')
    .replace('function dCustomerReadiness(){', 'function dCustomerReadiness(){if(templateImportMeta?.manualBatch&&templatePreview){updateManualBatchConfirm();return;}')
    .replace('function dConfigureImportMapping(){', 'function dConfigureImportMapping(){if(templateImportMeta?.manualBatch)return false;')
    .replace('function previewTemplateImport(){if(templateImportBusy', 'function previewTemplateImport(){if(templateImportMeta?.manualBatch)return previewManualBatch();if(templateImportBusy')
    .replace('function confirmTemplateImport(){if(!templatePreview', 'function confirmTemplateImport(){if(templateImportMeta?.manualBatch)return confirmManualBatch();if(!templatePreview')
    .replace('function fillTemplateSample(){','function fillTemplateSample(){if(templateImportMeta?.manualBatch)return fillManualBatchSample();')
    .replace('async function dCustomerDownloadTemplate(format){', "async function dCustomerDownloadTemplate(format){const issue=templateImportMeta?.manualBatch&&manualBatchSchemaIssue();if(issue){showToast(issue,'warning');return false;}")
    .replace('window.CustomerTasks={configureImportMapping:', 'window.CustomerTasks={canImportManualBatch,manualBatches,historicalManualBatchFailures,readManualBatchBusiness,manualBatchSeatUsage,renderManualBatch,openManualBatch:openManualImport,manualBatchFamilyChanged,configureImportMapping:')
    .replace('function detail(b){\n    const rs=sortRowsForDisplay(rows(b).filter(r=>(!manager()||',
      'function detail(b){\n    const readOnlyBatch=!legacyBatchCanAssign(b);\n    const routeByRow=manualBatchResults(b);\n    const ruleResults=!!batchPageScope()&&(b.ruleDriven===true||routeByRow.size>0);\n    const rs=sortRowsForDisplay(rows(b).filter(r=>(readOnlyBatch||!manager()||')
    .replace("&&(!status||outcome(r)===status)).map(r=>({...r,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt})));\n    const showAssignment=!manager()||assignmentView!=='pending'||rs.some(r=>r.method||assigned(r));",
      "&&(ruleResults||!status||outcome(r)===status)).map(r=>({...r,batchCreatedAt:b.createdAt,batchUpdatedAt:b.updatedAt})));\n    const showAssignment=!ruleResults&&(readOnlyBatch||!manager()||assignmentView!=='pending'||rs.some(r=>r.method||assigned(r)));")
    .replace("CustomerBusiness.typeLabel(b)+' · '+summary(rows(b))", "CustomerBusiness.typeLabel(b)+' · '+(ruleResults?'客户 '+rows(b).length:summary(rows(b)))")
    .replace(/<label class="field">跟进状态<select id="customer-status"><option value="">全部<\/option>'\+\['待联系'[^\n]+?<\/select><\/label>/,
      markup => "'+(ruleResults?'':('"+markup+"'))+'")
    .replace("(manager()?'<div class=\"customer-status-tabs\"", "(!readOnlyBatch&&manager()?'<div class=\"customer-status-tabs\"")
    .replaceAll("(manager()&&assignmentView!=='assigned'?", "(!readOnlyBatch&&manager()&&assignmentView!=='assigned'?")
    .replace("(manager()&&assigned(r)&&reassignable(r,b)?", "(!readOnlyBatch&&manager()&&assigned(r)&&reassignable(r,b)?")
    .replace("emptyText:manager()&&assignmentView==='pending'?", "emptyText:!readOnlyBatch&&manager()&&assignmentView==='pending'?")
    .replace('function reassignable(r,b){return !r.wizardImportReservation', 'function reassignable(r,b){return legacyBatchCanAssign(b)&&!r.wizardImportReservation')
    .replace('const item=row(itemId);if(!item||!missingTaskRecoverable(item.r,item.b))',
      'const item=row(itemId);if(!item||!legacyBatchCanAssign(item.b)||!missingTaskRecoverable(item.r,item.b))')
    .replace("+(missingTaskRecoverable(r,b)?", "+(!readOnlyBatch&&missingTaskRecoverable(r,b)?")
    .replaceAll("navigateTo('customer-tasks',{batchId:selectedBatch});", "navigateTo('customer-tasks',{batchId:selectedBatch,batchDetail:parent.DApp?.currentPage()==='PAGE-2204'});")
    .replace("label:CustomerBusiness.codeLabel(b),render:v=>esc(v||'—')},...(showAssignment?", "label:b.codeLabel||CustomerBusiness.codeLabel(b),render:v=>esc(v||'—')},...(b.importFields||[]).map(field=>({key:'importedValues',label:field.label,render:v=>esc(v?.[field.key]||'—')})),...(showAssignment?")
    .replace("{key:'id',label:'本批次最近通话',render:(_,r)=>esc(callResult(r))},{key:'id',label:'跟进状态',render:(_,r)=>esc(outcome(r))},{key:'id',label:'操作',",
      "...(ruleResults?[{key:'id',label:'培育任务 ID',render:id=>'<span data-manual-batch-task>'+esc(routeByRow.get(id)?.taskId||'—')+'</span>'},{key:'id',label:'办理结果',render:id=>'<span data-manual-batch-disposition>'+esc(routeByRow.get(id)?.disposition||'未取得办理结果')+'</span>'},{key:'id',label:'操作',render:id=>manualBatchReceiptButton(routeByRow.get(id))}]:[{key:'id',label:'本批次最近通话',render:(_,r)=>esc(callResult(r))},{key:'id',label:'跟进状态',render:(_,r)=>esc(outcome(r))},{key:'id',label:'操作',")
    .replace("+(r.method&&r.method!=='人工外呼'&&!r.taskId?'<span> 需重新分配任务</span>':'')}\n    ],rs",
      "+(r.method&&r.method!=='人工外呼'&&!r.taskId?'<span> 需重新分配任务</span>':'')}])\n    ],rs")
    .replace("if(!b)return false;\n    if(method!=='人工外呼'&&!guardLegacyTask(ownerId,b))", "if(!legacyBatchCanAssign(b)||b.manualBatch&&!canImportManualBatch())return false;\n    if(method!=='人工外呼'&&!guardLegacyTask(ownerId,b))")
    .replace("if(!manager()||!b)return;if(!ids.length)return showToast('请先勾选需要分配的客户','warning');",
      "if(!manager()||!legacyBatchCanAssign(b))return;if(!ids.length)return showToast('请先勾选需要分配的客户','warning');")
    .replace("chosen.forEach(r=>{r.history.push({at:now(),action:'分配',method,targetId:ownerId,", "let quotaPlan;try{quotaPlan=planBatchQuota(b,chosen,method,ownerId);}catch(error){showToast(error.message,'warning');return false;}\n    chosen.forEach(r=>{if(quotaPlan.has(r.id))r.reviewQuota=quotaPlan.get(r.id);r.history.push({at:now(),action:'分配',method,targetId:ownerId,")
    .replace("map(c=>({id:c.account.accountId,name:c.seat.userName+' · '", "map(c=>({id:c.account.accountId,reason:batchQuotaReason(b,method,c.account.accountId),name:c.seat.userName+' · '")
    .replace("+options.map(o=>'<option value=\"'+esc(o.id)+'\">'+esc(o.name)+'</option>').join('')+'</select></label>'+(!options.length?", "+options.map(o=>'<option value=\"'+esc(o.id)+'\"'+(o.reason?' disabled':'')+'>'+esc(o.name+(o.reason?' · '+o.reason:''))+'</option>').join('')+'</select></label>'+(!options.length?")
    .replace('item.r.activeCallId=call.callId;if(!item.r.calls.some', 'item.r.activeCallId=call.callId;recordBatchQuotaCall(item.b,item.r,call,false);if(!item.r.calls.some')
    .replace('if(!active&&i<0&&!receiving)return false;\n    const snapshot=callSnapshot(call);', "if(!active&&i<0&&!receiving)return false;\n    if(receiving&&call.agentAnswerResult==='已接听')recordBatchQuotaCall(b,r,call,true);\n    const snapshot=callSnapshot(call);")
    .replace('  window.BusinessFlowStore={directFollowupContext,', () => manualBatchConflicts.toString() + '\n  window.BusinessFlowStore={manualBatchConflicts,directFollowupContext,')
    .replace(/  function batchList\(options=\{\}\)\{[\s\S]*?\n  (?=function batchDetail\()/, () =>
      [batchList,showBatchImportFailures,showManualBatch,findBatchReceipt,batchBusinessData,batchBusinessColumns,
        openBatchBusinessList,showReceiptBatch,receiptBatchDetail,showBatchReceipt]
        .map(fn=>fn.toString()).join('\n  ') + '\n  ')
    .replace("function batchDetail(options={}){const ret=call('batches')", "function batchDetail(options={}){if(options.receiptBatch)return receiptBatchDetail(options);const manual=root.CustomerTasks.renderManualBatch(options);if(manual!==null)return manual;const ret=call('batches')")
    .replace('if(options.batchId)return prepareWorkspaceDirectory(options);},captureNavigationState',
      'if(options.batchId&&!options.receiptBatch)return prepareWorkspaceDirectory(options);},captureNavigationState')
    .replace("function canArrange(row){return writable(row)&&actor().roleCode==='ADMIN'",
      "function canArrange(row){return !['PAGE-2204','PAGE-2226','PAGE-2227'].includes(root.parent.DApp?.currentPage()) && !(view==='detail'&&recordReturn?.route==='customer-tasks') && writable(row)&&actor().roleCode==='ADMIN'")
    .replace('  function recordList(options={}){', () =>
      [businessListSamples,businessListSampleMatches,businessListFactColumns,businessListHeaderHelp,openBusinessListSample]
        .map(fn=>fn.toString()).join('\n  ') + '\n  function recordList(options={}){')
    .replace('const {result,list:all}=readRecords(),scoped=', `const mainBusinessList=workspaceSurface==='records'&&root.parent.DApp?.currentPage()==='PAGE-2226';
    if(mainBusinessList){filters.queue='';if(!options.batchId)delete filters.batchId;}
    const {result,list:real}=readRecords();
    const fixtures=mainBusinessList&&result.status==='success'?businessListSamples():[];
    const all=fixtures.length?sorted([...real,...fixtures.filter(businessListSampleMatches)],['createdAt']):real;
    const scoped=`)
    .replace("const categories=categoryRows(),toolbar=", `const categories=[...categoryRows()];
    const knownCategories=new Set(categories.map(row=>row.categoryId));
    for(const fixture of fixtures)if(!knownCategories.has(fixture.categoryId)){
      knownCategories.add(fixture.categoryId);
      categories.push({categoryId:fixture.categoryId,name:fixture.categoryName});
    }
    const toolbar=`)
    .replace("requestJs('openRecord',row.recordId)+'\"><strong>'+e(v||row.code)",
      "requestJs(row.listSample?'openBusinessListSample':'openRecord',row.recordId)+'\"><strong>'+e(v||row.code)")
    .replace("render:(id,row)=>nextAction(row)+(work(row).nextAction!=='openRecord'?button('详情','openRecord',[id]):'')}];\n    const chosen=",
      "render:(id,row)=>row.listSample?button('详情','openBusinessListSample',[id]):workspaceSurface==='batch'?button('详情','openRecord',[id]):nextAction(row)+(work(row).nextAction!=='openRecord'?button('详情','openRecord',[id]):'')}];\n    columns.shift();\n    if(mainBusinessList)businessListHeaderHelp(columns,list.slice(start,start+10));\n    const chosen=")
    .replace("workspaceSurface==='batch'?'批次业务名单':'业务名单','保留原单条、批量手动分配和待分配队列；分配不会自动呼叫。'",
      "workspaceSurface==='batch'?'批次业务名单':'业务名单',workspaceSurface==='batch'?'查看本批次业务和办理结果。':'查看业务进展、原任务及办理记录。'")
    .replace("button(workspaceSurface==='batch'?'返回导入批次':'查看导入批次','openBatches'))+notice()+toolbar+workQueue(scoped)",
      "(mainBusinessList?'':button(workspaceSurface==='batch'?'返回导入批次':'查看导入批次','openBatches')))+notice()+toolbar+(mainBusinessList?'':workQueue(scoped))")
    .replace("const policy=typeof S()?.contactPolicyContext", "const policy=!mainBusinessList&&typeof S()?.contactPolicyContext")
    .replace("+'<div class=\"management-list-shell\">'+ui.toolbar(button('手动分配所选业务'",
      "+'<div class=\"management-list-shell\">'+(workspaceSurface==='batch'||mainBusinessList?'':ui.toolbar(button('手动分配所选业务'")
    .replace("button('手动分配所选业务','openSelectedAssign',[],!canAssignSelected)+", '')
    .replace("button('发起所选呼叫','openBatchStart',[],!writable()||!selected.size)+", '')
    .replace("button('查看全部业务','clearBatch',[],!filters.batchId))+'<p class=\"field-hint\">批量发起仅适用于同组AI或预外呼；每条业务分别核验，受理不计为实际拨打。同号受限记录不会自动续拨。</p>'",
      "button('查看全部业务','clearBatch',[],!filters.batchId)))")
    .replace("{rowOffset:start,emptyText:'当前队列暂无业务，请从业务分类导入名单或调整筛选条件'}",
      "{rowOffset:start,businessScrollLabel:mainBusinessList?'业务名单，横向滚动表格':undefined,sequenceHelp:mainBusinessList?'按当前筛选和排序后的顺序编号，翻页时接续。':undefined,emptyText:mainBusinessList?'当前筛选暂无业务':'当前批次暂无业务'}")
    .replace("columns=[{key:'__listSequence',label:'序号',width:'64px'},...columns];",
      "columns=[{key:'__listSequence',label:'序号',width:'64px',help:opts.sequenceHelp},...columns];")
    .replace('<div class="table-scroll"><table class="platform-table"><thead><tr>${head}',
      '<div class="table-scroll"${opts.businessScrollLabel ? ` data-business-table-scroll role="region" tabindex="0" aria-label="${escape(opts.businessScrollLabel)}"` : \'\'}><table class="platform-table"><thead><tr>${head}')
    .replace('setQueue,openBatchStart,openReclassify,', 'setQueue,openReclassify,')
    .replace("batchFilters={keyword:value('fnw-batch-keyword').trim(),categoryId:value('fnw-batch-category')}", "batchFilters={keyword:value('fnw-batch-keyword').trim(),categoryId:value('fnw-batch-category'),source:value('fnw-batch-source'),from:value('fnw-batch-from'),to:value('fnw-batch-to')}")
    .replace('root.FourNodeWorkspace={profileServices,', 'root.FourNodeWorkspace={showManualBatch,showReceiptBatch,showBatchReceipt,showBatchImportFailures,openBatchBusinessList,openBusinessListSample,profileServices,')
    .replace("FourNodeWorkspace:new Set(['query','reset','setPage'", "FourNodeWorkspace:new Set(['openBatchBusinessList','queryBatches','resetBatches','query','reset','setPage'")
    .replace("    if(!readHandler(control.getAttribute('onclick')||''))", `    // The batch drawer delegates these read-only controls instead of using inline handlers.
    if(control.matches('#fnw-batch-business-list [data-batch-business-list] button:is([data-batch-business-reset],[data-batch-business-page],[data-batch-business-origin],[type=submit])'))return;
    if(!readHandler(control.getAttribute('onclick')||''))`)
    .replace("if(reader(event.target)){event.preventDefault();event.stopImmediatePropagation();showToast('当前账号为只读权限','warning');}",
      "if(reader(event.target)&&!event.target.matches('#fnw-batch-business-list form[data-batch-business-filter]')){event.preventDefault();event.stopImmediatePropagation();showToast('当前账号为只读权限','warning');}")
    .replace('</head>', `<style>
      @media (min-width: 601px) {
        body[data-domain="CLOUD_CONTACT_CENTER"] .fnw-batches-page .filter-panel .field :is(input, select) {
          flex-basis: var(--batch-filter-width, 146px); width: var(--batch-filter-width, 146px);
        }
        .fnw-batches-page #fnw-batch-keyword { --batch-filter-width: 176px; }
        .fnw-batches-page .filter-panel input[type="date"] { --batch-filter-width: 122px; }
      }
      .fnw-batches-page .list-toolbar { flex-wrap: wrap; }
      .fnw-batches-page .platform-table { table-layout: fixed; }
      .fnw-batches-page .platform-table thead th {
        height: 48px; padding-block: 8px; vertical-align: middle; line-height: 20px;
      }
      .fnw-batches-page .platform-table .fnw-batch-name,
      .fnw-batches-page .platform-table .fnw-secondary { overflow-wrap: anywhere; }
      .fnw-workspace:has([data-business-table-scroll]) { max-width: none; }
      .fnw-workspace [data-business-table-scroll] {
        width: 100%; max-width: 100%; overflow-x: auto; overscroll-behavior-x: contain;
      }
      .fnw-workspace [data-business-table-scroll] > .platform-table { min-width: 1680px; }
      .fnw-workspace [data-business-table-scroll] > .platform-table thead th {
        height: 48px; padding-block: 8px; vertical-align: middle; line-height: 20px;
      }
      .fnw-workspace [data-business-table-scroll]:focus-visible { outline: 2px solid #1677ff; outline-offset: -2px; }
      .fnw-workspace [data-business-table-scroll]::-webkit-scrollbar { height: 10px; }
      .fnw-workspace [data-business-table-scroll]::-webkit-scrollbar-thumb { border: 2px solid #fff; border-radius: 6px; background: #a9b4c2; }
      #fnw-batch-business-list > .layer-panel.wide { width: min(96vw, 1860px); max-width: none; }
      .skynet-receipt-section { margin-top: 20px; }
      [data-skynet-batch-detail] dd { overflow-wrap: anywhere; }
      [data-batch-failure-logs] .table-scroll { margin-top: 12px; }
      [data-batch-failure-logs] .platform-table td { overflow-wrap: anywhere; }
      [data-batch-failure-logs] .fnw-failure-reason { min-width: 160px; white-space: normal; }
      [data-batch-failure-inspect] dd { overflow-wrap: anywhere; }
    </style></head>`);
})();
