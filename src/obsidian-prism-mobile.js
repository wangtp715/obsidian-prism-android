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

  var isSyncingComposer = false;
  var composerSyncTimer = null;
  function scheduleComposerSync() {
    if (composerSyncTimer) return;
    composerSyncTimer = setTimeout(function () {
      composerSyncTimer = null;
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
    mo.observe(document.body, { childList: true, subtree: true });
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
    var catImgUrl = 'http://127.0.0.1:18420/chibi-catgirl-pet.png';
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
