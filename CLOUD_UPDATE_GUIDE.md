# 手机客户端一键升级配置指南（一次性 3 分钟搞定）

配置完成后，以后**再也不用开电脑**，手机端打开黑曜棱镜面板即可**一键检查更新并覆盖升级**，聊天记录和设置完全保留。

## 只需做一次的配置（3 步）

### 第 1 步：把本文件夹传到你自己的 GitHub 新仓库
1. 在 GitHub 新建一个仓库（比如叫 `obsidian-prism-android`，公开或私有都可以，**公开仓库**手机下载更新最方便、免登录）。
2. 把本目录下的以下文件传上去（`.gitignore` 会自动排除大文件和私钥，只传轻量代码）：
   - `.github/workflows/auto-build.yml`
   - `scripts/patch_apk.py`
   - `src/obsidian-prism-mobile.css`
   - `src/obsidian-prism-mobile.js`
   - `upstream/obsidian-prism/style.css`（以及 `LICENSE`、`NOTICE`）
   - `.gitignore`、`README.md`

### 第 2 步：把专属签名证书粘进 GitHub Secrets（保证以后升级不丢数据）
1. 打开你的 GitHub 仓库 → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**。
2. Name 填：`PRISM_KEYSTORE_B64`
3. Secret 内容：打开电脑上的 `tools\prism-release.jks.base64.txt`，全选复制里面那一整段文字粘贴进去，点 **Add secret**。
   > 注意：不要把这个文件直接传到代码仓库里，只粘贴到 Secret 里！

### 第 3 步：在手机客户端里填一次你的仓库名
1. 先把本次电脑打好的 `dist\Antigravity-v2.42.0-ObsidianPrism-Mobile-signed.apk` 装到手机上（它已经用了和 Secret 完全一致的同一把签名证书！）。
2. 打开手机上的 AGY → 点悬浮棱镜球 → 切到 **工具** 标签页 → 在 **客户端一键升级** 里填入 `你的GitHub用户名/obsidian-prism-android`。

---

## 以后怎么升级？（全程只用手机）
- GitHub 云端每天中午 12:00 会自动检查 `Yhoanes/antigravity-android` 有没有发新版；一旦有新版，云端会自动打好带黑曜棱镜的新 APK 发布到你的 Releases。
- 手机打开 AGY 时，悬浮棱镜球右上角会自动亮起**蓝色小圆点**提示有新版 → 点开 **工具 → 客户端一键升级 → 一键下载升级** → 系统弹出“更新”点一下即完成覆盖升级，**不用卸载、数据不丢**！
