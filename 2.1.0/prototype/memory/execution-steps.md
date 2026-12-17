# 执行步骤

## Step 01: 等待提醒与班长监控

### Goal

等待提醒与班长监控。来源 FUNC-210003、FUNC-210008。

### Files

- index.html
- js/predictive-review.js
- js/integrate.js
- mock/predictive-review.js
- base/js/modules/cloud.bundle.js
- js/skynet-config-pages.js

### Expected Change

modify

### Inputs

SC-210103、SC-210110；SEQ-210103、SEQ-210110

### Acceptance

模拟时刻达到 60 秒仅一次提醒，桥接或挂断后解除，起点缺失显示待核。刷新失败保留最后快照。

### Verification

在本地桌面浏览器用模拟事件与测试记录逐项检查。

### Verification Skill

prototype-verifier

## Step 02: 预评分分配与兜底

### Goal

预评分分配与兜底。来源 FUNC-210005、FUNC-210006。

### Files

- index.html
- js/predictive-review.js
- js/integrate.js
- mock/predictive-review.js
- base/js/modules/cloud.bundle.js
- js/skynet-config-pages.js

### Expected Change

modify

### Inputs

SC-210105、SC-210106；SEQ-210105、SEQ-210106

### Acceptance

按业务保存门槛和目标，逐项走通缺分、命中及目标组等待。

### Verification

在本地桌面浏览器用模拟事件与测试记录逐项检查。

### Verification Skill

prototype-verifier

## Step 03: 原轮续拨

### Goal

原轮续拨。来源 FUNC-210004。

### Files

- index.html
- js/predictive-review.js
- js/integrate.js
- js/workbench.js
- mock/predictive-review.js
- base/js/modules/cloud.bundle.js
- js/skynet-config-pages.js

### Expected Change

modify

### Inputs

SC-210104；SEQ-210104

### Acceptance

上方载入当前示例任务的下发结果。失败或撤回时在下方同一任务的「本轮下发结果」确认，满足资格后只形成一次下一轮。已下发或结果未知时不出现确认入口。

### Verification

在本地桌面浏览器用模拟事件与测试记录逐项检查。

### Verification Skill

prototype-verifier

## Step 04: 预外呼任务及同轮重呼

### Goal

预外呼任务及同轮重呼。来源 FUNC-210001、FUNC-210002、FUNC-210007。

### Files

- index.html
- js/predictive-review.js
- js/integrate.js
- mock/predictive-review.js
- base/js/modules/cloud.bundle.js
- js/skynet-config-pages.js

### Expected Change

modify

### Inputs

SC-210101、SC-210102、SC-210107、SC-210108；SEQ-210101、SEQ-210102、SEQ-210107、SEQ-210108

### Acceptance

修改任务其他设置并回读 AliCTI 样例规则，手动换池，按模拟号码风控检验第三通与重复重呼。

### Verification

在本地桌面浏览器用模拟事件与测试记录逐项检查。

### Verification Skill

prototype-verifier

## 全局兼容核对

核对 config/surfaces.js、js/nav.js、js/delivery-nav.js、assets/lead-flow.css、base/assets/css/global.css 和 js/quality-model-config-store.js。底座修整只用于导航及样式回归检查。
