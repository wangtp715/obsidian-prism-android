# Agent Handoff Context — Obsidian Prism Mobile for Antigravity Android

> **给接手本项目的 AI Agent（尤其是手机端 Antigravity 内的 Agent）**：
> 请先完整阅读本文档，你即可立即继承电脑端上一任 Agent 的全部上下文、架构决策与待优化清单。

---

## 1. 项目定位与仓库信息
- **GitHub 仓库**：`wangtp715/obsidian-prism-android`
- **目标**：将桌面端 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)（GPL-3.0）的视觉与交互套件适配到安卓社区版 [Yhoanes/antigravity-android](https://github.com/Yhoanes/antigravity-android)（当前底包 `v2.42.0`），并实现**全程免电脑的手机端一键云端升级闭环**。
- **核心架构原则**：
  - **不动原版 Java / Rust / 原生核心**：仅向 APK 的 `assets/web/` 注入前端 CSS/JS，并在 `assets/web/index.html` 中引入。
  - **零 CDP / 零桌面守护进程**：所有配置存 `localStorage`，自定义相册壁纸存 `IndexedDB`（`agPrismMobileDB`），思考翻译直连 OpenAI 兼容接口。
  - **不与原版移动端补丁冲突**：不要覆盖 `antigravity-android` 原有的 `touch_model_menu.js`、`theme_sync.js`、`ui_i18n.js`、`web_optimizations.js`。切换主题时通过 `window.Android.onVisualThemeChanged('light' | 'dark')` 联动原生状态栏。

---

## 2. 仓库关键文件说明
- `src/obsidian-prism-mobile.css`：移动端专属样式与扩展主题（OLED 纯黑 `oled`、翡翠绿 `emerald`、120Hz 省电去毛玻璃模式、底部抽屉 Prism Dock、悬浮棱镜球、壁纸层、像素小猫、快捷指令浮条）。
- `src/obsidian-prism-mobile.js`：零依赖 Android WebView 前端运行时（主题引擎、状态栏联动、拖动贴边悬浮球、下拉关闭底部抽屉、IndexedDB 相册壁纸、直连思考翻译、流式淡入、像素小猫、快捷指令浮条、**客户端一键云端升级**）。
- `upstream/obsidian-prism/style.css`：上游 `RMvdesi/obsidian-prism` 主题样式表（保留 `LICENSE` 与 `NOTICE` 遵守 GPL-3.0）。
- `scripts/patch_apk.py`：跨平台 Python APK 注入脚本（往 `assets/web/` 写入 CSS/JS、更新 `index.html`、自动把 `GITHUB_REPOSITORY` 写入 `obsidian-prism-mobile.js` 的 `__PRISM_DEFAULT_UPDATE_REPO__`、剥离旧签名）。
- `.github/workflows/auto-build.yml`：GitHub Actions 全自动云端打包流水线：
  - 每天 04:00 UTC（北京时间 12:00）自动检测 `Yhoanes/antigravity-android` 新版本；
  - 每次 `push` 修改 `src/**` 或 `scripts/**` 时也会**立刻自动触发重新打包**；
  - 使用用户仓库 Secret `PRISM_KEYSTORE_B64`（25 年有效期固定 RSA-2048 证书，alias `prism_mobile`）通过 `uber-apk-signer` 进行 zipalign + v2/v3 签名并发布到 GitHub Releases。
  - **重要**：绝对不要修改签名参数或删除 `PRISM_KEYSTORE_B64`，否则手机覆盖安装时会签名冲突。

---

## 3. 已验证状态 & 已知待优化项（TODO）
### 已完成并实机验证
- 云端 Actions 已成功构建并发布 `v2.42.0` 签名 APK；
- 用户已在安卓真机安装登录，黑曜棱镜主题与右侧悬浮棱镜球已正常渲染生效；
- **悬浮球长按防误触打开（已实现）**：用户明确偏好长按打开以避免误触，已改为按住 ~380ms（位移 < 12px）蓄力并立刻震动弹出面板，轻触不误弹，拖动仍可无缝贴边；
- **版本号 + 构建时间双检测（已实现）**：`patch_apk.py` 构建时自动注入 UTC `__PRISM_BUILD_TS__`，前端 `checkCloudUpdate` 同时比对 AGY 版本号与 Release APK 的 `updated_at`（带 3 分钟缓冲避免自检误报）；
- **插件化实时热加载架构（已实现，告别重复重装 APK）**：
  - `src/obsidian-prism-loader.js` 作为 APK 内置极简引导壳，优先从 `IndexedDB` 加载已保存的实时插件包（`css + js`），异常自动回退内置稳定版；
  - `scripts/prism-live.sh`（本机安装为 `prism-live`）在 `http://127.0.0.1:18420` 提供带 CORS 的本地实时服务，改完 `src/` 后在面板「工具 → ⚡ 本地实时热重载」即可 0.2 秒热生效（同时持久化到 `IndexedDB`）；也支持「☁️ 云端极速热更 (~50KB)」直接拉取 GitHub Raw；
  - **长按悬浮球环形蓄力光环（已实现）**：替代无 `VIBRATE` 权限的震动反馈，按住 380ms 清晰展示环形进度光圈并弹出面板。
- **Shizuku 静默一键升级（已实现）**：新增 `scripts/prism-update.sh`（本机安装为 `prism-update`），以后仅在上游 AGY 底包升大版本时才需要静默覆盖安装完整 APK。

### 待优化项（可优先和用户推进）
1. **按用户真机体验持续迭代**：
   - 收集用户对字号、底部抽屉布局、悬浮球大小/隐藏方式、快捷指令自定义、思考翻译兼容性等反馈，直接修改 `src/` 并推送到 `main`，GitHub Actions 约 1 分钟自动出新包，用户在手机端运行 `prism-update` 即可通过 Shizuku 静默覆盖升级。

---

## 4. 手机端开发与推送工作流
1. 在手机版 AGY 终端中克隆仓库：`git clone https://github.com/wangtp715/obsidian-prism-android.git`（若未安装 git，先 `pkg install git`）。
2. 修改 `src/obsidian-prism-mobile.css` 或 `src/obsidian-prism-mobile.js`。
3. 推送到 `main` 分支（或由用户在 GitHub 网页更新文件）→ GitHub Actions 自动打包发布新 Release → 用户在手机客户端点 **悬浮球 → 工具 → 一键下载升级** 即可完成热迭代闭环。
