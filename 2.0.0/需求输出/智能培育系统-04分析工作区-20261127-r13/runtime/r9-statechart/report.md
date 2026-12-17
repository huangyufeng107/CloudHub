# 2.0.0 r9 质检重试与下发审批顺序专项核验

2026-11-24，TLA+ TLC 2.19，Homebrew OpenJDK 17。使用已安装的本地 JAR，过程资料位于隔离临时目录。Pstack 默认广搜启动时本机 RMI 监听被沙箱拒绝，改用同一 TLC 的单工作线程深度迭代模式，两个模型均在设定上限内枚举完毕。

## 定时质检与重试

- 事实依据为 BR-144 至 BR-149、FLOW-039、SC-116、SC-117、SEQ-116、SEQ-117、API-026、AC-354 至 AC-359。API-026 与 ISSUE-017 均按逻辑调用和模拟证据处理。
- 模型包含单一原通话，最多两次提交，两种模型版本，三种当前角色，正常结果、无需质检、失败及结果已落但任务日志未落的恢复路径。错误通话、错误租户、模型不吻合的返回无法通过归属守卫。进入定时窗口的时钟、服务端实际并发、音频和文本合同、生产异步回调和重试协议未建模。
- 不变量覆盖 Agent 和归属未核清时不提交、已处理需有结果、同一存储结果不可被重试覆盖、模型切换后已有结果按原冻结版本、已有结果后恢复日志不再增加提交次数。
- TLC 生成 1778 个状态，168 个不同状态。检查完成，未发现反例。见 QualityOrder.tla、QualityOrder.cfg 和 QualityOrder-depth-tlc.out。

## 下发审批

- 事实依据为 BR-121、BR-123 至 BR-126、SC-100、SC-101、SEQ-100、SEQ-101、AC-310 至 AC-316。
- 模型包含一条任务、意向或低质两种类型，覆盖两者开关的所有组合与内部或外部两通道。每次审批固定至多两个目标，模拟原线索快照变化，最多两次驳回。
- 不变量覆盖开启审核时须本人提交并经同租户管理员通过，待审或驳回无下发，批准须原快照与原目标一致，关闭审核时内部由本人确认目标、外部自动单目标发送，以及同步提交只记一次发送。实际外部受理、跨租户真实目录、网络延迟、正式回执和生产补偿未建模。
- TLC 生成 23096 个状态，1248 个不同状态。检查完成，未发现反例。见 DeliveryApprovalOrder.tla、DeliveryApprovalOrder.cfg 和 DeliveryApprovalOrder-depth-tlc.out。

## 复跑命令

从本目录运行两个模型，将 MODEL 依次替换为 QualityOrder 和 DeliveryApprovalOrder，metadir 应选尚不存在的专用目录。

    /opt/homebrew/opt/openjdk@17/bin/java -Xmx256m -XX:+UseParallelGC -cp '/Users/huhaowen/Documents/ChatGPT/RTL/RTL-Statechart接入复验/tla2tools.jar' tlc2.TLC -dfid 40 -metadir MODEL-states-rerun -config MODEL.cfg MODEL.tla

无反例只说明已声明不变量在上述有限逻辑模型中成立。
