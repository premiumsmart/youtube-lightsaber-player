#!/usr/bin/env node
// Mock test for youtube-lightsaber-player.user.css.
//
// Renders a mock of the YouTube player controls with YouTube's real player stylesheet (www-player.css)
// and this style, then checks that the browser parsed every rule of the style and that the computed styles
// match everything the 2026 update fixes. Each case is also rendered without the 2026 block, so the
// screenshots show the difference.
//
// Usage:
//   node test/mockup-test.cjs [--player-css <www-player.css>] [--out <dir>]
// Without --player-css the current stylesheet is downloaded from youtube.com (saved in the output dir).
// Requires Node 18+ and Playwright with Chromium (installed locally or globally).
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const STYLE_FILE = path.join(ROOT, 'youtube-lightsaber-player.user.css');
const FIX_MARKER = '/* ===== 2026 update';
const MOCK_SIZE = { width: 900, height: 150 };
const DELHI = 'ytp-delhi-modern ytp-delhi-horizontal-volume-controls';

// Simple gear icon drawn for the mock (the real player uses its own icon).
const GEAR_ICON =
  '<svg viewBox="0 0 36 36" width="100%" height="100%">' +
  '<circle cx="18" cy="18" r="7.5" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="2.6 1.33"/>' +
  '<circle cx="18" cy="18" r="3.2" fill="none" stroke="#fff" stroke-width="2"/></svg>';

const SABER_BADGE = { 'badge.width': '3px', 'badge.height': '40px', 'badge.content': '""' };
const SABER_VOLUME = { 'volumeSaber.left': '0px', 'volumeSaber.width': '100px', 'volumeSaber.marginLeft': '-100px' };

// "expect" lists the computed values the style has to produce (checked only for cases with the 2026 block).
const CASES = [
  {
    name: 'delhi',
    playerClasses: DELHI,
    badgeClass: 'ytp-hd-quality-badge',
    expect: { progressListOverflow: 'visible', ...SABER_BADGE, ...SABER_VOLUME },
  },
  {
    name: 'delhi-hbr-badge',
    playerClasses: DELHI,
    badgeClass: 'ytp-hbr-quality-badge',
    expect: { ...SABER_BADGE, 'badge.top': '8px', 'badge.right': '17px', 'badge.padding': '0px' },
  },
  {
    name: 'delhi-fullscreen',
    playerClasses: `${DELHI} ytp-big-mode`,
    badgeClass: 'ytp-hd-quality-badge',
    expect: {
      progressListOverflow: 'visible',
      'badge.width': '3px',
      'badge.height': '56px',
      'badge.top': '10px',
      'badge.right': '23px',
      'badge.padding': '0px',
      'badge.content': '""',
      'volumeHandle.width': '4px',
      'volumeHandle.height': '22px',
      ...SABER_VOLUME,
    },
  },
  {
    name: 'classic',
    playerClasses: '',
    badgeClass: 'ytp-hd-quality-badge',
    expect: { ...SABER_BADGE },
  },
];

function loadPlaywright() {
  try {
    return require('playwright');
  } catch {
    const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
    try {
      return require(path.join(globalRoot, 'playwright'));
    } catch {
      throw new Error('Playwright not found. Install it: npm i -g playwright && npx playwright install chromium');
    }
  }
}

function parseArgs(argv) {
  const options = { playerCss: null, out: path.join(__dirname, 'output') };
  const pairs = [];
  for (let i = 0; i < argv.length; i += 2) pairs.push([argv[i], argv[i + 1]]);
  return pairs.reduce((acc, [flag, value]) => {
    if (value === undefined) throw new Error(`Missing value for ${flag}`);
    if (flag === '--player-css') return { ...acc, playerCss: value };
    if (flag === '--out') return { ...acc, out: value };
    throw new Error(`Unknown argument: ${flag}`);
  }, options);
}

// Downloads the stylesheet of the player build that YouTube serves right now.
async function downloadPlayerCss(outDir) {
  const apiResponse = await fetch('https://www.youtube.com/iframe_api');
  if (!apiResponse.ok) throw new Error(`HTTP ${apiResponse.status} for https://www.youtube.com/iframe_api`);
  const match = (await apiResponse.text()).match(/s\\?\/player\\?\/([\w-]+)\\?\//);
  if (!match) throw new Error('Player build id not found in https://www.youtube.com/iframe_api');
  const url = `https://www.youtube.com/s/player/${match[1]}/www-player.css`;
  const cssResponse = await fetch(url);
  if (!cssResponse.ok) throw new Error(`HTTP ${cssResponse.status} for ${url}`);
  const css = await cssResponse.text();
  fs.writeFileSync(path.join(outDir, 'www-player.css'), css);
  return { css, source: url };
}

// Default values of the style options, read from its @advanced metadata.
function readDefaults(usercss) {
  const meta = usercss.split('==/UserStyle==')[0];
  const colors = [...meta.matchAll(/^@advanced\s+color\s+(\w+)\s+"[^"]*"\s+(\S+)/gm)].map(([, name, value]) => [
    name,
    value,
  ]);
  const dropdowns = [...meta.matchAll(/^@advanced\s+dropdown\s+(\w+)\s+"[^"]*"\s+\{([\s\S]*?)\n\}/gm)].map(
    ([, name, body]) => {
      const choices = [...body.matchAll(/\w+\s+"([^"]*)"\s+<<<EOT\s*([\s\S]*?)\s*EOT;/g)].map(([, label, value]) => ({
        label,
        value,
      }));
      if (choices.length === 0) throw new Error(`Dropdown ${name} has no options`);
      return [name, (choices.find((choice) => choice.label.endsWith('*')) || choices[0]).value];
    },
  );
  return Object.fromEntries([...colors, ...dropdowns]);
}

// Turns the UserCSS into plain CSS: options replaced with their defaults, @-moz-document wrapper removed.
function compile(usercss, defaults, withFixes) {
  const code = usercss.split('==/UserStyle== */')[1];
  if (code === undefined) throw new Error('UserCSS header end (==/UserStyle== */) not found');
  if (!code.includes(FIX_MARKER)) throw new Error(`2026 block marker not found: ${FIX_MARKER}`);
  const body = withFixes ? code : `${code.split(FIX_MARKER)[0]}\n}`;
  const css = Object.entries(defaults).reduce((text, [name, value]) => text.split(`/*[[${name}]]*/`).join(value), body);
  const leftover = css.match(/\/\*\[\[\w+\]\]\*\//);
  if (leftover) throw new Error(`No default value for ${leftover[0]}`);
  const start = css.indexOf('{', css.indexOf('@-moz-document'));
  return css.slice(start + 1, css.lastIndexOf('}'));
}

function mockPlayer({ playerClasses, badgeClass }) {
  return `<div id="movie_player" class="html5-video-player ${playerClasses}"
    style="position:relative;width:${MOCK_SIZE.width}px;height:${MOCK_SIZE.height}px;background:#0d0d0d">
  <div class="ytp-chrome-bottom" style="width:${MOCK_SIZE.width - 40}px;left:20px">
    <div class="ytp-progress-bar-container"><div class="ytp-progress-bar">
      <div class="ytp-chapters-container"><div class="ytp-chapter-hover-container" style="width:${MOCK_SIZE.width - 40}px">
        <div class="ytp-progress-bar-padding"></div>
        <div class="ytp-progress-list">
          <div class="ytp-play-progress ytp-swatch-background-color" style="left:0;transform:scaleX(.35)"></div>
          <div class="ytp-load-progress" style="left:0;transform:scaleX(.6)"></div>
          <div class="ytp-hover-progress"></div>
        </div>
      </div></div>
    </div></div>
    <div class="ytp-chrome-controls">
      <div class="ytp-left-controls">
        <span class="ytp-volume-area ytp-volume-slider-active"><button class="ytp-mute-button ytp-button"></button>
          <div class="ytp-volume-panel ytp-volume-control-hover"><div class="ytp-volume-slider">
            <div class="ytp-volume-slider-handle" style="left:30px"></div>
          </div></div>
        </span>
      </div>
      <div class="ytp-right-controls">
        <button class="ytp-button ytp-settings-button ${badgeClass}" aria-expanded="false">${GEAR_ICON}</button>
      </div>
    </div>
  </div>
</div>`;
}

// Computed styles of the parts the style changes (runs in the page).
function measure() {
  const style = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo);
  const badge = style('.ytp-settings-button', '::after');
  const volumeSaber = style('.ytp-volume-slider-handle', '::after');
  const volumeHandle = style('.ytp-volume-slider-handle');
  return {
    ruleCount: document.getElementById('lightsaber').sheet.cssRules.length,
    progressListOverflow: style('.ytp-progress-list').overflow,
    progressGlow: style('.ytp-play-progress').boxShadow.slice(0, 60),
    badge: {
      width: badge.width,
      height: badge.height,
      top: badge.top,
      right: badge.right,
      padding: badge.padding,
      content: badge.content,
    },
    volumeSaber: { left: volumeSaber.left, width: volumeSaber.width, marginLeft: volumeSaber.marginLeft },
    volumeHandle: { width: volumeHandle.width, height: volumeHandle.height },
  };
}

function valueAt(measured, key) {
  return key.split('.').reduce((node, part) => (node === undefined ? undefined : node[part]), measured);
}

function checkExpectations(expect, measured) {
  return Object.entries(expect).map(([key, wanted]) => ({ key, wanted, got: valueAt(measured, key) }));
}

// The compiled style holds only plain rules, so every "{" outside comments starts one rule. A syntax error
// makes the browser drop a rule silently, which shows up here as a lower count.
function countRules(css) {
  return (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/\{/g) || []).length;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  fs.mkdirSync(options.out, { recursive: true });
  const player = options.playerCss
    ? { css: fs.readFileSync(options.playerCss, 'utf8'), source: options.playerCss }
    : await downloadPlayerCss(options.out);
  if (!player.css.includes('.ytp-')) throw new Error(`${player.source} does not look like the player stylesheet`);
  const usercss = fs.readFileSync(STYLE_FILE, 'utf8');
  const defaults = readDefaults(usercss);

  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: MOCK_SIZE.width + 40, height: MOCK_SIZE.height + 40 },
      deviceScaleFactor: 2,
    });
    await page.route('**/*', (route) => (route.request().url().startsWith('data:') ? route.continue() : route.abort()));

    const results = [];
    for (const testCase of CASES) {
      for (const withFixes of [false, true]) {
        const name = `${testCase.name}-${withFixes ? 'fixed' : 'original'}`;
        const css = compile(usercss, defaults, withFixes);
        await page.setContent(
          `<!DOCTYPE html><html><head><style>${player.css}</style><style id="lightsaber">${css}</style></head>` +
            `<body style="margin:20px;background:#000">${mockPlayer(testCase)}</body></html>`,
        );
        await page.waitForTimeout(300);
        const measured = await page.evaluate(measure);
        await page.locator('#movie_player').screenshot({ path: path.join(options.out, `${name}.png`) });
        const ruleCheck = { key: 'ruleCount', wanted: countRules(css), got: measured.ruleCount };
        const checks = [ruleCheck, ...(withFixes ? checkExpectations(testCase.expect, measured) : [])];
        results.push({ name, measured, checks });
      }
    }

    fs.writeFileSync(
      path.join(options.out, 'report.json'),
      JSON.stringify({ playerCss: player.source, defaults, results }, null, 2),
    );
    const failed = results.flatMap(({ name, checks }) =>
      checks.filter(({ wanted, got }) => wanted !== got).map((check) => ({ name, ...check })),
    );
    const total = results.reduce((sum, { checks }) => sum + checks.length, 0);
    console.log(`Player stylesheet: ${player.source}`);
    results.forEach(({ name, measured }) =>
      console.log(
        `${name.padEnd(26)} overflow=${measured.progressListOverflow} badge=${measured.badge.width}x${measured.badge.height}` +
          ` volume saber=${measured.volumeSaber.left}/${measured.volumeSaber.width} rules=${measured.ruleCount}`,
      ),
    );
    failed.forEach(({ name, key, wanted, got }) => console.log(`FAIL ${name}: ${key} = ${got}, expected ${wanted}`));
    console.log(`${total - failed.length}/${total} checks passed. Screenshots and report.json: ${options.out}`);
    if (failed.length > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
});
