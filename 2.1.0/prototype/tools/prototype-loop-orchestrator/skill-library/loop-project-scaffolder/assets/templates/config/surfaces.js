/* 端配置：默认单端（后台）。
   多端项目在 surfaces 里追加一条 { key, label, mode: 'mobile', menu: [...] } 即可，
   工作台会自动出现端切换栏；页面 key 需与 config/nav.js 的 menu 对应。 */
window.__WORKBENCH_CONFIG__ = {
  title: '原型',
  version: 'v1.0.0',
  surfaces: [
    { key: 'admin', label: 'B 端', mode: 'admin', menu: [] }
  ]
};
