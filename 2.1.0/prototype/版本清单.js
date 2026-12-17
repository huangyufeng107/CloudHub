/* Generated from project memory (draft projection); project_versions export-index overrides it after opening a version. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || !script.hasAttribute('data-project-version-index')) return;
  const data = JSON.parse("{\"schema\":\"project-version-index@1\",\"generated_at\":\"2026-12-16T15:03:46+08:00\",\"project\":{\"id\":\"\",\"name\":\"待确认\"},\"current_version_id\":\"VERSION-DRAFT\",\"versions\":[{\"version_id\":\"VERSION-DRAFT\",\"label\":\"待确认（草稿，未开版）\",\"stages\":[{\"name\":\"analysis\",\"status\":\"draft\",\"snapshot_id\":null,\"approvals\":{\"baseline\":{\"status\":\"pending\"}}},{\"name\":\"product\",\"status\":\"draft\",\"snapshot_id\":null,\"approvals\":{\"business\":{\"status\":\"pending\"},\"operations\":{\"status\":\"pending\"}}},{\"name\":\"development\",\"status\":\"draft\",\"snapshot_id\":null,\"approvals\":{\"joint\":{\"status\":\"pending\"}}}],\"changes\":[{\"change_id\":\"CHANGE-001\",\"summary\":\"创建项目基础框架。\",\"impact_ids\":[],\"status\":\"proposed\",\"public_pages\":[],\"date\":\"2026-12-16\"}],\"snapshots\":[]}],\"content_id\":\"6fe5315b31041a228d314e6efffa5c8cf1a5578dc6ddf687b75103c5facb7543\"}");
  Object.defineProperty(window, 'ProjectVersionIndex', {
    value: Object.freeze({ schema: 'project-version-script@1', data, content_id: data.content_id }),
    writable: false, configurable: false
  });
})();
