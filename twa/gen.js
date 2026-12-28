/* eslint-disable */
// 用 @bubblewrap/core 直接生成 TWA 项目（绕开 CLI 交互）
const path = require('path');
const core = require('/usr/lib/node_modules/@bubblewrap/cli/node_modules/@bubblewrap/core');

const { TwaManifest, TwaGenerator } = core;
const Color = require('/usr/lib/node_modules/@bubblewrap/cli/node_modules/color');

// 简易 Log 适配（生成器需要 info/debug/warn/error/setVerbose）
const log = {
  info: (m) => console.log('[info]', m),
  debug: (m) => console.log('[debug]', m),
  warn: (m) => console.log('[warn]', m),
  error: (m) => console.error('[error]', m),
  setVerbose: () => {},
};

const targetDir = '/workspace/projects/twa';
const manifestUrl = 'https://www.xkggappabc.shop/tws/manifest.webmanifest';

(async () => {
  // 1. 从线上 webmanifest 解析
  const twa = await TwaManifest.fromWebManifest(manifestUrl);
  // 2. 覆盖关键配置
  twa.host = 'www.xkggappabc.shop';
  twa.startUrl = '/tws';
  twa.name = '股脈｜台灣股市觀察';
  twa.launcherName = '股脈';
  twa.packageId = 'com.gumai.stock';
  twa.appVersionCode = 1;
  twa.appVersionName = '1.0';
  twa.display = 'standalone';
  twa.orientation = 'portrait';
  twa.themeColor = new Color('#1d3557');
  twa.backgroundColor = new Color('#faf7f2');
  twa.iconUrl = 'https://www.xkggappabc.shop/tws/logo-512.png';
  twa.maskableIconUrl = 'https://www.xkggappabc.shop/tws/logo-512.png';
  twa.monochromeIconUrl = undefined;
  twa.signingKey.path = path.join(targetDir, 'android-keystore.p12');
  twa.signingKey.alias = 'android';
  twa.alphaDependencies = { enabled: false };
  twa.enableSiteSettingsShortcut = true;
  twa.isChromeOSOnly = false;
  await twa.saveToFile(path.join(targetDir, 'twa-manifest.json'));
  console.log('twa-manifest.json saved');
  // 3. 生成安卓项目
  const gen = new TwaGenerator();
  await gen.createTwaProject(targetDir, twa, log);
  console.log('TWA project generated at ' + targetDir);
})().catch((e) => {
  console.error('GEN ERROR:', e && (e.stack || e.message || e));
  process.exit(1);
});