# Obsidian Prism Mobile for Antigravity Android

将 **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)**（GPL-3.0）的视觉与交互体验移植并深度适配到 **[Yhoanes/antigravity-android](https://github.com/Yhoanes/antigravity-android)**（`v2.42.0`）的独立移动端套件。

## 特性一览

- **5 套主题色板 + 跟随系统**：
  - Obsidian Dark（黑曜暗）、Warm Charcoal（暖炭黑）、**OLED True Black（移动端专属纯黑省电模式）**、Daylight Crystal（晶昼白）、Warm Alabaster（暖玉白）、原生默认
  - 自动联动 `window.Android.onVisualThemeChanged` 同步 Android 状态栏与导航栏图标明暗
- **6 种强调色**：跟随模型 / 钴蓝 / 鸢尾紫 / 琥珀 / 翡翠绿（新增）/ 石墨灰
- **移动端 Prism Dock（底部抽屉）与贴边悬浮棱镜球**：
  - 悬浮棱镜球支持自由拖动、自动吸附左右边缘、静置自动半透明
  - 下拉手势关闭底部抽屉，支持触感微震反馈（Haptics）
  - 监听 `visualViewport`，**软键盘弹出时自动隐藏悬浮球、像素宠物与快捷栏**，不遮挡打字
- **120Hz 省电模式与移动端排版**：
  - 一键关闭重度 `backdrop-filter` 毛玻璃，防止手机 WebView 发热掉帧
  - 支持全局字号缩放（90%–125%）、中文排版优化（CJK Typography）、紧凑阅读模式、三档圆角风格
- **相册壁纸工作室（IndexedDB 持久化）**：
  - 内置 4 套星云/极光/暮光/晶蓝渐变背景 + 直接从手机相册选图（存放在 IndexedDB，重启不丢失）
  - 独立调节壁纸不透明度、模糊度与对话遮罩浓度
- **思考过程翻译（免 Node 守护进程直连）**：
  - 支持双语对照 / 沉浸替换，直连任意 OpenAI 兼容接口（如 DeepSeek、OpenRouter、中转站或本地 Ollama）
  - 内置 `localStorage` LRU 缓存与一键连通性测试
- **移动端增强**：
  - 流式输出墨水淡入（Stream Ink Fade）
  - 迷你像素猫宠物（轻点互动，连点 5 下解锁彩虹极光彩蛋）
  - 快捷指令浮条（一键输入 `/compact`、`/plan`、`/btw` 以及对话顶/底跳转）
  - JSON 配置导出/导入与一键重置

## 目录结构

```text
obsidian-prism-android/
├── src/
│   ├── obsidian-prism-mobile.css   # 移动端主题扩展（OLED纯黑/翡翠绿/底部抽屉/壁纸/像素猫）
│   └── obsidian-prism-mobile.js    # 零依赖 Android WebView 运行时
├── upstream/
│   ├── obsidian-prism/             # 上游 RMvdesi/obsidian-prism 核心样式与 LICENSE/NOTICE
│   └── antigravity-android/        # 上游 Yhoanes/antigravity-android 前端清单参考
├── tools/
│   ├── Antigravity-v2.42.0.apk     # 官方底包
│   └── uber-apk-signer.jar         # 自动 zipalign + v1/v2/v3 签名工具
├── build-apk.ps1                   # 一键重新打包、对齐并签名 APK 的脚本
└── dist/
    └── Antigravity-v2.42.0-ObsidianPrism-Mobile-signed.apk
```

## 修改源码后重新构建 APK

编辑 `src/obsidian-prism-mobile.css` 或 `src/obsidian-prism-mobile.js` 后，在 PowerShell 中运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```

## 开源许可与致谢

- 基于 **[Obsidian Prism](https://github.com/RMvdesi/obsidian-prism)**（by [@RMvdesi](https://github.com/RMvdesi)，`GPL-3.0-only`，原始 `LICENSE` 与 `NOTICE` 保留在 `upstream/obsidian-prism/`）适配。
- 面向 **[Antigravity for Android](https://github.com/Yhoanes/antigravity-android)**（by [@Yhoanes](https://github.com/Yhoanes)）构建。
