# r10 原型证据摘录

这是本地原型实现/验证证据，不代替用户确认或正式供应商接口文档。原型内的本地存储、示例语音库和定时补跑不表示生产能力已验收。

## 当前源文件指纹

- `docs/decisions.md` · SHA-256 `2a06160be9fc786b137f34a4a8da8a78d0f4b2e232b5cc3caf2fdce1442f4a25`
- `memory/change-log.md` · SHA-256 `085847cf9dbfd6a5eaf669dff5382904e2626e24bbd80213819f3d5901e7eec5`
- `memory/verification-log.md` · SHA-256 `d57eaa26585ef36a6870281abe2e7f0b44949c2eacb4b77bf953dc521afe0af2`
- `js/integration-applications.js` · SHA-256 `6b2cf6c5dd685b84ebab4d309568a63f74ca0cfd95eaef7835985b3aa9f5b744`
- `js/agent-bindings-page.js` · SHA-256 `1d4ef7c7b26932ea4457bee1cd5b51e8c6d7c28ffb53c48b24f9520283d6ccc6`
- `js/skynet-config.js` · SHA-256 `8cbfbde683138bb20da35dabd547e4540ebb9ab6ab2bc17fa5173fd2b479c3b6`
- `js/skynet-config-flow.js` · SHA-256 `692c7232f830af545225a239e2035f2434ecf6a6ecf1a0be37a6002a5a828aad`
- `js/skynet-config-pages.js` · SHA-256 `41e6878a5649a832b4c2e41a76c8295c3e2ea592154c03e0c6144defaeca7ea0`
- `js/workbench.js` · SHA-256 `6f99fca4a247576cec707246a0e705ca7b8b9838ae9acb484e46672023a8d631`
- `js/lead-rating-rules.js` · SHA-256 `d2ce7f704673bb718c7fd85ab8a4e7f00d9d14528abd748d8d04a7d8045d588b`
- `js/lead-rating-workbench.js` · SHA-256 `f0abbde31b91b0d75b7aee453b47b66ee5d728d8debc3493042c1e6edc276bb3`
- `js/workbench-followup-history.js` · SHA-256 `685584bbc909a836d48b7f90ec6c5ca487e9a99bc4b640a44324574f0f4583c3`
- `js/workbench-ai-profile.js` · SHA-256 `9dacfa30377ddad1cbfb0d022ecc2c620b0a82d74dcc5d42bde67548766d86d6`
- `js/quality-inspection-scheduler.js` · SHA-256 `00b8495a46db9cd6e4910c3f60f191db153dade48cd5941733a60a588c390a42`
- `js/quality-model-config-store.js` · SHA-256 `b8b5e8f4f4cc5868d00b9caa33017b523b3f5e941c041b0ef96dfcba619af65c`
- `js/customer-profile-records.js` · SHA-256 `2432aa835f6f275af985db8726ff8129568805129e07bd294b8cc5d930c8c755`
- `js/import-batches.js` · SHA-256 `70a67c1186d5edcb4518374e0064edd44fffb347c9c5bf8b45d6efc067e34920`

## 最终业务口径与排除

- 线索评级为固定场景、人工集合/AI集合双命中输出人工实际值，否则场景默认值；仅关联场景且人工/预外呼/正常接通时调用，正式保存后异步结算并精确回填。用户最后纠正覆盖此前方案。
- 管理侧已保存规则试算已删除；工作台本地演示工具仅用于验证，不计为正式业务功能。
- 智能体关联选择已有百炼接口，保存准确引用；当前目录从已登记外部依赖辨别阿里百炼名称别名，不是云端应用目录接口。
- 三类配置启用/停用/草稿及保存草稿，旧任务继续绑定原版本；预外呼客户提示音仅示例语音资源，真实资源/播放待联调。
- 质检任务记录及模型配置页面已删除；定时任务是后台能力，已有有效评分规则或内置规则只供执行读取，不恢复配置CRUD。
- 客户画像读取准确关联的既有AI话单/AI正式回访/AI轮次标签；无可靠AI来源显示空态。画像正例来自VM夹具，浏览器当前人工演示线索没有AI返回，不得宣称真实AI画像服务已联调。
- 同号客户档案与同线索工作台历史是不同视角；按已授权对象和真实记录归属读取，不凭手机号拼接跨业务线索画像。

## 来源级边界

- 用户原话见 `r10-user-confirmations.md` 中的聊天、轮次和消息ID。
- 原型维护：旧样例清理、压缩与存储空间修复只保留审计，不提升为生产业务操作。
- 没有找到r9后班长监控新增用户指令，因此不把原有入口当本轮新增。
- 新增或改变的外部调用只登记逻辑能力；端点、凭证安全保管、真实错误码、SLA、生产调度与标签精确回包映射继续待接口核验。
