# 产品原型的发布操作与配置

商城自动发布和普通产品同事接入见[自动质检入口](automatic-release.md)。以下操作适用于已登记为直接发布的项目，及明确授权的存储维护工作。

## Altare 直接发布成员接入

管理员在 Altare 团队邀请同事为「原型发布者」。发布者用自己接受邀请的账号完成 `altr login`，再以团队 ID 检查存储可见性。

```bash
altr teams
altr --team "<团队 ID>" u3 ls
altr --team "<团队 ID>" kv ls
```

向管理员取得团队 ID、私有桶、KV 命名空间、预览域名以及该 GitLab 项目对应的原型标识。现有试点的 U3 桶和 KV 命名空间都叫 `pm-prototype-preview`。原型标识需在这套发布配置内唯一，只用小写字母、数字和连字符。给同事的 Altare 角色覆盖整个团队存储；只有被授权管理这套试点存储的人才使用。上述查验能确认账号和可见资源，首次写入及切版本须用受邀同事自己的身份实测。

## 通过 Altare CLI 发布

1. **固定输入。** 在干净克隆中核对 GitLab 默认分支上的来源提交。由 Agent 列出首页、关联页及实际依赖，每行一个文件路径，存入 UTF-8 清单。已有构建步骤时，在该提交的隔离工作区构建，并检查 `--build-dir` 指向静态输出。线上原型位于子路径时，检查构建后的路径和导航也兼容该布局。
2. **准备制品。** 在受限临时目录运行下列命令。工具生成 `output/files/` 及单独的 `output/manifest.json`，清单列出来源与每个文件摘要。检查本地 HTTP、交互和敏感数据；只上传 `files/`。

   ```bash
   python3 "<发布 Skill 目录>/scripts/prepare_release.py" stage  \
     --repository "<GitLab 克隆目录>" --commit "<完整来源 SHA>"  \
     --files "<UTF-8 文件路径清单>" --output "<尚不存在的输出目录>"
   ```
3. **上传与核对。** 版本标识可用业务版本和提交短 SHA 组合，例如 `v2-1-0-079dd8c`。按清单逐个执行 `altr --team "<团队 ID>" u3 put <文件> <桶>/<原型标识>/<版本标识>/<相对路径>`。重试遇已有文件先比较摘要，内容一致则复用，有差异则停止并核对版本。用 `u3 get` 下载核对摘要，检查 U3 匿名直链无法读取。
4. **切版本。** 同一个原型只安排一位发布者执行该次发布或改密。用 `altr --team "<团队 ID>" kv get <命名空间> <原型标识>` 将当前策略写入权限受限的临时文件。明确查询到键不存在才走首发，连接或权限错误要先解决。准备更新时记录开始时的线上版本，上传完成后重新读取 KV；由 `policy --current` 校验基线并保留密码。首发和更新命令分别如下，策略及密码文件放在预览目录和 Git 工作区之外。

   ```bash
   python3 "<发布 Skill 目录>/scripts/prepare_release.py" policy  \
     --first --version "<版本标识>"  \
     --password-file "<新的受限密码文件>" --output "<新的受限策略文件>"

   python3 "<发布 Skill 目录>/scripts/prepare_release.py" policy  \
     --current "<最新线上策略文件>" --expect "<开始时的线上版本>"  \
     --version "<版本标识>" --output "<新的受限策略文件>"
   ```

   确认后执行 `altr --team "<团队 ID>" kv put <命名空间> <原型标识> --file <本机受限策略文件>`。KV 最终一致，按实际线上版本验证结果。回滚同样沿用当前密码，仅切回旧版目录。单独改密保留版本，验证旧密码失效；当前试点哈希实现用于随机高熵密码，自定义口令需要接入带盐慢哈希及限速的鉴权服务。
5. **在线验收。** 用正确密码核对页面、关键交互、来源版本及文件摘要；用无密码和错误密码测试 HTML 和资源直链。已有密码通过授权渠道取得，测试过程避免把密码或散列写入日志或 Git。首发密码通过单独渠道交给发布者。线上验收未通过时恢复上个版本，首发失败时撤下对应 KV 记录。恢复后再验证。成功后按下文回写记录。

参考 [Altare CLI](https://docs.altare.gg/cli/reference)、[Altare 团队角色](https://docs.altare.gg/platform/teams)、[KV 一致性](https://docs.altare.gg/kv/consistency)及 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。

## 重置评审密码

由 Altare 团队所有者或对目标原型有操作授权的「原型发布者」执行。后台入口为「存储 → KV → `pm-prototype-preview`」，键是原型标识。轮换与同一原型的发布、回滚串行执行。

1. 用 `altr --team "<团队 ID>" kv get <命名空间> <原型标识>` 读取当前策略到受限临时文件，记录当前版本。目标没有策略时，先核对线上地址和原型标识。
2. 在 Git 与预览目录之外准备新策略。脚本生成新随机密码，仅替换密码哈希并保留当前版本和其他字段。

   ```bash
   python3 "<发布 Skill 目录>/scripts/prepare_release.py" reset-password \
     --current "<最新线上策略文件>" --expect "<当前线上版本>" \
     --password-file "<新的受限密码文件>" --output "<新的受限策略文件>"
   ```
3. 写入前重新读取线上策略，确认版本和密码配置仍与起始状态一致。然后用 `altr --team "<团队 ID>" kv put <命名空间> <原型标识> --file <新的受限策略文件>` 写回同一个键。
4. 待生效后，用无痕浏览器验证原链接在用户名 `preview` 和新密码下可访问，确认线上版本仍相同。旧密码已知时复验它被拒绝。旧密码遗失时，核对线上策略已更新并检查匿名访问仍被拒绝。私下交付新密码。

## 发布记录回写

线上验收通过后，在对应 GitLab 项目的 `docs/prototype-releases.json` 追加一条结构化记录。格式包含 `schema_version: 1` 和 `releases` 数组，每一项按发布事件记录。示例中的值仅用于说明格式。

```json
{
  "schema_version": 1,
  "releases": [
    {
      "release_id": "demo-hybrid-mall-v2-1-0-079dd8c",
      "prototype_id": "demo-hybrid-mall",
      "action": "publish",
      "version": "v2.1.0",
      "source_sha": "079dd8cb9b78fb0709d25a2c71da05cddce06c38",
      "preview_url": "https://example.com/demo-hybrid-mall/",
      "published_by": "gitlab-user-id:123",
      "published_at": "2026-11-25T18:25:00+08:00"
    }
  ]
}
```

- `release_id` 来自发布回执。用同一个标识重试回写，只补缺失记录。需要记录回滚时用 `action: rollback` 和新的事件标识，并填写切回的版本和源提交。
- 基于当前默认分支，在 `release-record/<release_id>` 记录分支提交后创建或更新 MR。使用已授权的 GitLab SSH 身份时，核对 `origin` 对应目标项目，只提交发布记录，然后通过 `git push -o merge_request.create -o merge_request.target=<默认分支> origin HEAD:refs/heads/release-record/<release_id>` 推送并申请 MR。已有 MR 时推送到同一记录分支并复用 MR。通过 Commits API 创建分支时用 `start_sha` 绑定完整基线 SHA。禁止强推或直写受保护主干。发布作业的触发规则仅识别预览制品变化，纯发布记录的分支和 MR 不触发重复部署。
- SSH 推送后核对远端分支和返回的 MR 地址。分支已推送但 GitLab 未确认 MR 时，保留分支并如实报告，后续从该分支补开。`git push --dry-run` 仅用于预检，不能证明实际写入和 MR 已通过项目规则。
- 记录中不含访问密码、哈希或令牌。保留来源提交和固定链接；回写 MR 待合并时分别报告「线上已验证」与「记录待合并」。若回写失败，提供发布回执用于补写。

官方参考 [GitLab 推送选项](https://docs.gitlab.com/topics/git/commit/#push-options)、[Commits API](https://docs.gitlab.com/api/commits/)及 [Merge Requests API](https://docs.gitlab.com/api/merge_requests/)。

## 可选接入统一机器人

以下是需要接入公司 GitLab 机器人和发布记录自动回写时的配置选项。当前商城自动质检试点按独立 GitHub 流水线执行。


1. **确定运行位置**。使用管理员维护的独立 GitLab 发布项目或已有公司发布执行器。业务组的继承权限如果允许普通 PM 管理项目设置或发布代码，发布执行器和凭证应放在受限命名空间。只允许受保护发布代码使用凭证。发布器读取源提交中的静态制品，动态项目由原 CI 构建后提供制品。业务脚本在没有发布凭证的环境运行。
2. **配置统一机器人身份**。团队采用 API 回写时，由 `product` 群组 Owner 在「设置 → 访问令牌」创建群组访问令牌，GitLab 为它生成一个组内共享的 bot 身份。使用 Commits API 和 Merge Requests API 时选择 `api`，以 Developer 验证创建普通分支和 MR 的权限，设置到期日及维护人。凭证放入发布端密钥存储，通过可信 HTTPS API 传送。仅少数项目接入且需限制凭证范围时，可改用项目级令牌或只加入指定项目的专用服务账号。
3. **接入 Altare**。发布器使用对目标私有 U3 桶有写入权限的存储凭证，以及允许更新发布策略的配置凭证。若沿用 Altare CLI，先按官方文档选择实际命令所需的团队 API token scope 并验证权限。访客预览函数继续只读文件和策略。产品成员、业务仓、HTML 和普通 CI 日志中均不存储发布凭证。
4. **配置允许发起的请求**。管理员登记 GitLab 项目 ID、原型标识、发布者和默认分支。提供登录后的手工发布入口，或接通当前 GitLab 实例支持的受控下游流水线。接收 GitLab 项目 ID、原型标识、完整源提交 SHA、业务版本和预期线上版本；服务端校验发起身份、对应授权及提交归属。成员的 GitLab 推送或维护权限不自动成为其他原型的发布权限。真实 GitLab 版本、Runner、网络和调用权限均以试点验证为准。
5. **验证并交付给产品**。先用商城样例校验首发、已有密码的正常更新、错密拒绝和回写 MR。产品说「用发布 Skill 把某原型的该 GitLab 提交发到固定预览」或手动触发同一入口。机器人返回发布任务、正式链接和回写状态，发布组管理员可查看失败信息。

官方参考 [GitLab 群组访问令牌](https://docs.gitlab.com/user/group/settings/group_access_tokens/)、[GitLab 项目访问令牌](https://docs.gitlab.com/user/project/settings/project_access_tokens/)、[GitLab 跨项目流水线](https://docs.gitlab.com/ci/pipelines/downstream_pipelines/)、[GitLab CI 凭证](https://docs.gitlab.com/ci/variables/)、[Altare 团队令牌](https://docs.altare.gg/altare-api/tokens)及 [U3 存储访问密钥](https://docs.altare.gg/u3/keys)。
