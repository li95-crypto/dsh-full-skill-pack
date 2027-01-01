# 安全检测全量技能包插件（dsh-full-skill-pack）

> 可热开关的 DSH 技能包：一次接入 469 个技能，按任务关键词自动选用。

## 这是什么

`dsh-full-skill-pack` 是一个 DeepSeek Harness（DSH）bundle 插件。它通过 DSH 原生 `ctx.skills.registerProvider()` 注册独立 skill provider，把 469 个技能提供给当前会话。技能按统一格式的 `SKILL.md` 组织，模型在任务与技能描述匹配时通过 `skill` 工具加载正文使用。

- **不写入** `$DSH_HOME/skills`，不修改已有技能或配置
- **不联网**、只读本地文件
- 默认**关闭**；打开后技能进入 `<available_skills>`，关闭即全部退出

## 能力总结：469 个技能，8 大方向

| 方向 | 技能数 | 覆盖内容（代表技能举例） |
|---|---:|---|
| Web 漏洞利用 | 52 | SQLi、XSS、SSRF、SSTI、XXE、反序列化、请求走私、WAF 绕过、JWT/OAuth、IDOR 等 |
| 侦察与渗透流程 | 20 | 攻击面测绘、攻击路径/攻击树、侦察方法论、OWASP Top 10 测试、自动化渗透等 |
| 内网 / AD / 提权 / 横向 | 21 | Kerberos、AD CS/ACL、NTLM relay、Windows/Linux 提权与横向、免杀、容器逃逸、移动端渗透等 |
| 二进制利用 / 逆向 / Fuzzing | 34 | 堆/栈/ROP、内核利用、V8、反调试、协议逆向、AFL++/libFuzzer、符号执行等 |
| 密码 / 取证 / Web3 | 27 | 哈希/RSA/格密码攻击、隐写、内存取证、PCAP 流量分析、YARA、DeFi/智能合约安全等 |
| 安全工具说明 `sec-*` | 52 | nmap、sqlmap、nuclei、ffuf、fscan、hashcat、ghidra、x64dbg、frida、jadx、wireshark 等工具与知识库的使用指引 |
| 红队作战流程 | 23 | 主动扫描、FOFA 侦察、目录爆破、凭据攻击、WebShell、反弹 shell、隧道、内网横向等 |
| 通用开发与分析 | 240 | Python/JS/Rust/Go 等语言与架构模式、测试、代码审查、文档写作、数据分析、CI/CD、AI 工作流等 |

## 特性

- **热开关**：通过状态文件启用/停用，插件约 500 ms 内检测到变化并刷新 DSH 技能目录，**无需重启**（首次安装或更新插件仍需重启一次 DSH）。
- **无侵入**：不往 `$DSH_HOME/skills` 复制文件，也不改任何设置；现有技能目录保持原样。
- **不覆盖宿主技能**：候选优先级 `rank: 650`，低于项目 / 用户 / bundled 技能；同名时宿主技能优先，本包同名技能不会遮蔽它们。
- **按需加载**：模型根据技能名称与描述命中关键词后，才用 `skill` 工具加载正文。
- **离线可用**：无外部网络请求。

## 环境要求

- DeepSeek Harness **0.4.x**（依赖宿主 `ctx.skills.registerProvider` 接口）
- 运行 DSH 的宿主自带 Node.js（插件 `engines.node >= 22`）

## 安装

**方式 A：DSH 插件管理**
1. 打开 DSH 的插件管理 → 添加插件，选择本仓库 Release 中的 `dsh-full-skill-pack-plugin-<version>.tgz`
2. 重启 DSH（完全退出后重新打开）

**方式 B：手动安装**

把 tgz 解压到自定义 `<PLUGIN_DIR>`，在 `<DSH_HOME>/profiles/<PROFILE>/package.json` 中：

- `dependencies` 增加 `"dsh-full-skill-pack": "file:<PLUGIN_DIR 绝对路径>"`
- `dsh.profile.bundles` 增加 `"dsh-full-skill-pack"`

然后在 profile 目录执行 `pnpm install --ignore-scripts`，并完全重启 DSH。

安装后**默认关闭**，需要手工打开。

## 使用

状态文件（默认位置）：

```
$DSH_HOME/skill-packs/dsh-full-skill-pack.state.json
```

内容：

```json
{ "enabled": true }
```

`enabled: true` 为开；`enabled: false` 或文件不存在为关。

使用随包脚本（路径 `<PLUGIN_DIR>/toggle-skillpack.ps1`）：

```powershell
# 查看状态
powershell -NoProfile -ExecutionPolicy Bypass -File "<PLUGIN_DIR>\toggle-skillpack.ps1" status
# 打开
powershell -NoProfile -ExecutionPolicy Bypass -File "<PLUGIN_DIR>\toggle-skillpack.ps1" on
# 关闭
powershell -NoProfile -ExecutionPolicy Bypass -File "<PLUGIN_DIR>\toggle-skillpack.ps1" off
```

脚本默认按 `$env:DSH_HOME`（未设置时为 `~/.dsh`）定位状态文件；可用 `-StateFile <路径>` 指定。也可以直接在 DSH 插件管理中禁用/卸载整个插件（需重启才彻底不加载）。

打开后：469 个技能进入 `<available_skills>` 目录；关闭后全部移除。

## 仓库与发布物

- 本仓库（源码）：`index.js`、`cordis.patch.yml`、`package.json`、`catalog.json`、`locale/`、`docs/`、`toggle-skillpack.ps1`、`LICENSE`
- 469 个技能文件（约 67 MB）随 **Releases** 附件分发：
  - `dsh-full-skill-pack-plugin-<version>.tgz` — DSH 插件安装包（含全部技能，可直接安装）
  - `dsh-full-skill-pack-<version>.zip` — 离线全量技能包（包含全部技能与依赖说明）
- 发布页：<https://github.com/li95-crypto/dsh-full-skill-pack/releases>

## 目录结构（完整插件包，见 Release 附件）

```
dsh-full-skill-pack/
├─ index.js                 Cordis 插件入口：注册独立 skill provider、监听开关状态文件
├─ cordis.patch.yml         bundle 挂载声明
├─ package.json
├─ catalog.json             469 个技能的索引（name / description）
├─ locale/
│  ├─ zh.json               中文标题、简介与详情文档指向
│  └─ en.json               英文标题、简介与详情文档指向
├─ docs/
│  ├─ DETAIL.zh.md          能力总览（概述页）
│  └─ DETAIL.md             Capability overview
├─ toggle-skillpack.ps1     开关脚本（on / off / status）
└─ skills/
   └─ <skill-name>/SKILL.md 技能目录（含 references/、scripts/、upstream/ 等）
```

## 说明与限制

- **技能是知识与指令文档**，不包含工具程序、二进制或执行环境。使用前请按各技能正文准备相应工具、环境变量与配置；本插件不安装或运行任何外部工具。
- 开启后 469 个技能的 `name + description` 会进入技能目录（按每个描述 500 字符截断口径约 11.6 万字符），每步有固定 token 开销；不需要时请关闭。
- 同名技能以宿主技能优先（`rank: 650`）；如果其它技能源有同名技能，本插件副本不会覆盖它。
- 部分红队流程技能保留占位符路径/环境变量（如 `<你的VPS_IP>`），执行前请按你的环境配置。
- 技能内容仅用于**合法授权的安全测试、研究与学习**；请在授权范围内使用。

## 许可

MIT License
