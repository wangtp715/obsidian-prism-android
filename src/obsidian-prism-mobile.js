/* ==========================================================================
 * Obsidian Prism Mobile v1.1.0-android
 * Adapted from RMvdesi/obsidian-prism (GPL-3.0) for Yhoanes/antigravity-android
 * Zero-dependency mobile runtime: Themes, OLED Black, Android Bar Sync,
 * Bottom-Sheet Prism Dock, IndexedDB Wallpaper, Thought Translator,
 * Stream Ink Fade, Pixel Companion & Quick Slash Bar.
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__AG_PRISM_MOBILE_LOADED__) return;
  window.__AG_PRISM_MOBILE_LOADED__ = true;

  var STORAGE_KEY = 'ag_prism_mobile_cfg_v1';
  var TR_CACHE_KEY = 'ag_prism_mobile_tr_cache_v1';
  var FAB_POS_KEY = 'ag_prism_mobile_fab_pos_v1';
  var IDB_NAME = 'agPrismMobileDB';
  var IDB_STORE = 'kv';
  var VERSION = 'v1.3-android';
  var BUILD_TS = '__PRISM_BUILD_TS__';
  if (BUILD_TS.indexOf('__PRISM_') === 0 && window.__AG_PRISM_HOT__ && window.__AG_PRISM_HOT__.buildTs) {
    BUILD_TS = window.__AG_PRISM_HOT__.buildTs;
  }

  var DEFAULT_CFG = {
    themePreset: 'obsidian',   // obsidian | warm | oled | crystal | alabaster | host
    followSystem: false,
    darkFallback: 'obsidian',  // obsidian | warm | oled
    lightFallback: 'crystal',  // crystal | alabaster
    accent: 'cobalt',          // follow | cobalt | iris | amber | emerald | mono
    corners: 'balanced',       // sharp | balanced | soft
    fontScale: 100,            // 90..125
    cjkTypo: true,
    compactMode: false,
    perfMode: 'quality',       // quality (mobile obsidian glass) | battery (no blur, 120Hz)
    desktopEngine: false,      // Disabled by default: use mobile-first portrait Obsidian Prism engine
    ambient: '0.85',           // 0 | 0.35 | 0.7 | 0.85 | 1
    haptics: true,
    streamFade: true,
    pixelCat: false,
    slashBar: false,
    quickEffortBar: false,
    liveThinkingBox: true,
    wpMode: 'off',             // off | nebula | aurora | sunset | crystal | custom
    wpOpacity: 65,             // 10..100
    wpBlur: 0,                 // 0..16
    wpScrim: 35,               // 0..85
    glassAlpha: 14,            // 0..50 (%)
    glassBlur: 20,             // 0..30 (px)
    glassRim: 70,              // 0..100 (%)
    glassTextShadow: 60,       // 0..100 (%)
    modelBtnStyle: 'transparent', // transparent | glass
    quotaVial: true,
    scrollArrows: true,
    composerPrismAnim: true,
    trMode: 'off',             // off | bilingual | immersive
    trBaseUrl: 'https://api.openai.com/v1',
    trApiKey: '',
    trModel: 'gpt-4o-mini',
    trTargetLang: 'zh-CN',
    updateRepo: '__PRISM_DEFAULT_UPDATE_REPO__',
    uiLang: 'auto'             // auto | zh-CN | en
  };

  var I18N = {
    'zh-CN': {
      title: '黑曜棱镜',
      tabAppearance: '外观',
      tabWallpaper: '壁纸',
      tabAI: 'AI 翻译',
      tabTools: '工具',
      secTheme: '主题色板',
      secAccent: '强调色',
      secLayout: '排版与性能',
      followSys: '跟随系统深浅色',
      followSysSub: '自动在暗色与浅色预设间切换',
      corners: '圆角风格',
      cornerSharp: '锐利',
      cornerBalanced: '均衡',
      cornerSoft: '圆润',
      fontScale: '全局字号缩放',
      cjkTypo: '中文排版优化',
      cjkTypoSub: '优化中文行高与字距，提升长文阅读体验',
      compactMode: '紧凑阅读模式',
      compactModeSub: '收紧回复行距与代码字号，适合窄屏手机',
      perfMode: '120Hz 省电模式（关闭毛玻璃）',
      perfModeSub: '关闭重度 backdrop-filter，防止手机发热掉帧',
      haptics: '触感微震反馈',
      hapticsSub: '切换主题与按钮时触发轻震动',
      secWp: '壁纸来源',
      wpOff: '关闭',
      wpNebula: '黑曜星云',
      wpAurora: '极光幻境',
      wpSunset: '暖日暮光',
      wpCrystal: '晶蓝薄雾',
      wpCustom: '相册图片',
      pickImage: '从手机相册选择图片',
      clearImage: '清除自定义图片',
      wpOpacity: '壁纸不透明度',
      wpBlur: '壁纸模糊度',
      wpScrim: '对话遮罩浓度',
      secTr: '思考过程翻译（免后台直连）',
      trOff: '关闭',
      trBilingual: '双语对照',
      trImmersive: '沉浸替换',
      trUrl: 'OpenAI 兼容接口地址 (Base URL)',
      trKey: 'API Key（仅存本机）',
      trModel: '模型名称',
      trLang: '目标语言',
      trTest: '测试连通性',
      trClearCache: '清空翻译缓存',
      secGlass: '液态玻璃微调',
      glassAlpha: '气泡/卡片暗底不透明度',
      glassBlur: '毛玻璃模糊强度',
      glassRim: '边缘折射高光强度',
      glassTextShadow: '正文文字阴影强度',
      resetGlass: '恢复默认视觉参数',
      toastGlassReset: '已恢复默认液态玻璃参数',
      modelBtnStyle: '模型选择按钮样式',
      modelBtnTransparent: '纯透明融入',
      modelBtnGlass: '轻薄冰晶玻璃',
      quotaVial: '迷你发光「浅水试管」',
      quotaVialSub: '将原生上下文圆环改造为发光液位试管，关闭后恢复原生样式',
      scrollArrows: '右侧极简滚动箭头 ↑/↓',
      scrollArrowsSub: '控制右侧回顶/回底悬浮裸箭头的显示与隐藏',
      composerPrismAnim: '输入框棱镜流光动效',
      composerPrismAnimSub: '聚焦与生成时播放四色流光呼吸边，关闭后改为静态细边更省电',
      secExtras: '移动端功能开关',
      streamFade: '流式输出墨水淡入',
      streamFadeSub: 'AI 回复逐段柔和浮现',
      pixelCat: '像素小猫宠物',
      pixelCatSub: '输入框上方迷你像素猫（点 5 下解锁彩蛋）',
      slashBar: '快捷指令浮条',
      slashBarSub: '一键输入 /compact、/plan、/btw 与顶底跳转',
      quickEffortBar: '输入框快捷深度滑条',
      quickEffortBarSub: '在输入框上方显示极简发光「低 / 中 / 高」刻度滑条，单手秒切',
      liveThinkingBox: '详细思考步骤总开关（类 DSH）',
      liveThinkingBoxSub: '插件自动接管开启底层 verboseConversationSteps，实时以限高磨砂框展示思考过程',
      effLow: '低',
      effMed: '中',
      effHigh: '高',
      effSwitched: '思考深度已切换：',
      effNoMatch: '当前模型暂不支持该档位',
      desktopEngine: '完整桌面端引擎 (v1.1.1)',
      desktopEngineSub: '运行原版 Prism 棱镜边框、Codex 对话流、毛玻璃、代码折叠与流式动效',
      desktopEngineReady: '桌面端黑曜棱镜 v1.1.1 引擎已启动！',
      secSystem: '配置与系统',
      secHot: '插件实时热加载（免重装 APK）',
      hotModeBuiltin: '当前运行：APK 内置稳定版',
      hotModeLocal: '当前运行：手机本地实时插件',
      hotModeCloud: '当前运行：云端热更新插件',
      hotReloadLocal: '⚡ 本地实时热重载',
      hotReloadCloud: '☁️ 云端极速热更 (~50KB)',
      hotResetBuiltin: '恢复内置稳定版',
      hotLoading: '正在热加载最新插件...',
      hotOkLocal: '已实时加载手机本地插件！',
      hotOkCloud: '已热更新到 GitHub 最新皮肤！',
      hotOkReset: '已切回内置稳定版',
      hotFail: '热加载失败：',
      secUpdate: '完整底包升级（仅底包大更新时用）',
      updRepoLabel: '你的 GitHub 仓库（格式：用户名/仓库名）',
      updCheck: '检查新版本',
      updInstall: '一键下载升级',
      updChecking: '正在检查 GitHub 最新版本...',
      updNoRepo: '请先填写你的 GitHub 仓库（用户名/仓库名）',
      updLatest: '当前已是最新版本',
      updFound: '发现新版本：',
      updHotfix: '发现皮肤新构建：',
      updCopyShizuku: '复制 Shizuku 静默升级命令',
      toastShizukuCopied: '已复制 prism-update，发给 AI 或终端即可静默升级',
      updErr: '检查失败：',
      uiLang: '界面语言',
      exportCfg: '导出配置 JSON',
      importCfg: '导入配置 JSON',
      resetCfg: '恢复默认设置',
      toastSaved: '已应用设置',
      toastCopied: '配置 JSON 已复制到剪贴板',
      toastImported: '配置导入成功',
      toastReset: '已恢复默认设置',
      toastWpSet: '自定义壁纸已保存',
      toastCacheCleared: '翻译缓存已清空',
      toastCatPurr: '喵~ 棱镜小猫正在为你加油！',
      toastCatRainbow: '彩虹极光形态已解锁！',
      trTesting: '正在测试接口连通性...',
      trOk: '连接成功',
      trFail: '连接失败：',
      themeObsidian: '黑曜暗',
      themeWarm: '暖炭黑',
      themeOled: 'OLED纯黑',
      themeCrystal: '晶昼白',
      themeAlabaster: '暖玉白',
      themeHost: '原生默认',
      accFollow: '跟随',
      accCobalt: '钴蓝',
      accIris: '鸢尾紫',
      accAmber: '琥珀',
      accEmerald: '翡翠绿',
      accMono: '石墨灰'
    },
    en: {
      title: 'Obsidian Prism',
      tabAppearance: 'Look',
      tabWallpaper: 'Wall',
      tabAI: 'AI Tr.',
      tabTools: 'Tools',
      secTheme: 'Theme Palette',
      secAccent: 'Accent Tone',
      secLayout: 'Typography & Performance',
      followSys: 'Follow System Dark/Light',
      followSysSub: 'Auto-switch between dark & light presets',
      corners: 'Corner Radius',
      cornerSharp: 'Sharp',
      cornerBalanced: 'Balanced',
      cornerSoft: 'Soft',
      fontScale: 'Font Scale',
      cjkTypo: 'CJK Typography',
      cjkTypoSub: 'Tuned line-height and letter-spacing for CJK',
      compactMode: 'Compact Reading Density',
      compactModeSub: 'Tighter line-height & code size for phones',
      perfMode: '120Hz Battery Mode (No Blur)',
      perfModeSub: 'Disable heavy backdrop-filter to prevent lag',
      haptics: 'Haptic Feedback',
      hapticsSub: 'Subtle vibration on toggle & theme changes',
      secWp: 'Wallpaper Source',
      wpOff: 'Off',
      wpNebula: 'Nebula',
      wpAurora: 'Aurora',
      wpSunset: 'Sunset',
      wpCrystal: 'Crystal',
      wpCustom: 'Gallery',
      pickImage: 'Pick Photo from Gallery',
      clearImage: 'Clear Custom Photo',
      wpOpacity: 'Wallpaper Opacity',
      wpBlur: 'Wallpaper Blur',
      wpScrim: 'Conversation Scrim',
      secTr: 'Thought Translator (Direct API)',
      trOff: 'Off',
      trBilingual: 'Bilingual',
      trImmersive: 'Immersive',
      trUrl: 'OpenAI-Compatible Base URL',
      trKey: 'API Key (stored locally)',
      trModel: 'Model Name',
      trLang: 'Target Language',
      trTest: 'Test Connection',
      trClearCache: 'Clear Cache',
      secGlass: 'Liquid Glass Tuning',
      glassAlpha: 'Bubble / Card Dark Opacity',
      glassBlur: 'Glass Blur Radius',
      glassRim: 'Edge Refraction Highlight',
      glassTextShadow: 'Text Shadow Strength',
      resetGlass: 'Reset Visual Defaults',
      toastGlassReset: 'Liquid glass parameters reset',
      modelBtnStyle: 'Model Selector Button Style',
      modelBtnTransparent: 'Seamless Transparent',
      modelBtnGlass: 'Ice-Crystal Glass',
      quotaVial: 'Glowing Shallow-Water Vial',
      quotaVialSub: 'Morph native context ring into glowing liquid vial',
      scrollArrows: 'Right Minimal Scroll Arrows ↑/↓',
      scrollArrowsSub: 'Show or hide minimal floating up/down arrows',
      composerPrismAnim: 'Composer Prism Flow Animation',
      composerPrismAnimSub: 'Animated 4-color rim when focused or generating (static when off)',
      secExtras: 'Mobile Feature Toggles',
      streamFade: 'Stream Ink Fade-In',
      streamFadeSub: 'Soft fade-in as AI responses stream',
      pixelCat: 'Pixel Cat Companion',
      pixelCatSub: 'Mini pixel cat above composer (tap 5x!)',
      slashBar: 'Quick Slash Bar',
      slashBarSub: '1-tap /compact, /plan, /btw & scroll',
      quickEffortBar: 'Quick Effort Slider',
      quickEffortBarSub: 'Ultra-slim glowing Low / Med / High slider above composer',
      liveThinkingBox: 'Verbose Thinking Master Toggle (DSH)',
      liveThinkingBoxSub: 'Automatically forces native verboseConversationSteps ON & renders live glass thinking box',
      effLow: 'Low',
      effMed: 'Med',
      effHigh: 'High',
      effSwitched: 'Effort switched: ',
      effNoMatch: 'Effort level unavailable for current model',
      desktopEngine: 'Full Desktop Engine (v1.1.1)',
      desktopEngineSub: 'Official Prism rim canvas, Codex flow, inline diffs, code fold & motion',
      desktopEngineReady: 'Desktop Obsidian Prism v1.1.1 engine active!',
      secSystem: 'Config & System',
      secHot: 'Live Plugin Hot-Reload (No APK Reinstall)',
      hotModeBuiltin: 'Active: Built-in APK bundle',
      hotModeLocal: 'Active: Local live plugin',
      hotModeCloud: 'Active: Cloud hot-updated plugin',
      hotReloadLocal: '⚡ Local Hot-Reload',
      hotReloadCloud: '☁️ Cloud Skin Update (~50KB)',
      hotResetBuiltin: 'Reset to Built-in',
      hotLoading: 'Hot-reloading plugin...',
      hotOkLocal: 'Local live plugin loaded!',
      hotOkCloud: 'Cloud skin hot-updated!',
      hotOkReset: 'Reverted to built-in bundle',
      hotFail: 'Hot-reload failed: ',
      secUpdate: 'Full Base APK Update',
      updRepoLabel: 'Your GitHub Repo (owner/repo)',
      updCheck: 'Check Updates',
      updInstall: 'Download & Upgrade',
      updChecking: 'Checking GitHub Releases...',
      updNoRepo: 'Enter your GitHub repo (owner/repo) first',
      updLatest: 'Already up to date',
      updFound: 'New version available: ',
      updHotfix: 'New skin build: ',
      updCopyShizuku: 'Copy Shizuku Silent Cmd',
      toastShizukuCopied: 'Copied prism-update — run in chat or terminal to silent-upgrade',
      updErr: 'Check failed: ',
      uiLang: 'UI Language',
      exportCfg: 'Export JSON',
      importCfg: 'Import JSON',
      resetCfg: 'Reset Defaults',
      toastSaved: 'Settings applied',
      toastCopied: 'Config JSON copied to clipboard',
      toastImported: 'Config imported',
      toastReset: 'Reset to defaults',
      toastWpSet: 'Custom wallpaper saved',
      toastCacheCleared: 'Translation cache cleared',
      toastCatPurr: 'Meow~ Prism Cat is cheering for you!',
      toastCatRainbow: 'Rainbow Aurora mode unlocked!',
      trTesting: 'Testing API connection...',
      trOk: 'Connected',
      trFail: 'Failed: ',
      themeObsidian: 'Obsidian',
      themeWarm: 'Warm Dark',
      themeOled: 'OLED Black',
      themeCrystal: 'Crystal',
      themeAlabaster: 'Alabaster',
      themeHost: 'Stock',
      accFollow: 'Auto',
      accCobalt: 'Cobalt',
      accIris: 'Iris',
      accAmber: 'Amber',
      accEmerald: 'Emerald',
      accMono: 'Mono'
    }
  };

  var BUILTIN_WP = {
    nebula: 'radial-gradient(circle at 20% 20%, #312e81 0%, transparent 52%), radial-gradient(circle at 82% 28%, #1d4ed8 0%, transparent 48%), radial-gradient(circle at 50% 85%, #4c1d95 0%, #09090b 75%)',
    aurora: 'radial-gradient(circle at 18% 22%, #0d9488 0%, transparent 50%), radial-gradient(circle at 80% 30%, #6366f1 0%, transparent 52%), radial-gradient(circle at 48% 82%, #1e1b4b 0%, #06080f 78%)',
    sunset: 'radial-gradient(circle at 22% 20%, #c2410c 0%, transparent 52%), radial-gradient(circle at 78% 35%, #b45309 0%, transparent 50%), radial-gradient(circle at 50% 88%, #451a03 0%, #100e0d 76%)',
    crystal: 'radial-gradient(circle at 20% 18%, #93c5fd 0%, transparent 52%), radial-gradient(circle at 82% 26%, #c4b5fd 0%, transparent 50%), linear-gradient(160deg, #e0f2fe 0%, #f8fafc 100%)'
  };

  var cfg = loadConfig();
  var activeTab = 'appearance';
  var customWpDataUrl = null;
  var trCache = loadTrCache();
  var trInFlight = 0;
  var trQueue = [];
  var fabIdleTimer = null;
  var catTapCount = 0;
  var catRainbow = false;
  var updateState = { checking: false, msg: '', hasUpdate: false, latestTag: '', apkUrl: '' };

  function getConfiguredUpdateRepo() {
    var r = String(cfg.updateRepo || '').trim();
    if (!r || r === '__PRISM_DEFAULT_UPDATE_REPO__') {
      r = (window.__AG_PRISM_HOT__ && window.__AG_PRISM_HOT__.defaultRepo) || '';
    }
    if (!r || r === '__PRISM_DEFAULT_UPDATE_REPO__') return '';
    return r.replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  }

  function getInstalledAppVer() {
    try {
      if (window.Android && typeof window.Android.getAppVersion === 'function') {
        var v = window.Android.getAppVersion();
        if (v) return String(v).trim();
      }
    } catch (e) {}
    return '2.42.0';
  }

  function cmpSemver(a, b) {
    var pa = String(a || '').replace(/^v/i, '').split('.').map(function (n) { return parseInt(n, 10) || 0; });
    var pb = String(b || '').replace(/^v/i, '').split('.').map(function (n) { return parseInt(n, 10) || 0; });
    for (var i = 0; i < 3; i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
    }
    return 0;
  }

  function openExternalApkUrl(url) {
    if (!url) return;
    try {
      if (window.Android && typeof window.Android.openExternalUrl === 'function') {
        window.Android.openExternalUrl(url);
        return;
      }
    } catch (e) {}
    try {
      var a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      window.open(url, '_blank');
    }
  }

  function parseIsoMs(ts) {
    if (!ts || String(ts).indexOf('__PRISM_') === 0) return 0;
    var ms = Date.parse(ts);
    return isNaN(ms) ? 0 : ms;
  }

  function checkCloudUpdate(silent) {
    var repo = getConfiguredUpdateRepo();
    if (!repo) {
      if (!silent) {
        updateState.msg = t('updNoRepo');
        renderSheet();
      }
      return;
    }
    updateState.checking = true;
    if (!silent) {
      updateState.msg = t('updChecking');
      renderSheet();
    }
    fetch('https://api.github.com/repos/' + repo + '/releases/latest')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rel) {
        updateState.checking = false;
        var tag = String(rel.tag_name || '').trim();
        var apkAsset = (rel.assets || []).find(function (a) { return a && a.name && /\.apk$/i.test(a.name); });
        var cur = getInstalledAppVer();
        var isNewerVer = !!(tag && apkAsset && cmpSemver(tag, cur) > 0);
        var localBuildMs = parseIsoMs(BUILD_TS);
        var hotInfo = (window.__AG_PRISM_HOT__ && window.__AG_PRISM_HOT__.getInfo) ? window.__AG_PRISM_HOT__.getInfo() : null;
        var hotMode = hotInfo && hotInfo.mode;
        var hotBuildMs = hotInfo && hotInfo.updatedAt ? parseIsoMs(hotInfo.updatedAt) : 0;
        var effectiveLocalMs = Math.max(localBuildMs, hotBuildMs);
        var remoteAssetMs = apkAsset ? parseIsoMs(apkAsset.updated_at) : 0;
        // Suppress skin hotfix false positives when running local hot-reload or when local/hot build is newer
        var isNewerBuild = !!(hotMode !== 'local' && apkAsset && effectiveLocalMs > 0 && remoteAssetMs > effectiveLocalMs + 180000);
        if (isNewerVer || isNewerBuild) {
          updateState.hasUpdate = true;
          updateState.latestTag = tag || cur;
          updateState.apkUrl = apkAsset.browser_download_url;
          updateState.msg = isNewerVer
            ? (t('updFound') + tag + ' (当前 v' + cur + ')')
            : (t('updHotfix') + (tag || ('v' + cur)) + ' (' + String(apkAsset.updated_at).slice(0, 16).replace('T', ' ') + ')');
          var fab = document.getElementById('ag-prism-m-fab');
          if (fab) fab.classList.add('has-update');
          if (silent) showToast(isNewerVer ? (t('updFound') + tag) : (t('updHotfix') + (tag || ('v' + cur))));
        } else {
          updateState.hasUpdate = false;
          updateState.latestTag = tag || cur;
          updateState.apkUrl = apkAsset ? apkAsset.browser_download_url : '';
          updateState.msg = t('updLatest') + ' (v' + cur + ')';
          var fab2 = document.getElementById('ag-prism-m-fab');
          if (fab2) fab2.classList.remove('has-update');
        }
        if (!silent) renderSheet();
      })
      .catch(function (err) {
        updateState.checking = false;
        if (!silent) {
          updateState.msg = t('updErr') + err.message;
          renderSheet();
        }
      });
  }

  function loadConfig() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var merged = Object.assign({}, DEFAULT_CFG, parsed);
        if (!parsed._v15MobileFirst) {
          merged.desktopEngine = false;
          merged.perfMode = 'quality';
          if (merged.wpOpacity === 34) merged.wpOpacity = 65;
          if (merged.wpScrim === 45) merged.wpScrim = 35;
          merged._v15MobileFirst = true;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (e2) {}
        }
        return merged;
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_CFG, { _v15MobileFirst: true });
  }

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function getLang() {
    if (cfg.uiLang === 'zh-CN' || cfg.uiLang === 'en') return cfg.uiLang;
    var nav = (navigator.language || '').toLowerCase();
    return nav.indexOf('zh') === 0 ? 'zh-CN' : 'en';
  }

  function t(key) {
    var dict = I18N[getLang()] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function haptic(ms) {
    if (!cfg.haptics) return;
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 10);
    } catch (e) {}
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('ag-prism-m-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2200);
  }

  /* --- IndexedDB for Local Wallpaper Image --- */
  function openIdb(cb) {
    try {
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function (ev) {
        var db = ev.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = function () { cb(null, req.result); };
      req.onerror = function () { cb(req.error || new Error('idb')); };
    } catch (e) { cb(e); }
  }

  function idbGet(key, cb) {
    openIdb(function (err, db) {
      if (err || !db) return cb(null);
      try {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var r = tx.objectStore(IDB_STORE).get(key);
        r.onsuccess = function () { cb(r.result || null); };
        r.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  }

  function idbSet(key, val, cb) {
    openIdb(function (err, db) {
      if (err || !db) return cb && cb(err);
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = function () { cb && cb(null); };
        tx.onerror = function () { cb && cb(tx.error); };
      } catch (e) { cb && cb(e); }
    });
  }

  /* --- Apply Theme & Sync Android System Bars --- */
  function resolveActivePreset() {
    if (cfg.followSystem) {
      var isSysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return isSysDark ? (cfg.darkFallback || 'obsidian') : (cfg.lightFallback || 'crystal');
    }
    return cfg.themePreset || 'obsidian';
  }

  var syncingDesktop = false;
  function getDesktopSyncPayload() {
    return Object.assign({}, cfg, { resolvedPreset: resolveActivePreset() });
  }

  function applyThemeAndStyles() {
    var html = document.documentElement;
    var preset = resolveActivePreset();
    var isLight = (preset === 'crystal' || preset === 'alabaster');
    var paletteAttr = 'obsidian';
    var lightPresetAttr = 'crystal';

    if (preset === 'host') {
      paletteAttr = 'host';
      isLight = document.body && document.body.classList.contains('theme-light');
    } else if (preset === 'warm') {
      paletteAttr = 'warm';
    } else if (preset === 'oled') {
      paletteAttr = 'oled';
    } else if (preset === 'crystal') {
      paletteAttr = 'obsidian';
      lightPresetAttr = 'crystal';
    } else if (preset === 'alabaster') {
      paletteAttr = 'obsidian';
      lightPresetAttr = 'alabaster';
    }

    if (!syncingDesktop && window.__AG_PRISM_DESKTOP_ACTIVE__ && typeof window.__AG_PRISM_SYNC_DESKTOP__ === 'function') {
      syncingDesktop = true;
      try { window.__AG_PRISM_SYNC_DESKTOP__(getDesktopSyncPayload()); } catch (e) {}
      syncingDesktop = false;
    }

    html.setAttribute('data-ag-cs-style', '1');
    html.setAttribute('data-ag-cs-palette', paletteAttr);
    html.setAttribute('data-ag-cs-theme', isLight ? 'light' : 'dark');
    html.setAttribute('data-ag-cs-light-preset', lightPresetAttr);
    html.setAttribute('data-ag-cs-accent', cfg.accent || 'cobalt');
    html.setAttribute('data-ag-cs-corners', cfg.corners || 'balanced');
    html.setAttribute('data-ag-cs-ambient', cfg.ambient || '0.85');
    html.setAttribute('data-ag-cs-composer', 'on');
    html.setAttribute('data-ag-cs-sidebar', 'on');
    html.setAttribute('data-ag-cs-home', 'studio');
    html.setAttribute('data-ag-cs-motion', 'standard');
    html.setAttribute('data-ag-cs-cjk', cfg.cjkTypo ? '1' : '0');
    html.setAttribute('data-ag-prism-perf', cfg.perfMode === 'battery' ? 'battery' : 'quality');
    html.setAttribute('data-ag-prism-compact', cfg.compactMode ? '1' : '0');
    html.setAttribute('data-ag-prism-live-think', cfg.liveThinkingBox !== false ? '1' : '0');
    html.setAttribute('data-ag-pm-model-btn', 'transparent');
    html.setAttribute('data-ag-pm-scroll-arrows', cfg.scrollArrows === false ? '0' : '1');
    html.setAttribute('data-ag-pm-composer-anim', cfg.composerPrismAnim === false ? '0' : '1');
    html.style.setProperty('--ag-ambient-mul', String(cfg.ambient || '0.85'));
    var gAlpha = cfg.glassAlpha !== undefined && cfg.glassAlpha !== null ? Number(cfg.glassAlpha) : 14;
    var gBlur = cfg.glassBlur !== undefined && cfg.glassBlur !== null ? Number(cfg.glassBlur) : 20;
    var gRim = cfg.glassRim !== undefined && cfg.glassRim !== null ? Number(cfg.glassRim) : 70;
    var gTsh = cfg.glassTextShadow !== undefined && cfg.glassTextShadow !== null ? Number(cfg.glassTextShadow) : 60;
    html.style.setProperty('--ag-glass-alpha', (Math.max(0, Math.min(50, gAlpha)) / 100).toFixed(3));
    html.style.setProperty('--ag-glass-blur', Math.max(0, Math.min(30, gBlur)) + 'px');
    html.style.setProperty('--ag-glass-rim', (Math.max(0, Math.min(100, gRim)) / 100).toFixed(2));
    html.style.setProperty('--ag-glass-tsh', (Math.max(0, Math.min(100, gTsh)) / 100).toFixed(2));

    var scale = Math.max(85, Math.min(130, Number(cfg.fontScale) || 100)) / 100;
    if (scale !== 1) {
      html.setAttribute('data-ag-prism-font-scale', '1');
      html.style.setProperty('--ag-prism-font-scale', String(scale));
    } else {
      html.removeAttribute('data-ag-prism-font-scale');
      html.style.removeProperty('--ag-prism-font-scale');
    }

    // Sync with antigravity-android theme_sync & native Android status/nav bar
    if (preset !== 'host') {
      html.classList.toggle('light', isLight);
      html.classList.toggle('dark', !isLight);
      if (document.body) {
        document.body.classList.toggle('theme-light', isLight);
        document.body.classList.toggle('theme-dark', !isLight);
      }
      try {
        if (window.Android && typeof window.Android.onVisualThemeChanged === 'function') {
          window.Android.onVisualThemeChanged(isLight ? 'light' : 'dark');
        }
      } catch (e) {}
    }

    applyWallpaper();
    applyExtrasVisibility();
  }

  function applyWallpaper() {
    var html = document.documentElement;
    var imgEl = document.getElementById('ag-prism-m-wallpaper-img');
    var mode = cfg.wpMode || 'off';
    var active = false;

    if (imgEl) {
      if (mode === 'custom' && customWpDataUrl) {
        imgEl.style.backgroundImage = 'url("' + customWpDataUrl.replace(/"/g, '\\"') + '")';
        active = true;
      } else if (BUILTIN_WP[mode]) {
        imgEl.style.backgroundImage = BUILTIN_WP[mode];
        active = true;
      } else {
        imgEl.style.backgroundImage = 'none';
      }
    }

    html.setAttribute('data-ag-prism-wp', active ? '1' : '0');
    if (active) {
      html.setAttribute('data-ag-prism-wallpaper', 'on');
    } else {
      html.removeAttribute('data-ag-prism-wallpaper');
    }
    var wpOp = cfg.wpOpacity !== undefined && cfg.wpOpacity !== null ? Number(cfg.wpOpacity) : 65;
    var wpBl = cfg.wpBlur !== undefined && cfg.wpBlur !== null ? Number(cfg.wpBlur) : 0;
    var wpSc = cfg.wpScrim !== undefined && cfg.wpScrim !== null ? Number(cfg.wpScrim) : 35;
    html.style.setProperty('--ag-prism-wp-opacity', String(wpOp / 100));
    html.style.setProperty('--ag-prism-wp-blur', wpBl + 'px');
    html.style.setProperty('--ag-prism-wp-scrim', String(wpSc / 100));
  }

  function applyExtrasVisibility() {
    var onHome = !!document.querySelector('.agy-home');
    var cat = document.getElementById('ag-prism-m-cat');
    if (cat) cat.classList.toggle('visible', true);
    var sb = document.getElementById('ag-prism-m-slashbar');
    if (sb) sb.classList.toggle('visible', false);
    var eb = document.getElementById('ag-prism-m-effort-bar');
    if (eb) eb.classList.toggle('visible', !!cfg.quickEffortBar && !onHome);
  }

  /* --- Thought Process Translator --- */
  function loadTrCache() {
    try {
      var raw = localStorage.getItem(TR_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveTrCache() {
    try {
      var keys = Object.keys(trCache);
      if (keys.length > 120) {
        keys.slice(0, keys.length - 100).forEach(function (k) { delete trCache[k]; });
      }
      localStorage.setItem(TR_CACHE_KEY, JSON.stringify(trCache));
    } catch (e) {}
  }

  function hashText(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + '_' + str.length;
  }

  function resolveChatEndpoint(base) {
    var clean = String(base || '').trim().replace(/\/+$/, '');
    if (!clean) return 'https://api.openai.com/v1/chat/completions';
    if (/\/chat\/completions$/i.test(clean)) return clean;
    return clean + '/chat/completions';
  }

  function callTranslateApi(text, cb) {
    var url = resolveChatEndpoint(cfg.trBaseUrl);
    var headers = { 'Content-Type': 'application/json' };
    if (cfg.trApiKey && cfg.trApiKey.trim()) {
      headers['Authorization'] = 'Bearer ' + cfg.trApiKey.trim();
    }
    var langMap = { 'zh-CN': 'Simplified Chinese', 'zh-TW': 'Traditional Chinese', 'en': 'English', 'ja': 'Japanese' };
    var targetName = langMap[cfg.trTargetLang] || 'Simplified Chinese';
    var payload = {
      model: (cfg.trModel || 'gpt-4o-mini').trim(),
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'Translate the following AI chain-of-thought concisely and accurately into ' + targetName + '. Preserve code identifiers, file paths, and markdown formatting. Output only the translation.' },
        { role: 'user', content: text }
      ]
    };

    fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(payload) })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (!out) throw new Error('Empty response');
        cb(null, out.trim());
      })
      .catch(function (err) { cb(err); });
  }

  function pumpTrQueue() {
    while (trInFlight < 2 && trQueue.length > 0) {
      var job = trQueue.shift();
      if (!job || !document.contains(job.el)) continue;
      (function (j) {
        trInFlight++;
        callTranslateApi(j.text, function (err, translated) {
          trInFlight--;
          if (!err && translated) {
            trCache[j.key] = translated;
            saveTrCache();
            renderTranslationOnEl(j.el, translated);
          } else {
            j.el.removeAttribute('data-ag-pm-tr-key');
          }
          pumpTrQueue();
        });
      })(job);
    }
  }

  function renderTranslationOnEl(el, translated) {
    if (cfg.trMode === 'off' || !document.contains(el)) return;
    var box = el.parentElement && el.parentElement.querySelector(':scope > .ag-prism-m-tr-box[data-for="' + el.getAttribute('data-ag-pm-tr-id') + '"]');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ag-prism-m-tr-box';
      box.setAttribute('data-for', el.getAttribute('data-ag-pm-tr-id') || '');
      el.insertAdjacentElement('afterend', box);
    }
    box.innerHTML = '';
    var badge = document.createElement('div');
    badge.className = 'ag-prism-m-tr-badge';
    badge.textContent = 'Prism AI';
    var content = document.createElement('div');
    content.textContent = translated;
    box.appendChild(badge);
    box.appendChild(content);

    if (cfg.trMode === 'immersive') {
      el.classList.add('ag-prism-m-tr-hidden');
    } else {
      el.classList.remove('ag-prism-m-tr-hidden');
    }
  }

  function clearRenderedTranslations() {
    document.querySelectorAll('.ag-prism-m-tr-box').forEach(function (b) { b.remove(); });
    document.querySelectorAll('.ag-prism-m-tr-hidden').forEach(function (e) { e.classList.remove('ag-prism-m-tr-hidden'); });
    document.querySelectorAll('[data-ag-pm-tr-key]').forEach(function (e) { e.removeAttribute('data-ag-pm-tr-key'); });
  }

  var trIdSeq = 0;
  function scanThoughtBlocks() {
    if (cfg.trMode === 'off') {
      trQueue = [];
      clearRenderedTranslations();
      return;
    }
    var selectors = [
      '[data-testid*="thought"]:not(.ag-prism-m-tr-box)',
      '[data-testid*="thinking"]:not(.ag-prism-m-tr-box)',
      '[data-testid*="reasoning"]:not(.ag-prism-m-tr-box)',
      '.ag-pm-dsh-card .ag-pm-dsh-item-text:not(.ag-prism-m-tr-box)'
    ].join(',');
    var nodes = document.querySelectorAll(selectors);
    nodes.forEach(function (el) {
      if (el.closest('#ag-prism-m-sheet')) return;
      var isDshText = el.classList && el.classList.contains('ag-pm-dsh-item-text');
      // Use dataset/textContent so collapsed cards or immersive-hidden originals remain readable
      var raw = (el.dataset && el.dataset.agPmTrRaw) || el.textContent || el.innerText || '';
      var text = String(raw).trim();
      if (text.length < 24 || text.length > 6000) return;
      var key = cfg.trTargetLang + ':' + hashText(text);
      if (!el.getAttribute('data-ag-pm-tr-id')) {
        el.setAttribute('data-ag-pm-tr-id', 't' + (++trIdSeq));
      }
      if (trCache[key]) {
        el.setAttribute('data-ag-pm-tr-key', key);
        renderTranslationOnEl(el, trCache[key]);
        return;
      }
      // For DSH thinking text: wait until settled/finished, and for collapsed historical turns translate on-demand when expanded
      if (isDshText) {
        if (el.getAttribute('data-ag-pm-tr-ready') === '0') return;
        var hostCard = el.closest('.ag-pm-dsh-card');
        if (hostCard && hostCard.classList.contains('collapsed') && hostCard.getAttribute('data-ag-dsh-latest') !== '1') {
          return;
        }
      }
      if (el.getAttribute('data-ag-pm-tr-key') === key) return;
      if (!cfg.trApiKey && !/localhost|127\.0\.0\.1/i.test(cfg.trBaseUrl || '')) return;
      el.setAttribute('data-ag-pm-tr-key', key);
      trQueue.push({ el: el, text: text, key: key });
    });
    pumpTrQueue();
  }

  /* --- Stream Fade + Thought Observer --- */
  var scanTimer = null;
  var activeMo = null;
  var activeTimers = [];
  var activeCleanups = [];
  function enhanceLongCodeBlocks() {
    var pres = document.querySelectorAll('pre');
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      if (pre.dataset.agPmFoldReady === '1') continue;
      if (pre.closest('#ag-prism-m-sheet')) continue;
      var codeEl = pre.querySelector('code') || pre;
      var txt = codeEl.textContent || '';
      var lines = txt.split('\n').length;
      if (lines <= 15) continue;
      pre.dataset.agPmFoldReady = '1';
      pre.classList.add('ag-pm-code-folded');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ag-pm-code-fold-btn';
      btn.textContent = (getLang() === 'zh-CN' ? '展开代码 (' + lines + ' 行)' : 'Expand (' + lines + ' lines)');
      (function (targetPre, toggleBtn, totalLines) {
        toggleBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var folded = targetPre.classList.toggle('ag-pm-code-folded');
          toggleBtn.textContent = folded
            ? (getLang() === 'zh-CN' ? '展开代码 (' + totalLines + ' 行)' : 'Expand (' + totalLines + ' lines)')
            : (getLang() === 'zh-CN' ? '收起代码' : 'Collapse');
        });
      })(pre, btn, lines);
      pre.appendChild(btn);
    }
  }

  function syncOverlayAvoidance() {
    var hasOverlay = false;
    var sheet = document.getElementById('ag-prism-m-sheet');
    if (sheet && sheet.classList.contains('open')) {
      hasOverlay = true;
    } else {
      var nodes = document.querySelectorAll(
        '[data-testid="bottom-sheet"],[data-testid="bottom-sheet-backdrop"],[data-testid="battle-overview-dropdown"],[data-testid="context-menu-popup"],[role="dialog"],.agy-overlay'
      );
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.closest('#ag-prism-m-sheet')) continue;
        var st = window.getComputedStyle(n);
        if (st && st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity || '1') > 0.05) {
          var rect = n.getBoundingClientRect();
          if (rect.width > 40 && rect.height > 40) {
            hasOverlay = true;
            break;
          }
        }
      }
    }
    var composerCard = document.querySelector('.surface-composer-card, .surface-composer');
    var hasVisibleComposer = false;
    if (composerCard) {
      var cRect = composerCard.getBoundingClientRect();
      var cStyle = window.getComputedStyle(composerCard);
      hasVisibleComposer = cRect.width > 0 && cRect.height > 0 && cStyle.display !== 'none' && cStyle.visibility !== 'hidden';
    }
    ['ag-prism-m-fab', 'ag-prism-m-slashbar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('ag-overlay-hidden', hasOverlay);
    });
    ['ag-prism-m-cat', 'ag-prism-m-effort-bar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('ag-overlay-hidden', hasOverlay || !hasVisibleComposer);
    });
  }

  function syncQuotaVial() {
    if (cfg.quotaVial === false) {
      document.querySelectorAll('.ag-pm-vial').forEach(function (n) { n.remove(); });
      document.querySelectorAll('.ag-pm-vial-host').forEach(function (n) { n.classList.remove('ag-pm-vial-host'); });
      return;
    }
    var hosts = document.querySelectorAll('[data-testid="context-usage-indicator"]');
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      var pct = 18;
      var label = (host.getAttribute('aria-label') || host.getAttribute('title') || host.textContent || '');
      var m = label.match(/(\d+(?:\.\d+)?)\s*%/);
      if (m) {
        pct = Math.max(0, Math.min(100, Math.round(parseFloat(m[1]))));
      } else {
        var circles = host.querySelectorAll('svg circle');
        for (var j = 0; j < circles.length; j++) {
          var da = parseFloat(circles[j].getAttribute('stroke-dasharray') || circles[j].style.strokeDasharray || '0');
          var dof = parseFloat(circles[j].getAttribute('stroke-dashoffset') || circles[j].style.strokeDashoffset || '0');
          if (da > 0 && !isNaN(dof)) {
            pct = Math.max(0, Math.min(100, Math.round((1 - dof / da) * 100)));
            break;
          }
        }
      }
      host.classList.add('ag-pm-vial-host');
      var vial = host.querySelector('.ag-pm-vial');
      if (!vial) {
        vial = document.createElement('span');
        vial.className = 'ag-pm-vial';
        vial.innerHTML = '<span class="ag-pm-vial-liquid"></span>';
        host.appendChild(vial);
      }
      var liq = vial.querySelector('.ag-pm-vial-liquid');
      if (liq) liq.style.setProperty('--ag-vial-pct', pct + '%');
      var level = pct >= 82 ? 'danger' : (pct >= 60 ? 'warn' : 'ok');
      vial.setAttribute('data-level', level);
    }
  }

  function syncGeneratingState() {
    var generating = !!document.querySelector('[data-testid="input-cancel-button"], button[aria-label*="Stop"], button[aria-label*="停止"]');
    var cards = document.querySelectorAll('.surface-composer-card, .surface-composer');
    for (var i = 0; i < cards.length; i++) {
      if (generating) cards[i].setAttribute('data-ag-generating', '1');
      else cards[i].removeAttribute('data-ag-generating');
    }
  }

  function enhanceThinkingBars() {
    var btns = document.querySelectorAll('button, [role="button"]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.dataset.agPmThoughtStyled === '1') continue;
      if (b.closest('#ag-prism-m-sheet, #ag-prism-m-effort-bar, #ag-prism-m-slashbar')) continue;
      var txt = (b.textContent || '').trim();
      if (!txt || txt.length > 48) continue;
      if (/^(Thought for|Thinking\b|已思考|思考了|正在思考)/i.test(txt)) {
        b.dataset.agPmThoughtStyled = '1';
        b.classList.add('ag-pm-thought-bar');
        if (!b.querySelector('.ag-pm-thought-dot')) {
          var dot = document.createElement('span');
          dot.className = 'ag-pm-thought-dot';
          b.insertBefore(dot, b.firstChild);
        }
      }
    }
  }

  function detectCurrentEffort() {
    var trig = document.querySelector('[data-testid="model-selector-trigger"]');
    var txt = trig ? (trig.textContent || '') : '';
    if (/\bLow\b|低/i.test(txt)) return 'low';
    if (/\bHigh\b|\bXHigh\b|高/i.test(txt)) return 'high';
    if (/\bMedium\b|\bMed\b|中/i.test(txt)) return 'medium';
    return '';
  }

  var EFFORT_LEVELS = ['low', 'medium', 'high'];
  var EFFORT_PCT = { low: 0, medium: 50, high: 100 };
  var stealthEffortRunning = false;

  function tagScrollButtons() {
    var btns = document.querySelectorAll('.agy-scroll-bottom');
    if (!btns.length) return;
    if (btns.length === 1) {
      var lbl = ((btns[0].getAttribute('aria-label') || '') + ' ' + (btns[0].getAttribute('title') || '')).toLowerCase();
      var isUp = /top|up|顶|上/.test(lbl);
      btns[0].setAttribute('data-ag-scroll-dir', isUp ? 'up' : 'down');
      return;
    }
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var l = ((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).toLowerCase();
      if (/top|up|顶|上/.test(l)) {
        b.setAttribute('data-ag-scroll-dir', 'up');
      } else if (/bottom|down|底|下/.test(l)) {
        b.setAttribute('data-ag-scroll-dir', 'down');
      } else {
        // Fallback by DOM order when labels are absent: first is up, second is down
        b.setAttribute('data-ag-scroll-dir', i === 0 ? 'up' : 'down');
      }
    }
  }

  function suppressSoftKeyboard(durationMs) {
    var ms = durationMs || 600;
    try {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    } catch (e) {}
    var inputs = document.querySelectorAll('textarea, input, [contenteditable="true"]');
    var saved = [];
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      saved.push({ el: el, im: el.getAttribute('inputmode') });
      el.setAttribute('inputmode', 'none');
    }
    var guard = function (ev) {
      var tgt = ev.target;
      if (tgt && tgt.matches && tgt.matches('textarea, input, [contenteditable="true"]')) {
        try { tgt.blur(); } catch (e) {}
      }
    };
    document.addEventListener('focusin', guard, true);
    setTimeout(function () {
      document.removeEventListener('focusin', guard, true);
      for (var j = 0; j < saved.length; j++) {
        if (saved[j].im === null) saved[j].el.removeAttribute('inputmode');
        else saved[j].el.setAttribute('inputmode', saved[j].im);
      }
    }, ms);
  }

  function tagTimelineStepBadges() {
    var rows = document.querySelectorAll('[data-testid="progress-updates-timeline"] > div, [data-testid="thinking-collapsible-trigger"]');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.dataset.agStepBadged === '1') continue;
      var txt = (r.textContent || '').trim();
      if (!txt) continue;
      var kind = '';
      var label = '';
      if (r.getAttribute('data-testid') === 'thinking-collapsible-trigger' || /^(Thought|Thinking|思考)/i.test(txt)) {
        kind = 'think';
        label = getLang() === 'zh-CN' ? '思考' : 'Think';
      } else if (/run_command|Ran command|Running command|执行|终端|command/i.test(txt)) {
        kind = 'cmd';
        label = getLang() === 'zh-CN' ? '跑命令' : 'Cmd';
      } else if (/edit_file|write_file|Edited|Created|修改|写入|diff/i.test(txt)) {
        kind = 'edit';
        label = getLang() === 'zh-CN' ? '改代码' : 'Edit';
      } else if (/read_file|Read |Analyzed|读取|查看/i.test(txt)) {
        kind = 'read';
        label = getLang() === 'zh-CN' ? '读文件' : 'Read';
      }
      if (!kind) continue;
      r.dataset.agStepBadged = '1';
      var badge = document.createElement('span');
      badge.className = 'ag-pm-step-badge';
      badge.dataset.kind = kind;
      badge.textContent = label;
      r.insertBefore(badge, r.firstChild);
    }
  }

  function syncLiveThinkingBox() {
    if (cfg.liveThinkingBox === false) return;
    var generating = !!document.querySelector('[data-testid="input-cancel-button"]');

    // Auto-expand thinking triggers & tool-group/progress timeline triggers so steps stay unfolded (DSH style)
    var triggers = document.querySelectorAll('[data-testid="thinking-collapsible-trigger"], [data-testid="progress-updates-collapsible-trigger"]');
    for (var i = 0; i < triggers.length; i++) {
      var tr = triggers[i];
      if (tr.getAttribute('data-testid') === 'thinking-collapsible-trigger' && !tr.querySelector('.ag-pm-thought-dot')) {
        var dot = document.createElement('span');
        dot.className = 'ag-pm-thought-dot';
        tr.insertBefore(dot, tr.firstChild);
      }
      if (generating && tr.getAttribute('aria-expanded') === 'false' && tr.dataset.agAutoExp !== '1') {
        tr.dataset.agAutoExp = '1';
        try { tr.click(); } catch (e) {}
      }
    }

    tagTimelineStepBadges();

    if (generating) {
      var scrollers = document.querySelectorAll('[data-testid="thinking-collapsible-content"], [data-testid="progress-updates-timeline"]');
      for (var j = 0; j < scrollers.length; j++) {
        var s = scrollers[j];
        if (s.scrollHeight - s.clientHeight > 4) {
          s.scrollTop = s.scrollHeight;
        }
      }
    }
  }

  var composerResizeObs = null;
  var observedComposerEl = null;
  function findBottomComposerCard() {
    // 1. Primary: locate visible input/textarea/contenteditable with placeholder containing 随便提问 / Ask / @
    var inputs = document.querySelectorAll('textarea, input, [contenteditable="true"]');
    var bestCard = null;
    var bestBottom = -1;
    for (var j = 0; j < inputs.length; j++) {
      var inp = inputs[j];
      if (inp.closest('[data-testid="agent-response"], [data-testid="user-message"], #ag-prism-m-sheet')) continue;
      var ph = String(inp.getAttribute('placeholder') || inp.getAttribute('aria-label') || '');
      if (!/(随便提问|Ask anything|Ask|@|提及)/i.test(ph)) continue;
      var ir = inp.getBoundingClientRect();
      if (!ir || ir.height <= 0 || ir.width < 40) continue;
      var card = inp.closest('.surface-composer-card, .surface-composer, form');
      if (!card) {
        var cur = inp.parentElement;
        while (cur && cur !== document.body) {
          var cr = cur.getBoundingClientRect();
          if (cr.height > 40 && cr.height < 360 && cr.width > 180) {
            if (cur.querySelector('[data-testid="model-selector-trigger"], button')) {
              card = cur;
              break;
            }
          }
          cur = cur.parentElement;
        }
      }
      if (!card) card = inp.parentElement;
      if (!card) continue;
      var r = card.getBoundingClientRect();
      if (r.bottom > bestBottom) {
        bestBottom = r.bottom;
        bestCard = card;
      }
    }
    if (bestCard) return bestCard;

    // 2. Fallback: bottom-most .surface-composer-card / .surface-composer with an input inside
    var cards = document.querySelectorAll('.surface-composer-card, .surface-composer');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.closest('[data-testid="agent-response"], [data-testid="user-message"], [data-testid="progress-updates-timeline"], #ag-prism-m-sheet')) continue;
      var cr2 = c.getBoundingClientRect();
      if (!cr2 || cr2.width < 120 || cr2.height <= 0) continue;
      if (!c.querySelector('textarea, [contenteditable="true"]')) continue;
      if (cr2.bottom > bestBottom) {
        bestBottom = cr2.bottom;
        bestCard = c;
      }
    }
    return bestCard;
  }

  function markHomeGlassElements() {
    try {
      var vw = window.innerWidth || 390;
      var vh2 = window.innerHeight || 800;
      var bodyTxt = document.body ? (document.body.innerText || '') : '';
      var isHomePage = !!(document.querySelector('.agy-home') || /(自动化|插件|Show\s+\d+\s+More)/.test(bodyTxt));

      var allEls = document.querySelectorAll('button, [role="button"], a, div, span');
      var topCandidates = [];
      var listCandidates = [];

      for (var hi = 0; hi < allEls.length; hi++) {
        var hb = allEls[hi];
        if (hb.closest('.surface-composer-card, .surface-composer, #ag-prism-m-sheet, #ag-prism-m-effort-bar, #ag-prism-m-cat, [data-testid="conversation-row-history"], .agy-sidebar-row, [data-testid="agent-response"]')) continue;
        var htxt = (hb.textContent || '').replace(/\s+/g, ' ').trim();
        var hr = hb.getBoundingClientRect();
        if (!hr || hr.width <= 0 || hr.height <= 0) continue;

        if (isHomePage) {
          // 1. "Show N More" / "显示更多" (relaxed whitespace match on innermost compact node)
          if (hr.height <= 48 && hr.width <= 240 && (/^Show \d+ More$/i.test(htxt) || /^显示更多/.test(htxt) || (/More$/i.test(htxt) && htxt.length <= 18))) {
            var hasSameChildMore = false;
            for (var cm = 0; cm < hb.children.length; cm++) {
              if ((hb.children[cm].textContent || '').replace(/\s+/g, ' ').trim() === htxt) { hasSameChildMore = true; break; }
            }
            if (!hasSameChildMore) {
              var moreTarget = hb.closest('button, [role="button"], a') || hb;
              if (!moreTarget.classList.contains('ag-prism-show-more-pill')) moreTarget.classList.add('ag-prism-show-more-pill');
            }
            continue;
          }

          // 2. "空闲 v" / "Idle" dropdown pill (innermost compact node)
          if (hr.height <= 48 && hr.width <= 180 && (/^空闲(\s*[▾⌄v])?$/i.test(htxt) || /^Idle(\s*[▾⌄v])?$/i.test(htxt))) {
            var hasSameChildIdle = false;
            for (var ci = 0; ci < hb.children.length; ci++) {
              if ((hb.children[ci].textContent || '').replace(/\s+/g, ' ').trim() === htxt) { hasSameChildIdle = true; break; }
            }
            if (!hasSameChildIdle) {
              var idleTarget = hb.closest('button, [role="button"], a') || hb;
              if (!idleTarget.classList.contains('ag-prism-idle-pill')) idleTarget.classList.add('ag-prism-idle-pill');
            }
            continue;
          }
        }

        // 3. Collect icon-only interactive buttons for top-right (Home: 2, Chat: 3) & Home list header (2)
        if ((hb.tagName === 'BUTTON' || hb.tagName === 'A' || hb.getAttribute('role') === 'button') && !htxt && hb.querySelector('svg')) {
          var label = String(hb.getAttribute('aria-label') || hb.getAttribute('title') || '');
          var minRight = isHomePage ? vw * 0.65 : vw * 0.55;
          if (hr.top < 110 && hr.right > minRight && hr.width <= 56 && hr.height <= 56) {
            var prio = /(search|搜索|setting|设置)/i.test(label) ? 1 : 0;
            topCandidates.push({ el: hb, right: hr.right, prio: prio });
          } else if (isHomePage && hr.top >= 110 && hr.top < vh2 * 0.65 && hr.right > vw * 0.65 && hr.width <= 48 && hr.height <= 48) {
            listCandidates.push({ el: hb, right: hr.right });
          }
        }
      }

      // Cap top-right icon buttons: 2 on Home (Search/Settings), 3 on Chat (More/List/Split)
      // Also expand from the rightmost matched button's parent flex container so ALL sibling header buttons get tagged!
      var topCap = isHomePage ? 2 : 3;
      topCandidates.sort(function (a, b) {
        if (a.prio !== b.prio) return b.prio - a.prio;
        return b.right - a.right;
      });
      var finalTopEls = [];
      if (topCandidates.length > 0) {
        var anchorBtn = topCandidates[0].el;
        var grp = anchorBtn.parentElement;
        for (var up = 0; up < 2 && grp && grp !== document.body; up++) {
          var sibs = grp.querySelectorAll('button, [role="button"], a');
          var validSibs = [];
          for (var si = 0; si < sibs.length; si++) {
            var sb = sibs[si];
            if (sb.closest('#ag-prism-m-sheet, #ag-prism-m-cat')) continue;
            var sr = sb.getBoundingClientRect();
            if (sr && sr.width > 0 && sr.height > 0 && sr.top < 110 && sr.right > vw * 0.45 && sr.width <= 60 && sr.height <= 60 && sb.querySelector('svg')) {
              validSibs.push(sb);
            }
          }
          if (validSibs.length >= topCap) {
            finalTopEls = validSibs.slice(-topCap);
            break;
          }
          grp = grp.parentElement;
        }
      }
      if (!finalTopEls.length) {
        for (var ti = 0; ti < Math.min(topCap, topCandidates.length); ti++) {
          finalTopEls.push(topCandidates[ti].el);
        }
      }
      for (var fi = 0; fi < finalTopEls.length; fi++) {
        var fe = finalTopEls[fi];
        if (!fe.classList.contains('ag-prism-top-icon-btn')) {
          fe.classList.add('ag-prism-top-icon-btn');
        }
      }

      if (isHomePage) {
        listCandidates.sort(function (a, b) { return b.right - a.right; });
        for (var li = 0; li < Math.min(2, listCandidates.length); li++) {
          if (!listCandidates[li].el.classList.contains('ag-prism-list-icon-btn')) {
            listCandidates[li].el.classList.add('ag-prism-list-icon-btn');
          }
        }
      }
      // Global TreeWalker pass for "Show N More" / "Show Less" / "显示更多" / "收起"
      try {
        var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var tn;
        while ((tn = tw.nextNode())) {
          var tv = (tn.nodeValue || '').replace(/\s+/g, ' ').trim();
          if (!tv) continue;
          if (/^(Show\s*\d*\s*(More|Less)|显示更多|收起)$/i.test(tv)) {
            var pel = tn.parentElement;
            if (!pel || pel.closest('#ag-prism-m-sheet, .surface-composer-card')) continue;
            var targetPill = pel.closest('button, [role="button"], a') || pel;
            if (!targetPill.classList.contains('ag-prism-show-more-pill')) {
              targetPill.classList.add('ag-prism-show-more-pill');
            }
          }
        }
      } catch (e2) {}

      // Tag message action footers ("just now" / "1m ago" / "刚刚" + copy/undo buttons) so they stay visible on mobile
      try {
        var twF = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var tfn;
        while ((tfn = twF.nextNode())) {
          var tfv = (tfn.nodeValue || '').trim();
          if (!tfv || tfv.length > 24) continue;
          if (/^(just now|\d+\s*[smhd]\s*ago|刚刚|\d+\s*(秒|分钟|小时|天)前)$/i.test(tfv)) {
            var fp = tfn.parentElement;
            for (var fu = 0; fu < 3 && fp && fp !== document.body; fu++) {
              if (fp.querySelector && fp.querySelector('button, svg')) {
                var fr = fp.getBoundingClientRect();
                if (fr && fr.height > 0 && fr.height <= 48) {
                  if (!fp.classList.contains('ag-prism-msg-footer')) fp.classList.add('ag-prism-msg-footer');
                  break;
                }
              }
              fp = fp.parentElement;
            }
          }
        }
      } catch (e3) {}

      // Re-tag immediately after clicking/tapping top-right header icons or Show More / 收起
      if (!window.__AG_PM_MORE_CLICK_BOUND__) {
        window.__AG_PM_MORE_CLICK_BOUND__ = true;
        var reTagOnInteract = function (ev) {
          var vwClick = window.innerWidth || 390;
          var tEl = ev.target && ev.target.closest ? (ev.target.closest('button, [role="button"], a') || ev.target) : null;
          var txt = tEl ? (tEl.textContent || '').trim() : '';
          var isTopRightClick = (ev.clientY < 110 && ev.clientX > vwClick * 0.50) || !!(tEl && tEl.classList && tEl.classList.contains('ag-prism-top-icon-btn'));
          if (isTopRightClick || /(Show|More|Less|收起|显示更多)/i.test(txt)) {
            setTimeout(markHomeGlassElements, 50);
            setTimeout(markHomeGlassElements, 150);
            setTimeout(markHomeGlassElements, 350);
            setTimeout(markHomeGlassElements, 600);
            setTimeout(markHomeGlassElements, 900);
          }
        };
        document.addEventListener('click', reTagOnInteract, true);
        document.addEventListener('pointerup', reTagOnInteract, true);
      }
    } catch (e) {}
  }

  var isSyncingComposer = false;
  var composerSyncTimer = null;
  function scheduleComposerSync() {
    if (composerSyncTimer) return;
    composerSyncTimer = setTimeout(function () {
      composerSyncTimer = null;
      markHomeGlassElements();
      syncComposerAnchorPosition();
    }, 120);
  }
  function setAttrIfNeeded(el, name, val) {
    if (el && el.getAttribute(name) !== val) el.setAttribute(name, val);
  }
  function syncComposerAnchorPosition() {
    if (isSyncingComposer) return;
    isSyncingComposer = true;
    try {
      var card = findBottomComposerCard();
      var eb = document.getElementById('ag-prism-m-effort-bar');
      var cat = document.getElementById('ag-prism-m-cat');
      if (!card) return;

      // Re-create effort bar if React unmounted it during route transitions
      if (!eb && cfg.quickEffortBar !== false && typeof buildInteractiveEffortSlider === 'function') {
        eb = document.createElement('div');
        eb.id = 'ag-prism-m-effort-bar';
        buildInteractiveEffortSlider(eb, false);
        if (typeof updateSliderVisual === 'function' && typeof detectCurrentEffort === 'function') {
          updateSliderVisual(eb, detectCurrentEffort() || 'medium');
        }
        var onHomeNow = !!document.querySelector('.agy-home');
        eb.classList.toggle('visible', !!cfg.quickEffortBar && !onHomeNow);
      }

      // Attach ResizeObserver once per mounted composer element (debounced)
      if (typeof ResizeObserver !== 'undefined' && observedComposerEl !== card) {
        if (composerResizeObs) {
          try { composerResizeObs.disconnect(); } catch (e) {}
        }
        observedComposerEl = card;
        composerResizeObs = new ResizeObserver(function () {
          scheduleComposerSync();
        });
        composerResizeObs.observe(card);
      }

      var rect = card.getBoundingClientRect();
      if (!rect || rect.height <= 0 || rect.top <= 0) return;

      var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;

      if (eb) {
        // Keep effort bar detached in document.body so it NEVER affects composer card flex/auto-grow
        if (eb.parentElement !== document.body) {
          document.body.appendChild(eb);
        }
        eb.classList.remove('ag-kb-hidden');
        // Always sit tightly right above the bottom input card (6px gap)
        var newBottom = Math.max(8, Math.round(vh - rect.top + 6));
        var curBottom = parseInt(eb.style.bottom, 10) || 0;
        if (Math.abs(newBottom - curBottom) >= 4) {
          eb.style.bottom = newBottom + 'px';
        }
        // Dynamically reserve space under "本机 / swarm_board" bar so slider sits cleanly between it and composer
        var ebVisible = eb.classList.contains('visible') && !eb.classList.contains('ag-overlay-hidden');
        var ebH = ebVisible ? (eb.getBoundingClientRect().height || 34) : 0;
        var gapVal = ebVisible ? (Math.round(ebH) + 8) + 'px' : '0px';
        if (document.documentElement.style.getPropertyValue('--ag-pm-proj-bar-gap') !== gapVal) {
          document.documentElement.style.setProperty('--ag-pm-proj-bar-gap', gapVal);
        }
      }
      // Tag the native "本机 / swarm / workspace" bar above composer only when attribute not already set
      try {
        var barScopes = [];
        if (card.previousElementSibling) barScopes.push(card.previousElementSibling);
        if (card.parentElement && card.parentElement.previousElementSibling) barScopes.push(card.parentElement.previousElementSibling);
        if (card.parentElement) {
          var matchedBtns = [];
          var btns = card.parentElement.querySelectorAll('button, [role="button"]');
          for (var bi = 0; bi < btns.length; bi++) {
            var bt = btns[bi];
            if (card.contains(bt) || bt.closest('#ag-prism-m-effort-bar, #ag-prism-m-sheet')) continue;
            var btxt = (bt.textContent || '').trim();
            if (/(本机|Local|swarm|项目|空间|workspace)/i.test(btxt)) {
              setAttrIfNeeded(bt, 'data-ag-pm-project-bar', '1');
              matchedBtns.push(bt);
            }
          }
          // Clean stale row tags first, then tag ONLY the single shared row container above card
          var oldRows = card.parentElement.querySelectorAll('[data-ag-pm-project-bar-row="1"]');
          for (var oi = 0; oi < oldRows.length; oi++) oldRows[oi].removeAttribute('data-ag-pm-project-bar-row');
          var sharedRow = null;
          if (matchedBtns.length >= 2) {
            var anc = matchedBtns[0].parentElement;
            while (anc && anc !== document.body && anc !== card.parentElement) {
              if (anc.contains(matchedBtns[1]) && !anc.contains(card)) {
                sharedRow = anc;
                break;
              }
              anc = anc.parentElement;
            }
          }
          if (!sharedRow && card.previousElementSibling && card.previousElementSibling.id !== 'ag-prism-m-effort-bar') {
            var ps = card.previousElementSibling;
            var psRect = ps.getBoundingClientRect();
            if (psRect && psRect.height > 0 && psRect.height <= 90 && /(本机|Local|swarm|项目|空间|workspace)/i.test(ps.textContent || '')) {
              sharedRow = ps;
            }
          }
          if (sharedRow) setAttrIfNeeded(sharedRow, 'data-ag-pm-project-bar-row', '1');
        }
        // Walk up 1~3 parent wrappers of the tagged project bar (stop before composer outer/scroll list)
        var taggedBars = document.querySelectorAll('[data-ag-pm-project-bar="1"]');
        for (var ti = 0; ti < taggedBars.length; ti++) {
          var p = taggedBars[ti].parentElement;
          var depth = 0;
          while (p && p !== document.body && p !== card && depth < 3) {
            var pr = p.getBoundingClientRect();
            if (pr && pr.height > 260) break;
            if (!p.contains(card) || (card.parentElement && p === card.parentElement && pr.height <= 260)) {
              setAttrIfNeeded(p, 'data-ag-pm-project-bar-wrap', '1');
            }
            p = p.parentElement;
            depth++;
          }
        }
      } catch (e) {}
      // If attachments/images are present inside the composer, skip dynamic geometry tweaks
      var hasAttachment = !!card.querySelector('img, [data-testid*="attachment"], [class*="attachment"]');
      if (hasAttachment) return;
    } finally {
      setTimeout(function () { isSyncingComposer = false; }, 16);
    }
  }

  var cachedPrefStore = null;
  var prefStoreHitPath = '';
  var lastPrefError = '';

  function isPrefStoreObj(val) {
    if (!val || typeof val !== 'object') return false;
    try {
      if (typeof val.getState === 'function') {
        var st = val.getState();
        if (st && typeof st.getPrefValue === 'function' && typeof st.setPrefValue === 'function') {
          return true;
        }
      }
      if (typeof val.getPrefValue === 'function' && typeof val.setPrefValue === 'function') {
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getFiberFromEl(el) {
    if (!el) return null;
    try {
      var keys = Object.keys(el);
      for (var i = 0; i < keys.length; i++) {
        if (keys[i].indexOf('__reactFiber$') === 0 || keys[i].indexOf('__reactContainer$') === 0) {
          var v = el[keys[i]];
          return v && v.current ? v.current : v;
        }
      }
    } catch (e) {}
    return null;
  }

  function findNativePrefStore() {
    if (cachedPrefStore) return cachedPrefStore;
    try {
      // Fast path 1: Walk UPWARD via fiber.return from mounted deep nodes (passes directly through Jl.Provider in ~25 steps!)
      var anchors = [
        document.querySelector('[data-testid="model-selector-trigger"]'),
        document.querySelector('.surface-composer-card'),
        document.querySelector('main'),
        document.querySelector('.agy-shell'),
        document.querySelector('.agy-home')
      ];
      for (var a = 0; a < anchors.length; a++) {
        var f = getFiberFromEl(anchors[a]);
        var upSteps = 0;
        while (f && upSteps < 160) {
          upSteps++;
          var pv = f.memoizedProps && f.memoizedProps.value;
          if (isPrefStoreObj(pv)) {
            cachedPrefStore = pv;
            prefStoreHitPath = 'return-up(' + upSteps + ')';
            return pv;
          }
          // Also check context dependencies / hook memoizedState
          var ms = f.memoizedState;
          var hSteps = 0;
          while (ms && hSteps < 20) {
            hSteps++;
            if (isPrefStoreObj(ms.memoizedState)) {
              cachedPrefStore = ms.memoizedState;
              prefStoreHitPath = 'hook(' + upSteps + ')';
              return ms.memoizedState;
            }
            ms = ms.next;
          }
          f = f.return;
        }
      }

      // Fallback path 2: Wide BFS from #root (up to 12000 nodes)
      var rootFiber = getFiberFromEl(document.getElementById('root') || document.body);
      if (rootFiber) {
        var q = [rootFiber];
        var visited = 0;
        while (q.length && visited < 12000) {
          var cur = q.shift();
          visited++;
          var val = cur.memoizedProps && cur.memoizedProps.value;
          if (isPrefStoreObj(val)) {
            cachedPrefStore = val;
            prefStoreHitPath = 'bfs(' + visited + ')';
            return val;
          }
          if (cur.child) q.push(cur.child);
          if (cur.sibling) q.push(cur.sibling);
        }
      }
    } catch (e) {
      lastPrefError = String(e && e.message || e);
    }
    return null;
  }

  function getPrefStoreState(store) {
    if (!store) return null;
    return typeof store.getState === 'function' ? store.getState() : store;
  }

  function applyNativeVerboseThinking(enabled) {
    try {
      var store = findNativePrefStore();
      if (!store) return false;
      var st = getPrefStoreState(store);
      if (!st || typeof st.setPrefValue !== 'function') return false;
      var cur = st.getPrefValue('verboseConversationSteps');
      if (Boolean(cur) !== Boolean(enabled)) {
        var res = st.setPrefValue('verboseConversationSteps', Boolean(enabled));
        if (res && typeof res.catch === 'function') {
          res.catch(function (err) { lastPrefError = String(err && err.message || err); });
        }
      }
      return true;
    } catch (e) {
      lastPrefError = String(e && e.message || e);
      return false;
    }
  }

  var wasGeneratingPrev = false;
  var lastDshStats = { found: false, total: 0, thinks: 0, tools: 0, source: '', turnKey: '' };

  function clearAllDshCards() {
    document.querySelectorAll('.ag-pm-dsh-card, #ag-prism-m-dsh-card').forEach(function (c) { c.remove(); });
    document.querySelectorAll('[data-ag-pm-has-dsh]').forEach(function (n) { n.removeAttribute('data-ag-pm-has-dsh'); });
    document.documentElement.removeAttribute('data-ag-pm-dsh-active');
  }

  function createDshCardEl(isLatest) {
    var dsh = document.createElement('div');
    dsh.className = 'ag-pm-dsh-card collapsed';
    dsh.setAttribute('data-ag-dsh-latest', isLatest ? '1' : '0');
    dsh.innerHTML = '<div class="ag-pm-dsh-head">'
      + '<div class="ag-pm-dsh-title-wrap"><span class="ag-pm-thought-dot"></span><span class="ag-pm-dsh-label">'
      + (getLang() === 'zh-CN' ? (isLatest ? '实时思考与执行流' : '思考与执行流') : (isLatest ? 'Live Thinking & Tools' : 'Thinking & Tools'))
      + '</span><span class="ag-pm-dsh-meta"></span></div>'
      + '<button type="button" class="ag-pm-dsh-toggle">' + (getLang() === 'zh-CN' ? '展开' : 'Expand') + '</button>'
      + '</div><div class="ag-pm-dsh-body"></div>';
    dsh._agDshState = { turnKey: '', collapsed: true, userToggled: false, sig: '' };
    dsh.querySelector('.ag-pm-dsh-head').addEventListener('click', function () {
      var st = dsh._agDshState;
      st.collapsed = !st.collapsed;
      st.userToggled = true;
      dsh.classList.toggle('collapsed', st.collapsed);
      var tb = dsh.querySelector('.ag-pm-dsh-toggle');
      if (tb) tb.textContent = st.collapsed ? (getLang() === 'zh-CN' ? '展开' : 'Expand') : (getLang() === 'zh-CN' ? '收起' : 'Fold');
      if (!st.collapsed && cfg.trMode !== 'off') {
        scanThoughtBlocks();
      }
    });
    return dsh;
  }

  function mountDshCardInFlow(card, agentResp) {
    if (!card || !agentResp) return false;
    // Hard safety guard: never mount inside or wrapping any user bubble
    if (agentResp.closest('[data-testid="user-message"], .agy-user-bubble')
        || agentResp.querySelector('[data-testid="user-message"], .agy-user-bubble')) {
      return false;
    }
    // Enforce pure normal document flow (zero fixed/absolute/transform offset)
    card.style.position = '';
    card.style.top = '';
    card.style.right = '';
    card.style.bottom = '';
    card.style.left = '';
    card.style.transform = '';

    // Mount strictly INSIDE [data-testid="agent-response"] at its top, right before [data-step-rows="true"] (reply body)
    var stepRows = null;
    var children = agentResp.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i] !== card && children[i].hasAttribute('data-step-rows')) {
        stepRows = children[i];
        break;
      }
    }
    var anchor = stepRows || agentResp.firstElementChild;
    if (anchor && anchor !== card) {
      if (card.parentNode !== agentResp || card.nextSibling !== anchor) {
        agentResp.insertBefore(card, anchor);
      }
    } else if (card.parentNode !== agentResp) {
      agentResp.insertBefore(card, agentResp.firstChild);
    }
    return true;
  }

  function classifyToolKind(name) {
    var n = String(name || '').toLowerCase();
    if (/command|bash|shell|terminal|exec/.test(n)) return { kind: 'cmd', label: getLang() === 'zh-CN' ? '跑命令' : 'Cmd' };
    if (/edit|write|replace|patch|create|update/.test(n)) return { kind: 'edit', label: getLang() === 'zh-CN' ? '改代码' : 'Edit' };
    if (/read|view|grep|find|list|search|inspect/.test(n)) return { kind: 'read', label: getLang() === 'zh-CN' ? '读文件' : 'Read' };
    return { kind: 'read', label: name || (getLang() === 'zh-CN' ? '工具' : 'Tool') };
  }

  function extractToolDetail(name, rawArgs) {
    var obj = rawArgs;
    if (typeof rawArgs === 'string') {
      try { obj = JSON.parse(rawArgs); } catch (e) { return rawArgs.slice(0, 160); }
    }
    if (!obj || typeof obj !== 'object') return '';
    var pick = obj.toolSummary || obj.CommandLine || obj.commandLine || obj.Path || obj.path || obj.TargetFile || obj.AbsolutePath || obj.Query || obj.query || obj.Description || obj.command || '';
    if (pick) return String(pick).slice(0, 180);
    try { return JSON.stringify(obj).slice(0, 160); } catch (e) { return ''; }
  }

  function isValidTurnContainer(c) {
    return !!(c && typeof c === 'object' && (Array.isArray(c.agentSteps) || Array.isArray(c.steps)));
  }

  function findTurnContainerForResp(agentResp) {
    if (!agentResp) return null;
    // Walk UP from THIS specific [data-testid="agent-response"] to its own o3d/n3d/p3d ({ container })
    var f = getFiberFromEl(agentResp);
    var stepsUp = 0;
    while (f && stepsUp < 45) {
      stepsUp++;
      var p = f.memoizedProps;
      if (p && typeof p === 'object') {
        if (isValidTurnContainer(p.container)) {
          return { container: p.container, source: 'turn-up(' + stepsUp + ')' };
        }
        if (p.turn && Array.isArray(p.turn.steps)) {
          return { container: p.turn, source: 'turn-prop(' + stepsUp + ')' };
        }
      }
      f = f.return;
    }
    return null;
  }

  function getTurnKey(container, idx) {
    if (!container) return 'idx:' + idx;
    if (container.key !== undefined && container.key !== null && String(container.key) !== '') {
      return String(container.key);
    }
    if (container.stepRange && container.stepRange.startIndex !== undefined) {
      return 'sr:' + container.stepRange.startIndex;
    }
    var uStep = container.userStep;
    if (uStep && uStep.metadata && uStep.metadata.createdAt) {
      return 'u:' + String(uStep.metadata.createdAt);
    }
    return 'idx:' + idx;
  }

  function parseTurnEntries(container) {
    if (!container) return [];
    var stepsArr = Array.isArray(container.agentSteps) ? container.agentSteps : container.steps;
    if (!Array.isArray(stepsArr) || !stepsArr.length) return [];

    // If falling back to full steps[], slice strictly after the last userInput in this container
    var startIdx = 0;
    if (!Array.isArray(container.agentSteps)) {
      for (var i = stepsArr.length - 1; i >= 0; i--) {
        var st = stepsArr[i];
        var sc = (st && st.step && st.step.case) || '';
        if (sc === 'userInput') { startIdx = i + 1; break; }
      }
    }

    var entries = [];
    var toolIdToEntryIdx = Object.create(null);

    for (var j = startIdx; j < stepsArr.length; j++) {
      var s = stepsArr[j];
      if (!s) continue;
      var scase = (s.step && s.step.case) || '';
      var val = (s.step && s.step.value) || s.plannerResponse || s;
      if (scase === 'plannerResponse' || (val && (val.thinking || val.rawThinking || Array.isArray(val.toolCalls)))) {
        var th = String(val.thinking || val.rawThinking || '').trim();
        if (th) {
          entries.push({
            kind: 'think',
            badge: getLang() === 'zh-CN' ? '思考' : 'Think',
            title: val.thinkingDuration && val.thinkingDuration.seconds
              ? (getLang() === 'zh-CN' ? '思考 · ' + val.thinkingDuration.seconds + 's' : 'Thought · ' + val.thinkingDuration.seconds + 's')
              : (getLang() === 'zh-CN' ? '模型思考' : 'Model Thinking'),
            text: th
          });
        }
        if (Array.isArray(val.toolCalls)) {
          for (var k = 0; k < val.toolCalls.length; k++) {
            var tc = val.toolCalls[k];
            if (!tc) continue;
            var tName = tc.name || tc.toolName || 'tool';
            var cls = classifyToolKind(tName);
            var entryIdx = entries.length;
            entries.push({
              kind: cls.kind,
              badge: cls.label,
              title: tName,
              code: extractToolDetail(tName, tc.argumentsJson || tc.args || tc.arguments)
            });
            if (tc.id) {
              toolIdToEntryIdx[String(tc.id)] = entryIdx;
            }
          }
        }
      } else if (scase && scase !== 'userInput' && scase !== 'ephemeralMessage' && scase !== 'systemMessage' && scase !== 'checkpoint' && scase !== 'config') {
        var tcId = s.metadata && s.metadata.toolCall && s.metadata.toolCall.id ? String(s.metadata.toolCall.id) : '';
        var detail = extractToolDetail(scase, val);
        if (tcId && toolIdToEntryIdx[tcId] !== undefined) {
          var existing = entries[toolIdToEntryIdx[tcId]];
          if (existing && !existing.code && detail) {
            existing.code = detail;
          }
        } else if (detail) {
          var cls2 = classifyToolKind(scase);
          entries.push({ kind: cls2.kind, badge: cls2.label, title: scase, code: detail });
        }
      }
    }
    return entries;
  }

  function renderDshLiveCard() {
    var onHome = !!document.querySelector('.agy-home');
    if (cfg.liveThinkingBox === false || onHome) {
      clearAllDshCards();
      return;
    }

    var allResps = document.querySelectorAll('[data-testid="agent-response"]');
    if (!allResps.length) {
      clearAllDshCards();
      lastDshStats.found = false;
      lastDshStats.total = 0;
      lastDshStats.thinks = 0;
      lastDshStats.tools = 0;
      return;
    }

    var generating = !!document.querySelector('[data-testid="input-cancel-button"]');
    var anyMounted = false;
    var needTranslateScan = false;

    for (var rIdx = 0; rIdx < allResps.length; rIdx++) {
      var agentResp = allResps[rIdx];
      if (agentResp.closest('#ag-prism-m-sheet, [data-testid="user-message"], .agy-user-bubble')) continue;

      var existingCard = null;
      var ch = agentResp.children;
      for (var ci = 0; ci < ch.length; ci++) {
        if (ch[ci].classList && ch[ci].classList.contains('ag-pm-dsh-card')) {
          existingCard = ch[ci];
          break;
        }
      }

      var found = findTurnContainerForResp(agentResp);
      var container = found ? found.container : null;
      var entries = container ? parseTurnEntries(container) : [];

      if (!entries.length) {
        if (existingCard) existingCard.remove();
        agentResp.removeAttribute('data-ag-pm-has-dsh');
        continue;
      }

      var isLatest = !!(
        (container && container.isLatest)
        || agentResp.closest('[data-turn-content="latest"]')
        || rIdx === allResps.length - 1
      );
      var isTurnLive = isLatest && generating;
      var turnKey = getTurnKey(container, rIdx);

      var card = existingCard || createDshCardEl(isLatest);
      var st = card._agDshState || (card._agDshState = { turnKey: '', collapsed: !isTurnLive, userToggled: false, sig: '' });
      card.setAttribute('data-ag-dsh-latest', isLatest ? '1' : '0');

      if (st.turnKey !== turnKey) {
        st.turnKey = turnKey;
        st.sig = '';
        st.userToggled = false;
        st.collapsed = !isTurnLive;
      }

      if (isLatest) {
        if (generating && !wasGeneratingPrev) {
          st.userToggled = false;
          st.collapsed = false;
        } else if (!generating && wasGeneratingPrev && !st.userToggled) {
          st.collapsed = true;
        }
      }

      if (!mountDshCardInFlow(card, agentResp)) {
        if (card.parentNode) card.parentNode.removeChild(card);
        agentResp.removeAttribute('data-ag-pm-has-dsh');
        continue;
      }

      anyMounted = true;
      agentResp.setAttribute('data-ag-pm-has-dsh', '1');
      card.classList.add('visible');
      card.classList.toggle('collapsed', st.collapsed);

      var thinks = 0, tools = 0, totalChars = 0;
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].kind === 'think') thinks++; else tools++;
        totalChars += (entries[i].text ? entries[i].text.length : 0) + (entries[i].code ? entries[i].code.length : 0);
      }

      if (isLatest) {
        lastDshStats.found = true;
        lastDshStats.total = entries.length;
        lastDshStats.thinks = thinks;
        lastDshStats.tools = tools;
        lastDshStats.source = found ? found.source : '';
        lastDshStats.turnKey = turnKey;
      }

      var lastItem = entries[entries.length - 1];
      var lastTail = (lastItem.text || lastItem.code || '').slice(-32);
      var sig = turnKey + '|' + (isTurnLive ? '1' : '0') + '|' + (st.collapsed ? 'c' : 'o') + '|' + entries.length + '|' + totalChars + '|' + lastTail;

      var toggleBtn = card.querySelector('.ag-pm-dsh-toggle');
      if (toggleBtn) {
        toggleBtn.textContent = st.collapsed
          ? (getLang() === 'zh-CN' ? '展开' : 'Expand')
          : (getLang() === 'zh-CN' ? '收起' : 'Fold');
      }

      if (sig === st.sig) continue;
      st.sig = sig;

      var lblEl = card.querySelector('.ag-pm-dsh-label');
      if (lblEl) {
        lblEl.textContent = getLang() === 'zh-CN'
          ? (isTurnLive ? '实时思考与执行流' : '思考与执行流')
          : (isTurnLive ? 'Live Thinking & Tools' : 'Thinking & Tools');
      }
      var titleEl = card.querySelector('.ag-pm-dsh-meta');
      if (titleEl) {
        var stTxt = isTurnLive
          ? (getLang() === 'zh-CN' ? '实时执行中' : 'Live')
          : (getLang() === 'zh-CN' ? '已完成' : 'Done');
        titleEl.textContent = stTxt + ' · ' + thinks + ' 思考 / ' + tools + ' 动作';
      }

      var body = card.querySelector('.ag-pm-dsh-body');
      if (!body) continue;
      body.innerHTML = '';
      for (var j = 0; j < entries.length; j++) {
        var item = entries[j];
        var row = document.createElement('div');
        row.className = 'ag-pm-dsh-item';
        var head = document.createElement('div');
        head.className = 'ag-pm-dsh-item-head';
        var bdg = document.createElement('span');
        bdg.className = 'ag-pm-step-badge';
        bdg.dataset.kind = item.kind;
        bdg.textContent = item.badge;
        head.appendChild(bdg);
        var ttl = document.createElement('span');
        ttl.textContent = item.title;
        head.appendChild(ttl);
        row.appendChild(head);
        if (item.text) {
          var tx = document.createElement('div');
          tx.className = 'ag-pm-dsh-item-text';
          tx.textContent = item.text;
          tx.dataset.agPmTrRaw = item.text;
          tx.setAttribute('data-ag-pm-tr-ready', (!isTurnLive || j < entries.length - 1) ? '1' : '0');
          row.appendChild(tx);
        }
        if (item.code) {
          var cd = document.createElement('div');
          cd.className = 'ag-pm-dsh-item-code';
          cd.textContent = item.code;
          row.appendChild(cd);
        }
        body.appendChild(row);
      }
      if (isTurnLive) {
        body.scrollTop = body.scrollHeight;
      }
      if (cfg.trMode !== 'off') {
        needTranslateScan = true;
      }
    }

    wasGeneratingPrev = generating;
    if (anyMounted) {
      document.documentElement.setAttribute('data-ag-pm-dsh-active', '1');
    } else {
      document.documentElement.removeAttribute('data-ag-pm-dsh-active');
    }
    if (needTranslateScan) {
      scanThoughtBlocks();
    }
  }

  function getVerboseDiagText() {
    var store = findNativePrefStore();
    var st = getPrefStoreState(store);
    var curVal = 'N/A';
    if (st && typeof st.getPrefValue === 'function') {
      try {
        var v = st.getPrefValue('verboseConversationSteps');
        curVal = String(v);
      } catch (e) { curVal = 'err'; }
    }
    var base = 'Store: ' + (store ? '已命中' : '未命中')
      + '(' + curVal + ') | Fiber流: '
      + (lastDshStats.found ? (lastDshStats.thinks + '思/' + lastDshStats.tools + '动') : '待对话');
    if (lastPrefError) base += ' | ' + lastPrefError.slice(0, 32);
    return base;
  }

  function padWorkingTextSafely() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var txt = (node.nodeValue || '').trim();
      if (!txt || txt.length > 12) continue;
      if (!/^(工作中|Working)[.…]*$/i.test(txt)) continue;
      var el = node.parentElement;
      if (!el || el.closest('#ag-prism-m-sheet, .ag-pm-working-pad')) continue;
      var outer = el.closest('[data-step-index]') || el.parentElement || el;
      if (outer && outer !== document.body) {
        outer.classList.add('ag-pm-working-pad');
      }
    }
  }

  var EFFORT_GLYPHS = {
    low: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4.5 13.5h6.5L10 22l9.5-11.5H13V2z"/></svg>',
    medium: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z"/></svg>',
    high: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>'
  };

  function updateSliderVisual(rootEl, level, customPct) {
    if (!rootEl) return;
    var normLevel = (level === 'low' || level === 'high') ? level : 'medium';
    if (rootEl.getAttribute('data-effort') !== normLevel) {
      rootEl.setAttribute('data-effort', normLevel);
    }
    var pct = typeof customPct === 'number' ? Math.max(0, Math.min(100, customPct)) : (EFFORT_PCT[level] !== undefined ? EFFORT_PCT[level] : 50);
    var ratio = (pct / 100).toFixed(4);
    var track = rootEl.querySelector('.ag-pm-star-track');
    if (track) track.style.setProperty('--ag-eff-ratio', ratio);
    var thumb = rootEl.querySelector('.ag-pm-star-thumb');
    if (thumb) thumb.innerHTML = EFFORT_GLYPHS[level] || EFFORT_GLYPHS.medium;
    var badge = rootEl.querySelector('.ag-pm-effort-badge');
    var map = { low: t('effLow'), medium: t('effMed'), high: t('effHigh') };
    if (badge) badge.textContent = map[level] || t('effMed');
    var ticks = rootEl.querySelectorAll('.ag-pm-slider-tick');
    for (var i = 0; i < ticks.length; i++) {
      ticks[i].classList.toggle('active', ticks[i].dataset.effort === level);
    }
    var lvlEl = rootEl.querySelector('.ag-pm-drawer-level');
    if (lvlEl) {
      var fullMap = getLang() === 'zh-CN'
        ? { low: '轻量 · 低深度', medium: '均衡 · 中深度', high: '深度 · 高思考' }
        : { low: 'Fast · Low', medium: 'Balanced · Medium', high: 'Persistent · High' };
      lvlEl.textContent = fullMap[level] || fullMap.medium;
    }
    var mdlEl = rootEl.querySelector('.ag-pm-drawer-model');
    if (mdlEl) {
      var trig = document.querySelector('[data-testid="model-selector-trigger"]');
      var mName = trig ? extractBaseModelName(trig.textContent) : '';
      mdlEl.textContent = (mName ? mName.replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : 'Model') + ' ›';
    }
  }

  function buildInteractiveEffortSlider(container, isDrawerCard) {
    container.innerHTML = '';
    if (isDrawerCard) {
      var top = document.createElement('div');
      top.className = 'ag-pm-drawer-card-top';
      top.innerHTML = '<span class="ag-pm-drawer-bolt">' + EFFORT_GLYPHS.low + '</span>'
        + '<div class="ag-pm-drawer-titles">'
        + '<div class="ag-pm-drawer-level"></div>'
        + '<div class="ag-pm-drawer-model"></div>'
        + '</div>';
      container.appendChild(top);
    }

    var track = document.createElement('div');
    track.className = 'ag-pm-star-track';
    track.innerHTML = '<div class="ag-pm-star-fill"></div><div class="ag-pm-star-thumb">' + EFFORT_GLYPHS.medium + '</div>';
    container.appendChild(track);

    if (!isDrawerCard) {
      var badge = document.createElement('span');
      badge.className = 'ag-pm-effort-badge';
      badge.textContent = t('effMed');
      container.appendChild(badge);
    } else {
      var ticks = document.createElement('div');
      ticks.className = 'ag-pm-drawer-ticks';
      [
        { id: 'low', label: t('effLow') },
        { id: 'medium', label: t('effMed') },
        { id: 'high', label: t('effHigh') }
      ].forEach(function (lv) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ag-pm-slider-tick';
        btn.dataset.effort = lv.id;
        btn.textContent = lv.label;
        btn.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); });
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          updateSliderVisual(container, lv.id);
          proxySwitchEffort(lv.id);
        });
        ticks.appendChild(btn);
      });
      container.appendChild(ticks);
    }

    var dragging = false;
    var lastPct = 50;
    function pctFromClientX(clientX) {
      var r = track.getBoundingClientRect();
      if (!r.width) return 50;
      return Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    }
    function levelFromPct(p) {
      if (p < 28) return 'low';
      if (p > 72) return 'high';
      return 'medium';
    }
    track.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      dragging = true;
      track.classList.add('dragging');
      try { track.setPointerCapture(ev.pointerId); } catch (e) {}
      lastPct = pctFromClientX(ev.clientX);
      updateSliderVisual(container, levelFromPct(lastPct), lastPct);
    });
    track.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      ev.stopPropagation();
      lastPct = pctFromClientX(ev.clientX);
      updateSliderVisual(container, levelFromPct(lastPct), lastPct);
    });
    function finishDrag(ev) {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('dragging');
      try { track.releasePointerCapture(ev.pointerId); } catch (e) {}
      var snapped = levelFromPct(lastPct);
      updateSliderVisual(container, snapped);
      proxySwitchEffort(snapped);
    }
    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);
  }

  function syncQuickEffortBar() {
    applyExtrasVisibility();
    var cur = detectCurrentEffort() || 'medium';
    var bar = document.getElementById('ag-prism-m-effort-bar');
    if (bar) updateSliderVisual(bar, cur);

    // Also mount/sync the same glowing slider at the top of the real mobile Model Drawer!
    if (!stealthEffortRunning) {
      var panel = document.querySelector('[data-testid="model-selector-panel"]');
      if (panel) {
        var drawerSlider = panel.querySelector('.ag-pm-drawer-effort');
        if (!drawerSlider) {
          drawerSlider = document.createElement('div');
          drawerSlider.className = 'ag-pm-drawer-effort';
          buildInteractiveEffortSlider(drawerSlider, true);
          panel.insertBefore(drawerSlider, panel.firstChild);
        }
        updateSliderVisual(drawerSlider, cur);
      }
    }
  }

  function extractBaseModelName(triggerText) {
    return String(triggerText || '')
      .replace(/\((Low|Medium|Med|High|XHigh|低|中|高|超高)\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function proxySwitchEffort(targetLevel) {
    suppressSoftKeyboard(650);
    var trig = document.querySelector('[data-testid="model-selector-trigger"]');
    if (!trig) {
      showToast(t('effNoMatch'));
      return;
    }
    var rx = targetLevel === 'low'
      ? /\bLow\b|低/i
      : (targetLevel === 'high' ? /\bHigh\b|高/i : /\bMedium\b|\bMed\b|中/i);
    var labelMap = { low: t('effLow'), medium: t('effMed'), high: t('effHigh') };
    var currentBase = extractBaseModelName(trig.textContent);
    var alreadyOpenPanel = document.querySelector('[data-testid="model-selector-panel"]');
    var wasDrawerOpen = !!alreadyOpenPanel;

    function cleanupStealth(shouldClose) {
      if (shouldClose) {
        try {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
        } catch (e) {}
        var bd = document.querySelector('[data-testid="bottom-sheet-backdrop"]');
        if (bd) bd.click();
      }
      setTimeout(function () {
        var st = document.getElementById('ag-pm-eff-stealth');
        if (st) st.remove();
        stealthEffortRunning = false;
        try {
          if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
          }
        } catch (e) {}
        syncQuickEffortBar();
      }, 40);
    }

    function clickMatchingOption(triesLeft) {
      var opts = document.querySelectorAll('[data-testid="model-selector-effort-option"], [data-testid="orchestrator-picker-effort"], [data-testid="model-selector-picker-effort-pill"]');
      var matched = null;
      for (var i = 0; i < opts.length; i++) {
        var txt = (opts[i].textContent || opts[i].getAttribute('aria-label') || '').trim();
        if (rx.test(txt) && !(targetLevel === 'high' && /XHigh|超高/i.test(txt))) {
          matched = opts[i];
          break;
        }
      }
      if (matched) {
        matched.click();
        cleanupStealth(!wasDrawerOpen);
        showToast(t('effSwitched') + labelMap[targetLevel]);
        return;
      }
      if (triesLeft > 0) {
        setTimeout(function () { clickMatchingOption(triesLeft - 1); }, 35);
      } else {
        cleanupStealth(!wasDrawerOpen);
        showToast(t('effNoMatch'));
      }
    }

    function openActiveModelSubmenu(triesLeft) {
      var panel = document.querySelector('[data-testid="model-selector-panel"]');
      if (!panel) {
        if (triesLeft > 0) setTimeout(function () { openActiveModelSubmenu(triesLeft - 1); }, 35);
        else { cleanupStealth(true); showToast(t('effNoMatch')); }
        return;
      }
      // First check if options are already rendered flat
      if (document.querySelector('[data-testid="model-selector-effort-option"], [data-testid="model-selector-picker-effort-pill"]')) {
        clickMatchingOption(4);
        return;
      }
      // Otherwise find the active model's effort-group-row inside Base UI panel and open its submenu
      var rows = panel.querySelectorAll('[data-testid="model-selector-effort-group-row"], [data-testid="model-selector-effort-group"]');
      var targetRow = null;
      for (var i = 0; i < rows.length; i++) {
        var rt = (rows[i].textContent || '').toLowerCase();
        if (currentBase && rt.indexOf(currentBase) !== -1) { targetRow = rows[i]; break; }
      }
      if (!targetRow && rows.length) targetRow = rows[0];
      if (targetRow) {
        try {
          targetRow.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, composed: true }));
          targetRow.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, composed: true }));
          targetRow.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, pointerType: 'touch' }));
          targetRow.click();
        } catch (e) {
          targetRow.click();
        }
        setTimeout(function () { clickMatchingOption(10); }, 45);
      } else {
        cleanupStealth(!wasDrawerOpen);
        showToast(t('effNoMatch'));
      }
    }

    if (!wasDrawerOpen) {
      stealthEffortRunning = true;
      var hideStyle = document.getElementById('ag-pm-eff-stealth');
      if (!hideStyle) {
        hideStyle = document.createElement('style');
        hideStyle.id = 'ag-pm-eff-stealth';
        hideStyle.textContent = '[data-testid="model-selector-panel"],[data-testid="model-selector-effort-group"],[data-testid="model-selector-effort-option"],[role="menu"],[data-base-ui-portal],[data-floating-ui-portal],[data-testid="bottom-sheet"],[data-testid="bottom-sheet-backdrop"],.agy-overlay{opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:none!important;}';
        document.head.appendChild(hideStyle);
      }
      trig.click();
      setTimeout(function () { openActiveModelSubmenu(10); }, 35);
    } else {
      openActiveModelSubmenu(6);
    }
  }

  var uiEnhanceRaf = 0;
  function scheduleMobileEnhancements() {
    if (uiEnhanceRaf) return;
    uiEnhanceRaf = requestAnimationFrame(function () {
      uiEnhanceRaf = 0;
      enhanceLongCodeBlocks();
      enhanceThinkingBars();
      syncLiveThinkingBox();
      renderDshLiveCard();
      tagScrollButtons();
      padWorkingTextSafely();
      syncOverlayAvoidance();
      syncComposerAnchorPosition();
      syncQuotaVial();
      syncGeneratingState();
      syncQuickEffortBar();
    });
  }

  function installObservers() {
    scheduleMobileEnhancements();
    var mo = new MutationObserver(function (mutations) {
      scheduleMobileEnhancements();
      if (cfg.streamFade) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (n.nodeType === 1 && (n.tagName === 'P' || n.tagName === 'LI' || n.tagName === 'PRE')) {
              if (n.closest && n.closest('[data-testid="planner-response-text"],[data-testid="agent-response"]')) {
                n.classList.add('ag-prism-m-ink-in');
              }
            }
          }
        }
      }
      if (cfg.desktopEngine !== false) {
      activeTimers.push(setTimeout(function () { bootDesktopEngine(false); }, 180));
    }
    if (cfg.trMode !== 'off') {
        clearTimeout(scanTimer);
        scanTimer = setTimeout(scanThoughtBlocks, 650);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    activeMo = mo;

    // Watch system dark/light changes
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () { if (cfg.followSystem) applyThemeAndStyles(); };
      if (mq.addEventListener) {
        mq.addEventListener('change', onChange);
        activeCleanups.push(function () { mq.removeEventListener('change', onChange); });
      } else if (mq.addListener) {
        mq.addListener(onChange);
        activeCleanups.push(function () { mq.removeListener(onChange); });
      }
    }

    // Auto-hide floating widgets when soft keyboard opens
    var baseH = window.innerHeight || screen.height;
    function updateKbState() {
      var vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      if (vh > baseH) baseH = vh;
      var kbOpen = vh < baseH * 0.78;
      ['ag-prism-m-fab', 'ag-prism-m-cat', 'ag-prism-m-slashbar'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('ag-kb-hidden', kbOpen);
      });
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateKbState, { passive: true });
      activeCleanups.push(function () { window.visualViewport.removeEventListener('resize', updateKbState); });
    }
    window.addEventListener('resize', updateKbState, { passive: true });
    activeCleanups.push(function () { window.removeEventListener('resize', updateKbState); });
  }

  /* --- Quick Slash Bar Actions --- */
  function insertSlashCommand(cmd) {
    haptic(10);
    var editor = document.querySelector('[data-lexical-editor="true"], textarea, [contenteditable="true"]');
    if (!editor) {
      showToast(cmd);
      return;
    }
    editor.focus();
    if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
      var val = editor.value || '';
      editor.value = cmd + ' ' + val;
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      try {
        document.execCommand('insertText', false, cmd + ' ');
      } catch (e) {
        editor.textContent = cmd + ' ' + (editor.textContent || '');
        editor.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }

  function scrollChat(toBottom) {
    haptic(8);
    var candidates = Array.prototype.slice.call(document.querySelectorAll('main, [data-main-content-body], [class*="overflow-y-auto"]'));
    var best = null;
    var bestScroll = 0;
    candidates.forEach(function (el) {
      if (el.closest('#ag-prism-m-sheet')) return;
      var diff = el.scrollHeight - el.clientHeight;
      if (diff > bestScroll) { bestScroll = diff; best = el; }
    });
    if (best) {
      best.scrollTo({ top: toBottom ? best.scrollHeight : 0, behavior: 'smooth' });
    }
  }

  /* --- Build Floating UI & Bottom Sheet --- */
  function createSvgPrismLogo() {
    return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="agpGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#60A5FA"/><stop offset="50%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#34D399"/>' +
      '</linearGradient></defs>' +
      '<polygon points="12,2 21,18 3,18" stroke="url(#agpGrad)" stroke-width="2" fill="rgba(96,165,250,0.14)" stroke-linejoin="round"/>' +
      '<line x1="12" y1="2" x2="12" y2="18" stroke="url(#agpGrad)" stroke-width="1.4" opacity="0.8"/>' +
      '<line x1="7.5" y1="10" x2="16.5" y2="10" stroke="url(#agpGrad)" stroke-width="1.2" opacity="0.65"/>' +
      '</svg>';
  }

  function createPixelCatSvg() {
    return '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="3" y="3" width="2" height="2" fill="#A78BFA"/>' +
      '<rect x="11" y="3" width="2" height="2" fill="#A78BFA"/>' +
      '<rect x="3" y="5" width="10" height="7" fill="#1E1B2E"/>' +
      '<rect x="4" y="4" width="8" height="1" fill="#1E1B2E"/>' +
      '<rect x="5" y="7" width="2" height="2" fill="#60A5FA"/>' +
      '<rect x="9" y="7" width="2" height="2" fill="#60A5FA"/>' +
      '<rect x="7" y="9" width="2" height="1" fill="#F472B6"/>' +
      '<rect x="4" y="12" width="8" height="2" fill="#2E294E"/>' +
      '<rect x="12" y="10" width="2" height="2" fill="#A78BFA"/>' +
      '<rect x="13" y="8" width="1" height="2" fill="#C4B5FD"/>' +
      '</svg>';
  }

  function mountDom() {
    // 1. Wallpaper Layer & Desktop Conv-Aura Glow
    var wp = document.createElement('div');
    wp.id = 'ag-prism-m-wallpaper';
    wp.innerHTML = '<div id="ag-prism-m-wallpaper-img"></div><div id="ag-prism-m-wallpaper-scrim"></div>';
    document.body.prepend(wp);

    var aura = document.createElement('div');
    aura.id = 'ag-prism-m-aura';
    document.body.insertBefore(aura, wp.nextSibling);

    // 2. Toast
    var toast = document.createElement('div');
    toast.id = 'ag-prism-m-toast';
    document.body.appendChild(toast);

    // 3. Chibi Catgirl Desktop Pet (draggable, edge-snap, idle float & tap bubble)
    var cat = document.createElement('div');
    cat.id = 'ag-prism-m-cat';
    var catImgUrl = 'data:image/png;base64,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';
    cat.innerHTML = '<div class="ag-cat-bubble"></div>'
      + '<img class="ag-cat-img" src="' + catImgUrl + '" draggable="false" alt="猫猫桌宠">'
      + '<div class="ag-cat-paw" aria-hidden="true">'
      + '<svg viewBox="0 0 64 64" width="22" height="22">'
      + '<defs><linearGradient id="agPawGrad" x1="0%" y1="0%" x2="100%" y2="100%">'
      + '<stop offset="0%" stop-color="#7c83fd"/><stop offset="55%" stop-color="#b388ff"/><stop offset="100%" stop-color="#a855f7"/>'
      + '</linearGradient></defs>'
      + '<ellipse cx="14" cy="24" rx="5.5" ry="7.2" transform="rotate(-24 14 24)" fill="url(#agPawGrad)"/>'
      + '<ellipse cx="25.5" cy="14.5" rx="5.5" ry="7.4" transform="rotate(-8 25.5 14.5)" fill="url(#agPawGrad)"/>'
      + '<ellipse cx="38.5" cy="14.5" rx="5.5" ry="7.4" transform="rotate(8 38.5 14.5)" fill="url(#agPawGrad)"/>'
      + '<ellipse cx="50" cy="24" rx="5.5" ry="7.2" transform="rotate(24 50 24)" fill="url(#agPawGrad)"/>'
      + '<path d="M32 25c-9.5 0-17 7.6-17 15.2 0 5.6 4.2 9.3 9.4 9.3 3.2 0 5.4-1.3 7.6-1.3s4.4 1.3 7.6 1.3c5.2 0 9.4-3.7 9.4-9.3C49 32.6 41.5 25 32 25z" fill="url(#agPawGrad)"/>'
      + '</svg></div>';
    var catBubble = cat.querySelector('.ag-cat-bubble');
    var catBubbleTimer = null;
    var catLines = ['老大老大～', '喵呜！', '在忙嘛～', '摸摸头～', '❤️', '✨'];

    function applyCatSavedPos() {
      try {
        var raw = localStorage.getItem('ag_prism_pet_pos');
        if (!raw) return false;
        var pos = JSON.parse(raw);
        if (!pos || typeof pos.top !== 'number') return false;
        var maxTop = Math.max(40, window.innerHeight - 96);
        var clampedTop = Math.min(maxTop, Math.max(40, pos.top));
        cat.style.bottom = 'auto';
        cat.style.top = clampedTop + 'px';
        if (pos.side === 'left') {
          cat.style.left = '8px';
          cat.style.right = 'auto';
        } else {
          cat.style.right = '8px';
          cat.style.left = 'auto';
        }
        return true;
      } catch (e) {
        return false;
      }
    }
    applyCatSavedPos();

    function showCatBubble(text) {
      if (!catBubble) return;
      catBubble.textContent = text;
      catBubble.classList.add('show');
      if (catBubbleTimer) clearTimeout(catBubbleTimer);
      catBubbleTimer = setTimeout(function () {
        catBubble.classList.remove('show');
      }, 1500);
    }

    var petDrag = { active: false, moved: false, longPressed: false, holdTimer: null, startX: 0, startY: 0, origLeft: 0, origTop: 0 };
    var petIdleTimer = null;
    function resetPetIdleTimer() {
      if (petIdleTimer) clearTimeout(petIdleTimer);
      petIdleTimer = setTimeout(function () {
        if (!petDrag.active) cat.classList.add('idle-orb');
      }, 4500);
    }
    resetPetIdleTimer();

    cat.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); });
    cat.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      var t0 = e.touches[0];
      var r = cat.getBoundingClientRect();
      petDrag.active = true;
      petDrag.moved = false;
      petDrag.longPressed = false;
      petDrag.startX = t0.clientX;
      petDrag.startY = t0.clientY;
      petDrag.origLeft = r.left;
      petDrag.origTop = r.top;
      if (petIdleTimer) clearTimeout(petIdleTimer);
      if (petDrag.holdTimer) clearTimeout(petDrag.holdTimer);
      petDrag.holdTimer = setTimeout(function () {
        if (petDrag.active && !petDrag.moved) {
          petDrag.longPressed = true;
          haptic(20);
          cat.classList.remove('idle-orb');
          openSheet();
          resetPetIdleTimer();
        }
      }, 550);
    }, { passive: true });
    cat.addEventListener('touchmove', function (e) {
      if (!petDrag.active || !e.touches || !e.touches.length) return;
      var t0 = e.touches[0];
      var dx = t0.clientX - petDrag.startX;
      var dy = t0.clientY - petDrag.startY;
      if (!petDrag.moved && Math.hypot(dx, dy) > 8) {
        petDrag.moved = true;
        if (petDrag.holdTimer) { clearTimeout(petDrag.holdTimer); petDrag.holdTimer = null; }
        cat.classList.add('dragging');
      }
      if (petDrag.moved) {
        if (e.cancelable) e.preventDefault();
        var wNow = cat.classList.contains('idle-orb') ? 35 : 54;
        var hNow = cat.classList.contains('idle-orb') ? 35 : 62;
        var nx = Math.max(0, Math.min(window.innerWidth - wNow, petDrag.origLeft + dx));
        var ny = Math.max(24, Math.min(window.innerHeight - hNow - 6, petDrag.origTop + dy));
        cat.style.left = nx + 'px';
        cat.style.top = ny + 'px';
        cat.style.right = 'auto';
        cat.style.bottom = 'auto';
      }
    }, { passive: false });
    function finishPetTouch() {
      if (!petDrag.active) return;
      petDrag.active = false;
      if (petDrag.holdTimer) { clearTimeout(petDrag.holdTimer); petDrag.holdTimer = null; }
      cat.classList.remove('dragging');
      if (petDrag.longPressed) {
        resetPetIdleTimer();
        return;
      }
      if (petDrag.moved) {
        var r = cat.getBoundingClientRect();
        var side = (r.left + r.width / 2) < window.innerWidth / 2 ? 'left' : 'right';
        var finalTop = Math.max(40, Math.min(window.innerHeight - 96, Math.round(r.top)));
        cat.style.top = finalTop + 'px';
        cat.style.bottom = 'auto';
        if (side === 'left') {
          cat.style.left = '8px';
          cat.style.right = 'auto';
        } else {
          cat.style.right = '8px';
          cat.style.left = 'auto';
        }
        try {
          localStorage.setItem('ag_prism_pet_pos', JSON.stringify({ side: side, top: finalTop }));
        } catch (e) {}
      } else if (cat.classList.contains('idle-orb')) {
        // Expand from orb to full catgirl mode
        haptic(12);
        cat.classList.remove('idle-orb');
        cat.classList.remove('hop');
        void cat.offsetWidth;
        cat.classList.add('hop');
        setTimeout(function () { cat.classList.remove('hop'); }, 480);
      } else {
        haptic(14);
        cat.classList.remove('hop');
        void cat.offsetWidth;
        cat.classList.add('hop');
        setTimeout(function () { cat.classList.remove('hop'); }, 480);
        var line = catLines[Math.floor(Math.random() * catLines.length)];
        showCatBubble(line);
      }
      resetPetIdleTimer();
    }
    cat.addEventListener('touchend', finishPetTouch, { passive: true });
    cat.addEventListener('touchcancel', finishPetTouch, { passive: true });
    // Ensure latest local hot-reload CSS is injected at the end of <head> and supersedes builtin CSS
    try {
      var hInfoCss = window.__AG_PRISM_HOT__ && window.__AG_PRISM_HOT__.getInfo ? window.__AG_PRISM_HOT__.getInfo() : null;
      if (hInfoCss && hInfoCss.mode === 'local') {
        fetch('http://127.0.0.1:18420/obsidian-prism-mobile.css?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
          })
          .then(function (cssText) {
            if (!cssText) throw new Error('EMPTY CSS');
            var oldBuiltin = document.getElementById('ag-prism-m-builtin-css');
            if (oldBuiltin) oldBuiltin.remove();
            var hotStyle = document.getElementById('ag-prism-m-hot-css');
            if (!hotStyle) {
              hotStyle = document.createElement('style');
              hotStyle.id = 'ag-prism-m-hot-css';
            }
            hotStyle.textContent = cssText;
            document.head.appendChild(hotStyle);
          })
          .catch(function () {});
      }
    } catch (e) {}
    setTimeout(markHomeGlassElements, 300);
    setTimeout(markHomeGlassElements, 800);
    if (window.__AG_PM_GLASS_HEARTBEAT__) clearInterval(window.__AG_PM_GLASS_HEARTBEAT__);
    window.__AG_PM_GLASS_HEARTBEAT__ = setInterval(markHomeGlassElements, 800);
    document.body.appendChild(cat);

    // 4. Quick Slash Bar
    var sb = document.createElement('div');
    sb.id = 'ag-prism-m-slashbar';
    var cmds = [
      { label: '/compact', fn: function () { insertSlashCommand('/compact'); } },
      { label: '/plan', fn: function () { insertSlashCommand('/plan'); } },
      { label: '/btw', fn: function () { insertSlashCommand('/btw'); } },
      { label: '↑', fn: function () { scrollChat(false); } },
      { label: '↓', fn: function () { scrollChat(true); } }
    ];
    cmds.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'ag-pm-slash-btn';
      b.textContent = c.label;
      b.addEventListener('click', c.fn);
      sb.appendChild(b);
    });
    document.body.appendChild(sb);

    // 4B. Optional Draggable Glowing Effort Slider above Composer
    var eb = document.createElement('div');
    eb.id = 'ag-prism-m-effort-bar';
    buildInteractiveEffortSlider(eb, false);
    document.body.appendChild(eb);

    // 4C. Per-turn DSH cards are created on demand inside each [data-testid="agent-response"] by renderDshLiveCard()

    // 5. Draggable Edge-Snap Floating Pill (with SVG Long-Press Charge Ring)
    var fab = document.createElement('button');
    fab.id = 'ag-prism-m-fab';
    fab.setAttribute('aria-label', 'Obsidian Prism Dock');
    fab.innerHTML = createSvgPrismLogo()
      + '<svg class="ag-fab-ring" viewBox="0 0 52 52" aria-hidden="true">'
      + '<circle class="ag-fab-ring-track" cx="26" cy="26" r="23"></circle>'
      + '<circle class="ag-fab-ring-prog" cx="26" cy="26" r="23"></circle>'
      + '</svg>';
    fab.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      e.stopPropagation();
    });
    document.body.appendChild(fab);
    initFabDrag(fab);

    // 6. Bottom Sheet Backdrop & Sheet
    var backdrop = document.createElement('div');
    backdrop.id = 'ag-prism-m-backdrop';
    backdrop.addEventListener('click', closeSheet);
    document.body.appendChild(backdrop);

    var sheet = document.createElement('div');
    sheet.id = 'ag-prism-m-sheet';
    document.body.appendChild(sheet);

    // Hidden File Input for Gallery Wallpaper
    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.id = 'ag-prism-m-wp-file';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        customWpDataUrl = reader.result;
        cfg.wpMode = 'custom';
        saveConfig();
        idbSet('customWallpaper', customWpDataUrl, function () {
          applyWallpaper();
          renderSheet();
          showToast(t('toastWpSet'));
        });
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    });
    document.body.appendChild(fileInput);
  }

  function initFabDrag(fab) {
    var pos = { side: 'right', yRatio: 0.42 };
    try {
      var saved = JSON.parse(localStorage.getItem(FAB_POS_KEY) || 'null');
      if (saved && typeof saved.yRatio === 'number') pos = saved;
    } catch (e) {}

    function placeFab() {
      var w = window.innerWidth || 390;
      var h = window.innerHeight || 800;
      var y = Math.max(56, Math.min(h - 110, Math.round(pos.yRatio * h)));
      fab.style.top = y + 'px';
      fab.style.left = (pos.side === 'left' ? 10 : (w - 54)) + 'px';
    }
    placeFab();
    window.addEventListener('resize', placeFab, { passive: true });

    function scheduleIdle() {
      fab.classList.remove('ag-idle');
      clearTimeout(fabIdleTimer);
      fabIdleTimer = setTimeout(function () { fab.classList.add('ag-idle'); }, 3500);
    }
    scheduleIdle();

    var dragging = false;
    var moved = false;
    var longPressed = false;
    var holdTimer = null;
    var LONG_PRESS_MS = 380;
    var DRAG_THRESHOLD = 12;
    var startX = 0, startY = 0, origLeft = 0, origTop = 0;

    fab.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    fab.addEventListener('pointerdown', function (e) {
      dragging = true;
      moved = false;
      longPressed = false;
      startX = e.clientX;
      startY = e.clientY;
      var rect = fab.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      try { fab.setPointerCapture(e.pointerId); } catch (err) {}
      fab.classList.remove('ag-idle');
      fab.classList.add('ag-holding');
      clearTimeout(fabIdleTimer);
      clearTimeout(holdTimer);
      holdTimer = setTimeout(function () {
        holdTimer = null;
        if (!dragging || moved) return;
        longPressed = true;
        dragging = false;
        fab.classList.remove('ag-holding');
        fab.classList.remove('ag-dragging');
        try { fab.releasePointerCapture(e.pointerId); } catch (err) {}
        haptic(18);
        openSheet();
        scheduleIdle();
      }, LONG_PRESS_MS);
    });

    fab.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!moved && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
        moved = true;
        clearTimeout(holdTimer);
        holdTimer = null;
        fab.classList.remove('ag-holding');
        fab.classList.add('ag-dragging');
      }
      if (!moved) return;
      var w = window.innerWidth || 390;
      var h = window.innerHeight || 800;
      var nx = Math.max(6, Math.min(w - 50, origLeft + dx));
      var ny = Math.max(40, Math.min(h - 70, origTop + dy));
      fab.style.left = nx + 'px';
      fab.style.top = ny + 'px';
    });

    function endDrag(e) {
      clearTimeout(holdTimer);
      holdTimer = null;
      fab.classList.remove('ag-holding');
      fab.classList.remove('ag-dragging');
      if (!dragging) return;
      dragging = false;
      try { fab.releasePointerCapture(e.pointerId); } catch (err) {}
      if (longPressed) {
        scheduleIdle();
        return;
      }
      if (moved) {
        var rect = fab.getBoundingClientRect();
        var w = window.innerWidth || 390;
        var h = window.innerHeight || 800;
        pos.side = (rect.left + 22) < w / 2 ? 'left' : 'right';
        pos.yRatio = Math.max(0.08, Math.min(0.86, rect.top / h));
        try { localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos)); } catch (err) {}
        placeFab();
      }
      scheduleIdle();
    }
    fab.addEventListener('pointerup', endDrag);
    fab.addEventListener('pointercancel', endDrag);
  }

  function openSheet() {
    try {
      var sel = window.getSelection && window.getSelection();
      if (sel && typeof sel.removeAllRanges === 'function') sel.removeAllRanges();
    } catch (e) {}
    try {
      renderSheet();
    } catch (err) {
      var sh = document.getElementById('ag-prism-m-sheet');
      if (sh) {
        sh.innerHTML = '<div style="padding:20px;color:#FCA5A5;font-size:13px;">面板渲染异常: ' + String(err && err.message || err) + '<br><br><button id="ag-pm-emergency-reload" style="padding:8px 14px;border-radius:10px;background:#3B82F6;color:#fff;border:0;">⚡ 立即本地热重载修复</button></div>';
        var eb = document.getElementById('ag-pm-emergency-reload');
        if (eb && window.__AG_PRISM_HOT__) {
          eb.onclick = function () { window.__AG_PRISM_HOT__.reloadFromLocal(); };
        }
      }
    }
    var bd = document.getElementById('ag-prism-m-backdrop');
    var shEl = document.getElementById('ag-prism-m-sheet');
    if (bd) bd.classList.add('open');
    if (shEl) shEl.classList.add('open');
    syncOverlayAvoidance();
  }

  function closeSheet() {
    var bd = document.getElementById('ag-prism-m-backdrop');
    var shEl = document.getElementById('ag-prism-m-sheet');
    if (bd) bd.classList.remove('open');
    if (shEl) {
      shEl.style.transition = '';
      shEl.style.transform = '';
      shEl.classList.remove('open');
    }
    syncOverlayAvoidance();
  }

  function bindSwipeClose(handleEl, sheetEl) {
    if (!sheetEl || sheetEl.dataset.agPmSwipeBound === '1') return;
    sheetEl.dataset.agPmSwipeBound = '1';
    var startY = 0, active = false, dy = 0, dragging = false;
    function startDrag(clientY, target) {
      if (target && target.closest && target.closest('input[type="range"], .ag-pm-range')) return false;
      var bodyEl = sheetEl.querySelector('.ag-pm-body');
      if (bodyEl && bodyEl.scrollTop > 1) return false;
      active = true;
      dragging = false;
      startY = clientY;
      dy = 0;
      return true;
    }
    function moveDrag(clientY, ev) {
      if (!active) return;
      var rawDy = clientY - startY;
      if (rawDy <= 0) {
        if (!dragging) return;
        dy = 0;
      } else {
        var bodyEl = sheetEl.querySelector('.ag-pm-body');
        if (bodyEl && bodyEl.scrollTop > 1) {
          active = false;
          dragging = false;
          sheetEl.style.transition = '';
          sheetEl.style.transform = '';
          return;
        }
        dragging = true;
        dy = rawDy;
        if (ev && ev.cancelable) ev.preventDefault();
      }
      sheetEl.style.transition = 'none';
      sheetEl.style.transform = 'translateY(' + dy + 'px)';
    }
    function endDrag() {
      if (!active) return;
      active = false;
      if (!dragging) {
        dy = 0;
        return;
      }
      dragging = false;
      if (dy > 70) {
        sheetEl.style.transition = 'transform 0.18s ease-out';
        sheetEl.style.transform = 'translateY(100%)';
        setTimeout(function () { closeSheet(); }, 160);
      } else {
        sheetEl.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
        sheetEl.style.transform = '';
      }
      dy = 0;
    }
    sheetEl.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      startDrag(e.touches[0].clientY, e.target);
    }, { passive: true });
    sheetEl.addEventListener('touchmove', function (e) {
      if (!active || !e.touches || !e.touches.length) return;
      moveDrag(e.touches[0].clientY, e);
    }, { passive: false });
    sheetEl.addEventListener('touchend', endDrag, { passive: true });
    sheetEl.addEventListener('touchcancel', endDrag, { passive: true });
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeToggleRow(title, sub, val, onToggle) {
    var row = el('div', 'ag-pm-row');
    var left = el('div', 'ag-pm-row-label');
    left.appendChild(el('div', 'ag-pm-row-title', title));
    if (sub) left.appendChild(el('div', 'ag-pm-row-sub', sub));
    var sw = el('button', 'ag-pm-switch' + (val ? ' on' : ''));
    sw.addEventListener('click', function () {
      haptic(10);
      onToggle(!val);
    });
    row.appendChild(left);
    row.appendChild(sw);
    return row;
  }

  function makeRangeRow(label, min, max, step, val, unit, onInput) {
    var wrap = el('div', 'ag-pm-range-wrap');
    var head = el('div', 'ag-pm-range-head');
    head.appendChild(el('span', '', label));
    var valSpan = el('span', '', val + unit);
    head.appendChild(valSpan);
    var input = el('input', 'ag-pm-range');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = val;
    input.addEventListener('input', function () {
      valSpan.textContent = input.value + unit;
      onInput(Number(input.value));
    });
    wrap.appendChild(head);
    wrap.appendChild(input);
    return wrap;
  }

  function renderSheet() {
    var sheet = document.getElementById('ag-prism-m-sheet');
    if (!sheet) return;
    sheet.innerHTML = '';

    // Handle & Header
    var handleWrap = el('div', 'ag-pm-handle-wrap');
    handleWrap.appendChild(el('div', 'ag-pm-handle'));
    var header = el('div', 'ag-pm-header');
    var titleWrap = el('div', 'ag-pm-title');
    titleWrap.innerHTML = createSvgPrismLogo();
    titleWrap.querySelector('svg').style.width = '20px';
    titleWrap.querySelector('svg').style.height = '20px';
    titleWrap.appendChild(el('span', '', t('title')));
    titleWrap.appendChild(el('span', 'ag-pm-ver', VERSION));
    var closeBtn = el('button', 'ag-pm-close', '×');
    closeBtn.addEventListener('click', closeSheet);
    header.appendChild(titleWrap);
    header.appendChild(closeBtn);
    handleWrap.appendChild(header);
    sheet.appendChild(handleWrap);
    bindSwipeClose(handleWrap, sheet);

    // Tabs
    var tabsBar = el('div', 'ag-pm-tabs');
    var tabs = [
      { id: 'appearance', label: t('tabAppearance') },
      { id: 'wallpaper', label: t('tabWallpaper') },
      { id: 'tools', label: t('tabTools') }
    ];
    tabs.forEach(function (tb) {
      var isAct = activeTab === tb.id || (tb.id === 'tools' && activeTab === 'ai');
      var b = el('button', 'ag-pm-tab' + (isAct ? ' active' : ''), tb.label);
      b.addEventListener('click', function () {
        haptic(8);
        activeTab = tb.id;
        renderSheet();
      });
      tabsBar.appendChild(b);
    });
    sheet.appendChild(tabsBar);

    var body = el('div', 'ag-pm-body');

    if (activeTab === 'appearance') {
      // Liquid Glass Live Tuning
      var secG = el('div', 'ag-pm-section');
      secG.appendChild(el('div', 'ag-pm-sec-title', t('secGlass')));
      secG.appendChild(makeRangeRow(t('glassAlpha'), 0, 50, 1, cfg.glassAlpha !== undefined ? cfg.glassAlpha : 14, '%', function (v) {
        cfg.glassAlpha = v; saveConfig(); applyThemeAndStyles();
      }));
      secG.appendChild(makeRangeRow(t('glassBlur'), 0, 30, 1, cfg.glassBlur !== undefined ? cfg.glassBlur : 20, 'px', function (v) {
        cfg.glassBlur = v; saveConfig(); applyThemeAndStyles();
      }));
      secG.appendChild(makeRangeRow(t('glassRim'), 0, 100, 2, cfg.glassRim !== undefined ? cfg.glassRim : 70, '%', function (v) {
        cfg.glassRim = v; saveConfig(); applyThemeAndStyles();
      }));
      secG.appendChild(makeRangeRow(t('glassTextShadow'), 0, 100, 2, cfg.glassTextShadow !== undefined ? cfg.glassTextShadow : 60, '%', function (v) {
        cfg.glassTextShadow = v; saveConfig(); applyThemeAndStyles();
      }));
      var rstGlassBtn = el('button', 'ag-pm-btn', t('resetGlass'));
      rstGlassBtn.style.marginTop = '8px';
      rstGlassBtn.style.width = '100%';
      rstGlassBtn.addEventListener('click', function () {
        cfg.glassAlpha = 14;
        cfg.glassBlur = 20;
        cfg.glassRim = 70;
        cfg.glassTextShadow = 60;
        saveConfig();
        applyThemeAndStyles();
        renderSheet();
        showToast(t('toastGlassReset'));
      });
      secG.appendChild(rstGlassBtn);
      body.appendChild(secG);

    } else if (activeTab === 'wallpaper') {
      var secW = el('div', 'ag-pm-section');
      secW.appendChild(el('div', 'ag-pm-sec-title', t('secWp')));
      var wpGrid = el('div', 'ag-pm-pill-row');
      [
        ['off', t('wpOff')], ['nebula', t('wpNebula')], ['aurora', t('wpAurora')],
        ['sunset', t('wpSunset')], ['crystal', t('wpCrystal')], ['custom', t('wpCustom')]
      ].forEach(function (w) {
        var b = el('button', 'ag-pm-chip' + (cfg.wpMode === w[0] ? ' active' : ''), w[1]);
        b.addEventListener('click', function () {
          haptic(10);
          if (w[0] === 'custom' && !customWpDataUrl) {
            document.getElementById('ag-prism-m-wp-file').click();
            return;
          }
          cfg.wpMode = w[0]; saveConfig(); applyWallpaper(); renderSheet();
        });
        wpGrid.appendChild(b);
      });
      secW.appendChild(wpGrid);

      var wpBtns = el('div', 'ag-pm-btn-row');
      var pickBtn = el('button', 'ag-pm-btn primary', t('pickImage'));
      pickBtn.addEventListener('click', function () {
        document.getElementById('ag-prism-m-wp-file').click();
      });
      var clrBtn = el('button', 'ag-pm-btn', t('clearImage'));
      clrBtn.addEventListener('click', function () {
        customWpDataUrl = null;
        if (cfg.wpMode === 'custom') cfg.wpMode = 'off';
        saveConfig();
        idbSet('customWallpaper', null);
        applyWallpaper();
        renderSheet();
      });
      wpBtns.appendChild(pickBtn);
      wpBtns.appendChild(clrBtn);
      secW.appendChild(wpBtns);

      secW.appendChild(makeRangeRow(t('wpOpacity'), 10, 85, 2, cfg.wpOpacity, '%', function (v) {
        cfg.wpOpacity = v; saveConfig(); applyWallpaper();
      }));
      secW.appendChild(makeRangeRow(t('wpBlur'), 0, 16, 1, cfg.wpBlur, 'px', function (v) {
        cfg.wpBlur = v; saveConfig(); applyWallpaper();
      }));
      secW.appendChild(makeRangeRow(t('wpScrim'), 10, 85, 2, cfg.wpScrim, '%', function (v) {
        cfg.wpScrim = v; saveConfig(); applyWallpaper();
      }));
      body.appendChild(secW);

    } else if (activeTab === 'ai') {
      var backBtn = el('button', 'ag-pm-btn', getLang() === 'zh-CN' ? '← 返回工具' : '← Back to Tools');
      backBtn.style.marginBottom = '10px';
      backBtn.addEventListener('click', function () {
        haptic(8);
        activeTab = 'tools';
        renderSheet();
      });
      body.appendChild(backBtn);
      var secAI = el('div', 'ag-pm-section');
      secAI.appendChild(el('div', 'ag-pm-sec-title', t('secTr')));
      var modeRow = el('div', 'ag-pm-pill-row');
      [['off', t('trOff')], ['bilingual', t('trBilingual')], ['immersive', t('trImmersive')]].forEach(function (m) {
        var b = el('button', 'ag-pm-chip' + (cfg.trMode === m[0] ? ' active' : ''), m[1]);
        b.addEventListener('click', function () {
          haptic(10);
          cfg.trMode = m[0]; saveConfig(); renderSheet(); scanThoughtBlocks();
        });
        modeRow.appendChild(b);
      });
      secAI.appendChild(modeRow);

      var urlLabel = el('div', 'ag-pm-row-sub', t('trUrl'));
      var urlInput = el('input', 'ag-pm-input');
      urlInput.value = cfg.trBaseUrl || '';
      urlInput.placeholder = 'https://api.openai.com/v1';
      urlInput.addEventListener('change', function () { cfg.trBaseUrl = urlInput.value.trim(); saveConfig(); });
      secAI.appendChild(urlLabel);
      secAI.appendChild(urlInput);

      var keyLabel = el('div', 'ag-pm-row-sub', t('trKey'));
      var keyInput = el('input', 'ag-pm-input');
      keyInput.type = 'password';
      keyInput.value = cfg.trApiKey || '';
      keyInput.placeholder = 'sk-...';
      keyInput.addEventListener('change', function () { cfg.trApiKey = keyInput.value.trim(); saveConfig(); });
      secAI.appendChild(keyLabel);
      secAI.appendChild(keyInput);

      var modLabel = el('div', 'ag-pm-row-sub', t('trModel'));
      var modInput = el('input', 'ag-pm-input');
      modInput.value = cfg.trModel || '';
      modInput.placeholder = 'gpt-4o-mini / deepseek-chat';
      modInput.addEventListener('change', function () { cfg.trModel = modInput.value.trim(); saveConfig(); });
      secAI.appendChild(modLabel);
      secAI.appendChild(modInput);

      var langSel = el('select', 'ag-pm-select');
      [['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['en', 'English'], ['ja', '日本語']].forEach(function (opt) {
        var o = document.createElement('option');
        o.value = opt[0]; o.textContent = opt[1];
        if (cfg.trTargetLang === opt[0]) o.selected = true;
        langSel.appendChild(o);
      });
      langSel.addEventListener('change', function () {
        cfg.trTargetLang = langSel.value;
        saveConfig();
        clearRenderedTranslations();
        if (cfg.trMode !== 'off') scanThoughtBlocks();
      });
      secAI.appendChild(el('div', 'ag-pm-row-sub', t('trLang')));
      secAI.appendChild(langSel);

      var statusBox = el('div', 'ag-pm-status', '');
      statusBox.style.display = 'none';

      var aiBtns = el('div', 'ag-pm-btn-row');
      var testBtn = el('button', 'ag-pm-btn primary', t('trTest'));
      testBtn.addEventListener('click', function () {
        cfg.trBaseUrl = urlInput.value.trim();
        cfg.trApiKey = keyInput.value.trim();
        cfg.trModel = modInput.value.trim();
        saveConfig();
        statusBox.style.display = 'block';
        statusBox.textContent = t('trTesting');
        callTranslateApi('Hello, Obsidian Prism Mobile!', function (err, res) {
          if (err) statusBox.textContent = t('trFail') + err.message;
          else statusBox.textContent = t('trOk') + ': ' + res;
        });
      });
      var clrCacheBtn = el('button', 'ag-pm-btn', t('trClearCache'));
      clrCacheBtn.addEventListener('click', function () {
        trCache = {};
        trQueue = [];
        try { localStorage.removeItem(TR_CACHE_KEY); } catch (e) {}
        clearRenderedTranslations();
        document.querySelectorAll('.ag-pm-dsh-card').forEach(function (c) {
          if (c._agDshState) c._agDshState.sig = '';
        });
        renderDshLiveCard();
        if (cfg.trMode !== 'off') scanThoughtBlocks();
        showToast(t('toastCacheCleared'));
      });
      aiBtns.appendChild(testBtn);
      aiBtns.appendChild(clrCacheBtn);
      secAI.appendChild(aiBtns);
      secAI.appendChild(statusBox);
      body.appendChild(secAI);

    } else {
      // Secondary entry to AI Translation sub-panel
      var aiEntryBtn = el('button', 'ag-pm-btn', getLang() === 'zh-CN' ? 'AI 翻译设置  →' : 'AI Translation Settings  →');
      aiEntryBtn.style.width = '100%';
      aiEntryBtn.style.marginBottom = '10px';
      aiEntryBtn.style.textAlign = 'left';
      aiEntryBtn.addEventListener('click', function () {
        haptic(8);
        activeTab = 'ai';
        renderSheet();
      });
      body.appendChild(aiEntryBtn);

      var secE = el('div', 'ag-pm-section');
      secE.appendChild(el('div', 'ag-pm-sec-title', t('secExtras')));

      secE.appendChild(makeToggleRow(t('quickEffortBar'), t('quickEffortBarSub'), !!cfg.quickEffortBar, function (v) {
        cfg.quickEffortBar = v; saveConfig(); syncQuickEffortBar(); renderSheet();
      }));
      secE.appendChild(makeToggleRow(t('quotaVial'), t('quotaVialSub'), cfg.quotaVial !== false, function (v) {
        cfg.quotaVial = v; saveConfig(); syncQuotaVial(); renderSheet();
      }));
      secE.appendChild(makeToggleRow(t('scrollArrows'), t('scrollArrowsSub'), cfg.scrollArrows !== false, function (v) {
        cfg.scrollArrows = v; saveConfig(); applyThemeAndStyles(); renderSheet();
      }));
      secE.appendChild(makeToggleRow(t('composerPrismAnim'), t('composerPrismAnimSub'), cfg.composerPrismAnim !== false, function (v) {
        cfg.composerPrismAnim = v; saveConfig(); applyThemeAndStyles(); renderSheet();
      }));
      secE.appendChild(makeToggleRow(t('liveThinkingBox'), t('liveThinkingBoxSub'), cfg.liveThinkingBox !== false, function (v) {
        cfg.liveThinkingBox = v; saveConfig(); applyNativeVerboseThinking(v); applyThemeAndStyles();
        if (v) ensureDshPollTimer();
        renderDshLiveCard();
        setTimeout(renderSheet, 160);
      }));
      var diagEl = el('div', 'ag-pm-status', getVerboseDiagText());
      diagEl.style.fontSize = '11px';
      diagEl.style.marginTop = '-4px';
      diagEl.style.marginBottom = '8px';
      diagEl.style.opacity = '0.82';
      secE.appendChild(diagEl);

      secE.appendChild(makeToggleRow(t('streamFade'), t('streamFadeSub'), cfg.streamFade, function (v) {
        cfg.streamFade = v; saveConfig(); renderSheet();
      }));
      var rstPetBtn = el('button', 'ag-pm-btn', getLang() === 'zh-CN' ? '重置猫娘桌宠位置' : 'Reset Catgirl Position');
      rstPetBtn.style.marginTop = '4px';
      rstPetBtn.style.width = '100%';
      rstPetBtn.addEventListener('click', function () {
        try { localStorage.removeItem('ag_prism_pet_pos'); } catch (e) {}
        var cEl = document.getElementById('ag-prism-m-cat');
        if (cEl) {
          cEl.style.left = '';
          cEl.style.top = '';
          cEl.style.right = '8px';
          cEl.style.bottom = 'calc(136px + env(safe-area-inset-bottom, 0px))';
          cEl.classList.remove('idle-orb');
        }
        showToast(getLang() === 'zh-CN' ? '已重置猫娘桌宠位置' : 'Pet position reset');
      });
      secE.appendChild(rstPetBtn);
      body.appendChild(secE);

      if (window.__AG_PRISM_HOT__) {
        var secHot = el('div', 'ag-pm-section');
        secHot.appendChild(el('div', 'ag-pm-sec-title', t('secHot')));
        var hInfo = window.__AG_PRISM_HOT__.getInfo();
        var modeTxt = hInfo.mode === 'local'
          ? t('hotModeLocal')
          : (hInfo.mode === 'cloud' ? t('hotModeCloud') : t('hotModeBuiltin'));
        if (hInfo.updatedAt) {
          var _dt = new Date(hInfo.updatedAt);
          if (!isNaN(_dt.getTime())) {
            var _p2 = function (n) { return (n < 10 ? '0' : '') + n; };
            modeTxt += ' · ' + _dt.getFullYear() + '-' + _p2(_dt.getMonth() + 1) + '-' + _p2(_dt.getDate()) + ' ' + _p2(_dt.getHours()) + ':' + _p2(_dt.getMinutes());
          } else {
            modeTxt += ' · ' + String(hInfo.updatedAt).slice(0, 16).replace('T', ' ');
          }
        }
        var hotStatusEl = el('div', 'ag-pm-status', modeTxt);
        secHot.appendChild(hotStatusEl);

        var hotBtnRow = el('div', 'ag-pm-btn-row');
        var localHotBtn = el('button', 'ag-pm-btn primary', t('hotReloadLocal'));
        localHotBtn.addEventListener('click', function () {
          hotStatusEl.textContent = t('hotLoading');
          window.__AG_PRISM_HOT__.reloadFromLocal().then(function () {
            showToast(t('hotOkLocal'));
          }).catch(function (err) {
            hotStatusEl.textContent = t('hotFail') + err.message;
          });
        });
        var cloudHotBtn = el('button', 'ag-pm-btn', t('hotReloadCloud'));
        cloudHotBtn.addEventListener('click', function () {
          hotStatusEl.textContent = t('hotLoading');
          window.__AG_PRISM_HOT__.reloadFromCloud(getConfiguredUpdateRepo()).then(function () {
            showToast(t('hotOkCloud'));
          }).catch(function (err) {
            hotStatusEl.textContent = t('hotFail') + err.message;
          });
        });
        hotBtnRow.appendChild(localHotBtn);
        hotBtnRow.appendChild(cloudHotBtn);
        secHot.appendChild(hotBtnRow);

        if (hInfo.mode !== 'builtin') {
          var resetHotBtn = el('button', 'ag-pm-btn', t('hotResetBuiltin'));
          resetHotBtn.style.marginTop = '8px';
          resetHotBtn.style.width = '100%';
          resetHotBtn.addEventListener('click', function () {
            window.__AG_PRISM_HOT__.resetToBuiltin().then(function () {
              showToast(t('hotOkReset'));
            });
          });
          secHot.appendChild(resetHotBtn);
        }
        body.appendChild(secHot);
      }

      var secU = el('div', 'ag-pm-section');
      secU.appendChild(el('div', 'ag-pm-sec-title', t('secUpdate')));
      secU.appendChild(el('div', 'ag-pm-row-sub', t('updRepoLabel')));
      var repoInput = el('input', 'ag-pm-input');
      repoInput.value = getConfiguredUpdateRepo();
      repoInput.placeholder = 'yourname/obsidian-prism-android';
      repoInput.addEventListener('change', function () {
        cfg.updateRepo = repoInput.value.trim();
        saveConfig();
      });
      secU.appendChild(repoInput);
      var updBtns = el('div', 'ag-pm-btn-row');
      var chkBtn = el('button', 'ag-pm-btn', t('updCheck'));
      chkBtn.addEventListener('click', function () {
        cfg.updateRepo = repoInput.value.trim();
        saveConfig();
        checkCloudUpdate(false);
      });
      var dlBtn = el('button', 'ag-pm-btn primary', t('updInstall'));
      dlBtn.disabled = !updateState.apkUrl;
      dlBtn.style.opacity = updateState.apkUrl ? '1' : '0.45';
      dlBtn.addEventListener('click', function () {
        if (updateState.apkUrl) {
          haptic(14);
          openExternalApkUrl(updateState.apkUrl);
        }
      });
      updBtns.appendChild(chkBtn);
      updBtns.appendChild(dlBtn);
      secU.appendChild(updBtns);
      var shizukuBtn = el('button', 'ag-pm-btn', t('updCopyShizuku'));
      shizukuBtn.style.marginTop = '8px';
      shizukuBtn.style.width = '100%';
      shizukuBtn.addEventListener('click', function () {
        haptic(10);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('prism-update').then(function () {
            showToast(t('toastShizukuCopied'));
          }).catch(function () {
            showToast('prism-update');
          });
        } else {
          showToast('prism-update');
        }
      });
      secU.appendChild(shizukuBtn);
      if (updateState.msg) {
        secU.appendChild(el('div', 'ag-pm-status', updateState.msg));
      }
      body.appendChild(secU);

      var secS = el('div', 'ag-pm-section');
      secS.appendChild(el('div', 'ag-pm-sec-title', t('secSystem')));
      var langRow = el('div', 'ag-pm-pill-row');
      [['auto', 'Auto'], ['zh-CN', '简体中文'], ['en', 'English']].forEach(function (l) {
        var b = el('button', 'ag-pm-chip' + (cfg.uiLang === l[0] ? ' active' : ''), l[1]);
        b.addEventListener('click', function () {
          cfg.uiLang = l[0]; saveConfig(); renderSheet();
        });
        langRow.appendChild(b);
      });
      secS.appendChild(langRow);

      var sysBtns = el('div', 'ag-pm-btn-row');
      var expBtn = el('button', 'ag-pm-btn', t('exportCfg'));
      expBtn.addEventListener('click', function () {
        var safe = Object.assign({}, cfg, { trApiKey: '' });
        var json = JSON.stringify(safe, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json).then(function () { showToast(t('toastCopied')); });
        } else {
          window.prompt('Obsidian Prism Mobile Config JSON:', json);
        }
      });
      var impBtn = el('button', 'ag-pm-btn', t('importCfg'));
      impBtn.addEventListener('click', function () {
        var raw = window.prompt('Paste Obsidian Prism Mobile Config JSON:');
        if (!raw) return;
        try {
          var parsed = JSON.parse(raw);
          cfg = Object.assign({}, DEFAULT_CFG, parsed, { trApiKey: cfg.trApiKey });
          saveConfig();
          applyThemeAndStyles();
          renderSheet();
          showToast(t('toastImported'));
        } catch (e) {
          showToast('Invalid JSON');
        }
      });
      sysBtns.appendChild(expBtn);
      sysBtns.appendChild(impBtn);
      secS.appendChild(sysBtns);

      var rstBtn = el('button', 'ag-pm-btn', t('resetCfg'));
      rstBtn.addEventListener('click', function () {
        cfg = Object.assign({}, DEFAULT_CFG);
        saveConfig();
        applyThemeAndStyles();
        renderSheet();
        showToast(t('toastReset'));
      });
      secS.appendChild(rstBtn);

      secS.appendChild(el('div', 'ag-pm-row-sub', 'Built upon Obsidian Prism (RMvdesi, GPL-3.0) for Antigravity for Android (Yhoanes).'));
      body.appendChild(secS);
    }

    sheet.appendChild(body);
  }

  function fetchDesktopEngineCode() {
    var hInfo = window.__AG_PRISM_HOT__ ? window.__AG_PRISM_HOT__.getInfo() : { mode: 'local', localUrl: 'http://127.0.0.1:18420' };
    var urls = [];
    if (hInfo.mode === 'local' || !getConfiguredUpdateRepo()) {
      urls.push((hInfo.localUrl || 'http://127.0.0.1:18420').replace(/\/+$/, '') + '/obsidian-prism-desktop-engine.js?_t=' + Date.now());
    }
    var repo = getConfiguredUpdateRepo();
    if (repo) {
      urls.push('https://raw.githubusercontent.com/' + repo + '/main/src/obsidian-prism-desktop-engine.js?_t=' + Date.now());
    }
    var idx = 0;
    function tryNext() {
      if (idx >= urls.length) return Promise.reject(new Error('Desktop engine unavailable'));
      var u = urls[idx++];
      return fetch(u, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (txt) {
        if (!txt || txt.indexOf('__AG_PRISM_BOOT_DESKTOP__') === -1) throw new Error('Invalid desktop bundle');
        return txt;
      }).catch(tryNext);
    }
    return tryNext();
  }

  function execAndBootDesktop(code, announce) {
    try {
      if (typeof window.__AG_PRISM_BOOT_DESKTOP__ !== 'function') {
        (new Function(code + '\n//# sourceURL=obsidian-prism-desktop-engine.js'))();
      }
      if (typeof window.__AG_PRISM_BOOT_DESKTOP__ === 'function') {
        window.__AG_PRISM_BOOT_DESKTOP__(getDesktopSyncPayload());
        // Re-assert mobile OLED/Emerald/Wallpaper transparency layers on top
        setTimeout(function () { applyThemeAndStyles(); }, 60);
        if (announce) showToast(t('desktopEngineReady'));
      }
    } catch (err) {
      console.warn('[ObsidianPrismMobile] Desktop engine boot failed:', err);
    }
  }

  function bootDesktopEngine(forceFetch) {
    if (cfg.desktopEngine === false) return;
    if (!forceFetch && typeof window.__AG_PRISM_BOOT_DESKTOP__ === 'function') {
      execAndBootDesktop('', false);
      return;
    }
    if (!forceFetch) {
      idbGet('desktop_engine_v1', function (cached) {
        if (cached && typeof cached === 'string' && cached.length > 10000) {
          execAndBootDesktop(cached, false);
          // Background refresh if local server is up
          var hInfo = window.__AG_PRISM_HOT__ ? window.__AG_PRISM_HOT__.getInfo() : null;
          if (hInfo && hInfo.mode === 'local') {
            fetchDesktopEngineCode().then(function (fresh) {
              if (fresh !== cached) idbSet('desktop_engine_v1', fresh);
            }).catch(function () {});
          }
        } else {
          fetchDesktopEngineCode().then(function (code) {
            idbSet('desktop_engine_v1', code);
            execAndBootDesktop(code, true);
          }).catch(function (e) {
            console.warn('[ObsidianPrismMobile] Desktop engine fetch skipped:', e);
          });
        }
      });
    } else {
      fetchDesktopEngineCode().then(function (code) {
        idbSet('desktop_engine_v1', code);
        delete window.__AG_PRISM_BOOT_DESKTOP__;
        execAndBootDesktop(code, true);
      }).catch(function (e) {
        console.warn('[ObsidianPrismMobile] Desktop engine force fetch failed:', e);
      });
    }
  }

  function teardown() {
    if (typeof window.__AG_PRISM_DESTROY_DESKTOP__ === 'function') {
      try { window.__AG_PRISM_DESTROY_DESKTOP__(); } catch (e) {}
    }
    delete window.__AG_PRISM_BOOT_DESKTOP__;
    clearTimeout(scanTimer);
    clearTimeout(toastTimer);
    clearTimeout(fabIdleTimer);
    activeTimers.forEach(function (id) { clearTimeout(id); });
    activeTimers = [];
    if (activeMo) {
      try { activeMo.disconnect(); } catch (e) {}
      activeMo = null;
    }
    if (dshPollTimer) {
      clearInterval(dshPollTimer);
      dshPollTimer = null;
    }
    if (composerResizeObs) {
      try { composerResizeObs.disconnect(); } catch (e) {}
      composerResizeObs = null;
      observedComposerEl = null;
    }
    activeCleanups.forEach(function (fn) { try { fn(); } catch (e) {} });
    activeCleanups = [];
    [
      'ag-prism-m-wallpaper',
      'ag-prism-m-aura',
      'ag-prism-m-toast',
      'ag-prism-m-cat',
      'ag-prism-m-slashbar',
      'ag-prism-m-effort-bar',
      'ag-prism-m-dsh-card',
      'ag-prism-m-fab',
      'ag-prism-m-backdrop',
      'ag-prism-m-sheet',
      'ag-prism-m-wp-file'
    ].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.remove();
    });
    clearAllDshCards();
    document.querySelectorAll('.ag-pm-code-fold-btn, .ag-pm-vial, .ag-pm-thought-dot, .ag-pm-step-badge, .ag-pm-drawer-effort, #ag-pm-eff-stealth').forEach(function (n) { n.remove(); });
    document.querySelectorAll('[data-ag-step-badged]').forEach(function (n) { delete n.dataset.agStepBadged; });
    document.querySelectorAll('[data-ag-pm-working-pill]').forEach(function (n) { n.removeAttribute('data-ag-pm-working-pill'); });
    document.querySelectorAll('.ag-pm-thought-bar').forEach(function (n) {
      n.classList.remove('ag-pm-thought-bar');
      delete n.dataset.agPmThoughtStyled;
    });
    document.querySelectorAll('pre[data-ag-pm-fold-ready]').forEach(function (n) {
      n.classList.remove('ag-pm-code-folded');
      delete n.dataset.agPmFoldReady;
    });
    document.querySelectorAll('.ag-pm-vial-host').forEach(function (n) { n.classList.remove('ag-pm-vial-host'); });
    window.__AG_PRISM_MOBILE_LOADED__ = false;
  }
  window.__AG_PRISM_TEARDOWN__ = teardown;

  var dshPollTimer = null;
  function ensureDshPollTimer() {
    if (dshPollTimer) return;
    dshPollTimer = setInterval(function () {
      if (cfg.liveThinkingBox !== false && !document.hidden) {
        renderDshLiveCard();
        syncComposerAnchorPosition();
      }
    }, 650);
  }
  function boot() {
    // Ensure any previous desktop-engine leftover DOM/styles are fully cleaned up
    if (typeof window.__AG_PRISM_DESTROY_DESKTOP__ === 'function') {
      try { window.__AG_PRISM_DESTROY_DESKTOP__(); } catch (e) {}
    }
    ['ag-cs-style-el', 'ag-prism-codex-flow-css', 'ag-prism-inline-diff-css'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.remove();
    });
    document.querySelectorAll('.ag-cs-ripple-host, .ag-cs-conv-aura-host, .ag-cs-prism-rim-cv').forEach(function (n) { n.remove(); });
    mountDom();
    applyThemeAndStyles();
    installObservers();
    idbGet('customWallpaper', function (val) {
      if (val) {
        customWpDataUrl = val;
        applyWallpaper();
      }
    });
    if (cfg.liveThinkingBox !== false) {
      var prefTries = 0;
      function retryApplyVerbose() {
        prefTries++;
        var ok = applyNativeVerboseThinking(true);
        if (!ok && prefTries < 10) {
          activeTimers.push(setTimeout(retryApplyVerbose, 1200));
        }
      }
      retryApplyVerbose();
      ensureDshPollTimer();
    }
    if (cfg.desktopEngine === true) {
      activeTimers.push(setTimeout(function () { bootDesktopEngine(false); }, 180));
    }
    if (cfg.trMode !== 'off') {
      activeTimers.push(setTimeout(scanThoughtBlocks, 1200));
    }
    if (getConfiguredUpdateRepo()) {
      activeTimers.push(setTimeout(function () { checkCloudUpdate(true); }, 12000));
    }
  }

  // Apply data attributes immediately before first paint to prevent flash
  applyThemeAndStyles();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
