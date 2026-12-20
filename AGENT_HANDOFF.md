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
- 用户已在安卓真机安装登录，黑曜棱镜主题与右侧悬浮棱镜球已正常渲染生效。

### 待优化项（可优先和用户推进）
1. **悬浮球轻点灵敏度优化（高优先级）**：
   - 现状：`src/obsidian-prism-mobile.js` 中 `initFabDrag` 的拖动判定阈值目前是 `6px`，在安卓高刷/高 DPI 触屏上轻点时手指微小抖动容易被误判为拖动，导致需要稍长按/按稳才能打开面板。
   - 建议方案：将拖动阈值从 `6px` 提高到 `14px`–`18px`，并结合点击时长（如 `< 220ms` 且位移 `< 20px` 强制判定为点击），同时可增加 `click` 兜底。
2. **微调版本的“双检测”一键更新提醒（高优先级）**：
   - 现状：`checkCloudUpdate` 目前只对比 AGY 语义化版本号（如 `v2.42.0`），如果 AGY 底包没升版本、仅微调了 `src/` 里的皮肤代码并由 Actions 覆盖发布到同一个 Release，手机端会提示“当前已是最新版本”（虽然仍可点击下载升级，但不会亮蓝点）。
   - 建议方案：在 `scripts/patch_apk.py` 构建时把当前构建时间戳（如 `__PRISM_BUILD_TS__`）注入 `obsidian-prism-mobile.js`，前端 `checkCloudUpdate` 同时对比 **AGY 版本号** 和 **Release APK 的 `updated_at` 时间戳**，只要任一更新就自动亮蓝点提示升级！
3. **按用户真机体验持续迭代**：
   - 收集用户对字号、底部抽屉布局、悬浮球大小/隐藏方式、快捷指令自定义、思考翻译兼容性等反馈，直接修改 `src/` 并推送到 `main`，GitHub Actions 约 1 分钟自动出新包，用户在手机客户端内即可一键覆盖升级。

---

## 4. 手机端开发与推送工作流
1. 在手机版 AGY 终端中克隆仓库：`git clone https://github.com/wangtp715/obsidian-prism-android.git`（若未安装 git，先 `pkg install git`）。
2. 修改 `src/obsidian-prism-mobile.css` 或 `src/obsidian-prism-mobile.js`。
3. 推送到 `main` 分支（或由用户在 GitHub 网页更新文件）→ GitHub Actions 自动打包发布新 Release → 用户在手机客户端点 **悬浮球 → 工具 → 一键下载升级** 即可完成热迭代闭环。
