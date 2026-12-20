#!/usr/bin/env node
/**
 * Compiles the official desktop RMvdesi/obsidian-prism (GPL-3.0) frontend
 * channels into a single mobile-ready, zero-CDP browser bundle:
 *   src/obsidian-prism-desktop-engine.js
 *
 * Included official desktop channels:
 *   - Ch1 Core (style.css, ui-runtime, crystal-prism-core, prism-rim-canvas,
 *     conv-aura, ripple-core, home-ripple-host, motion-engine,
 *     stream-choreography, smooth-caret, model-glyph-crystal, animated-icons)
 *   - Ch27 codexFlow (Codex/Claude-style clean borderless conversation flow)
 *   - Ch6  inlineDiff (Quiet emerald-rail inline diffs & foldable code blocks)
 *   - Ch12 homeStudio (Studio Home dashboard)
 *   - Ch25 composerDrafts (Unsent draft persistence)
 *   - Ch26 hostPerf (Host performance guard)
 *   - Ch29 nativeSkin (Native skin integration)
 */
const fs = require('fs');
const path = require('path');

const upstreamDir = process.argv[2] || '/data/user/0/com.agy/files/.gemini/antigravity-app/scratch/upstream-obsidian-prism';
const outFile = process.argv[3] || path.join(__dirname, '..', 'src', 'obsidian-prism-desktop-engine.js');

const cdp = require(path.join(upstreamDir, 'cdp.js'));

const baseDesktopCfg = {
  palette: 'obsidian',
  lightPreset: 'crystal',
  themeOverride: 'dark',
  accent: 'cobalt',
  corners: 'balanced',
  composer: 'on',
  sidebar: 'on',
  home: 'studio',
  motion: 'standard',
  ambient: 0.85,
  cjkTypo: true,
  perfMode: 'quality',
  codexFlow: true,
  inlineDiff: true,
  homeStudio: true,
  composerDrafts: true,
  hostPerf: true,
  nativeSkin: true,
  mascot: false,
  telemetry: 'off',
  binding: cdp.SETTING_BINDING || '__agPrismSetting'
};

console.log('[build_desktop_bundle] Compiling Ch1 Core...');
const ch1Expr = cdp.buildInjectExpression(baseDesktopCfg);

const channelIds = ['codexFlow', 'inlineDiff', 'homeStudio', 'composerDrafts', 'hostPerf', 'nativeSkin'];
const extraChannels = [];
for (const id of channelIds) {
  const ch = (cdp.CHANNEL_REGISTRY || []).find((c) => c.id === id);
  if (!ch || typeof ch.build !== 'function') {
    console.warn(`[build_desktop_bundle] Channel ${id} not found, skipping.`);
    continue;
  }
  const expr = ch.build(baseDesktopCfg);
  if (expr && expr.length > 0) {
    console.log(`[build_desktop_bundle] Compiled ${id}: ${(expr.length / 1024).toFixed(1)} KB`);
    extraChannels.push({ id, mountGlobal: ch.mountGlobal || '', expr });
  }
}

const bundleSource = `/* ==========================================================================
 * Obsidian Prism Mobile — Official Desktop Engine Bundle (v1.1.1)
 * Compiled directly from RMvdesi/obsidian-prism (GPL-3.0) with Mobile CDP Shim.
 * Generated at: ${new Date().toISOString()}
 * ========================================================================== */
(function () {
  'use strict';

  var DESKTOP_SETTING_KEY = 'ag_prism_desktop_shim_cfg_v1';

  function installMobileCdpShim() {
    var bindingName = ${JSON.stringify(cdp.SETTING_BINDING || '__agPrismSetting')};
    if (!window[bindingName]) {
      window[bindingName] = function (rawPayload) {
        try {
          var data = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : (rawPayload || {});
          var stored = {};
          try { stored = JSON.parse(localStorage.getItem(DESKTOP_SETTING_KEY) || '{}'); } catch (e) {}
          if (data && data.key) {
            stored[data.key] = data.value;
            try { localStorage.setItem(DESKTOP_SETTING_KEY, JSON.stringify(stored)); } catch (e) {}
          }
          if (data && data.reqId && typeof window.__agPrismSettingResolve === 'function') {
            window.__agPrismSettingResolve(data.reqId, true);
          }
        } catch (err) {}
      };
    }
    if (!window.__agPrismInlineDiffResolve) {
      window.__agPrismInlineDiffResolve = function () {};
    }
  }

  function mapMobileCfgToDesktop(mCfg) {
    mCfg = mCfg || {};
    var preset = mCfg.resolvedPreset || mCfg.themePreset || 'obsidian';
    var isLight = (preset === 'crystal' || preset === 'alabaster');
    var palette = 'obsidian';
    var lightPreset = 'crystal';
    if (preset === 'host') palette = 'host';
    else if (preset === 'warm') palette = 'warm';
    else if (preset === 'alabaster') { palette = 'obsidian'; lightPreset = 'alabaster'; }
    else if (preset === 'crystal') { palette = 'obsidian'; lightPreset = 'crystal'; }
    else if (preset === 'oled') { palette = 'obsidian'; } // Mobile CSS layers OLED overrides on top

    var accent = mCfg.accent || 'cobalt';
    if (accent === 'emerald') accent = 'cobalt'; // Mobile CSS layers Emerald overrides on top

    return {
      palette: palette,
      lightPreset: lightPreset,
      themeOverride: preset === 'host' ? 'auto' : (isLight ? 'light' : 'dark'),
      accent: accent,
      corners: mCfg.corners || 'balanced',
      composer: 'on',
      sidebar: 'on',
      home: 'studio',
      motion: mCfg.perfMode === 'battery' ? 'subtle' : 'standard',
      ambient: Number(mCfg.ambient || 0.85),
      cjkTypo: mCfg.cjkTypo !== false,
      perfMode: mCfg.perfMode === 'battery' ? 'performance' : 'quality',
      telemetry: 'off',
      binding: ${JSON.stringify(cdp.SETTING_BINDING || '__agPrismSetting')}
    };
  }

  function runChannelSafe(label, fn) {
    try {
      fn();
    } catch (err) {
      console.warn('[ObsidianPrismDesktop] Channel ' + label + ' warning:', err);
    }
  }

  window.__AG_PRISM_BOOT_DESKTOP__ = function (mobileCfg) {
    installMobileCdpShim();

    // 1. Boot Official Desktop Ch1 Core Engine
    runChannelSafe('ch1-core', function () {
      ${ch1Expr};
    });

    // 2. Sync initial mobile config into desktop runtime immediately
    window.__AG_PRISM_SYNC_DESKTOP__(mobileCfg);

    // 3. Boot Official Desktop Addon & Runtime Channels
    ${extraChannels.map((c) => `runChannelSafe(${JSON.stringify(c.id)}, function () {\n      ${c.expr};\n    });`).join('\n    ')}

    window.__AG_PRISM_DESKTOP_ACTIVE__ = true;
    return true;
  };

  window.__AG_PRISM_SYNC_DESKTOP__ = function (mobileCfg) {
    try {
      var rt = window.__agPrism || window.__agClaudeStyle;
      if (rt && typeof rt.refreshConfig === 'function') {
        rt.refreshConfig(mapMobileCfgToDesktop(mobileCfg));
      }
    } catch (err) {
      console.warn('[ObsidianPrismDesktop] sync warning:', err);
    }
  };

  window.__AG_PRISM_DESTROY_DESKTOP__ = function () {
    var globals = [
      '__agPrism',
      '__agClaudeStyle',
      '__agPrismCodexFlow',
      '__agPrismInlineDiff',
      '__agPrismHomeStudioPanel',
      '__agPrismComposerDrafts',
      '__agPrismHostPerf',
      '__agPrismNativeSkin'
    ];
    for (var i = 0; i < globals.length; i++) {
      try {
        var g = window[globals[i]];
        if (g && typeof g.destroy === 'function') g.destroy();
        delete window[globals[i]];
      } catch (e) {}
    }
    window.__AG_PRISM_DESKTOP_ACTIVE__ = false;
  };
})();
`;

fs.writeFileSync(outFile, bundleSource, 'utf8');
console.log(`[build_desktop_bundle] Wrote ${outFile} (${(bundleSource.length / 1024).toFixed(1)} KB)`);
