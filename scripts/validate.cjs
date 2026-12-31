// Run with Node.js. No packages or build step required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const context = { window: {}, URL };
vm.createContext(context);
const scripts = ['js/config.js', 'js/releases.js', 'js/i18n.js', 'js/app.js', ...['en', 'de', 'tr'].map(lang => `locales/${lang}.js`)];
for (const file of scripts) {
  new vm.Script(read(file), { filename: file });
  if (!['js/app.js', 'js/i18n.js'].includes(file)) vm.runInContext(read(file), context);
}
const cfg = context.window.HOMEROS_CONFIG;
const release = context.window.HomerosRelease;
const locales = context.window.HOMEROS_LOCALES;
const resolve = (dict, key) => key.split('.').reduce((value, part) => value?.[part], dict);
function keys(dict, prefix = '') {
  return Object.entries(dict).flatMap(([key, value]) => typeof value === 'string' ? [prefix + key] : keys(value, `${prefix}${key}.`)).sort();
}
assert.deepEqual(Array.from(cfg.languages), ['en', 'de', 'tr']);
assert(cfg.languages.includes(cfg.defaultLanguage));
for (const lang of cfg.languages) {
  assert.deepEqual(keys(locales[lang]), keys(locales.en), `Translation keys: ${lang}`);
  for (const key of keys(locales.en)) assert(resolve(locales[lang], key).trim(), `${lang}:${key}`);
}
for (const platform of ['ios', 'android']) {
  const entry = cfg.platforms[platform];
  assert(['coming-soon', 'beta-testing', 'available'].includes(entry.status), `${platform} status`);
  assert(entry.version === null || release.validVersion(entry.version), `${platform} version`);
  assert(entry.storeUrl === null || release.validStoreUrl(platform, entry.storeUrl), `${platform} URL`);
  if (entry.status === 'available') {
    assert(release.validVersion(entry.version), `${platform} needs a confirmed public version`);
    assert(release.validStoreUrl(platform, entry.storeUrl), `${platform} needs a public store URL`);
  }
}
assert(release.validDate(cfg.privacyEffectiveDate));
assert(release.validDate(cfg.termsEffectiveDate));
const seen = new Set();
let previousDate = '9999-12-31';
for (const entry of cfg.releases) {
  assert(['ios', 'android'].includes(entry.platform), 'Release platform');
  assert(release.validVersion(entry.version), 'Release SemVer');
  assert(release.validDate(entry.date), 'Release date');
  assert(entry.date <= new Date().toISOString().slice(0, 10), 'Published release cannot be future dated');
  assert(entry.date <= previousDate, 'Release notes must be newest first');
  previousDate = entry.date;
  const id = `${entry.platform}:${entry.version}`;
  assert(!seen.has(id), `Duplicate release ${id}`);
  seen.add(id);
  for (const lang of cfg.languages) {
    assert(Array.isArray(entry.changes[lang]) && entry.changes[lang].length, `${id}:${lang} changelog`);
    assert(entry.changes[lang].every(item => typeof item === 'string' && item.trim()), `${id}:${lang} entries`);
  }
}
for (const platform of ['ios', 'android']) {
  if (cfg.platforms[platform].status === 'available') {
    assert(seen.has(`${platform}:${cfg.platforms[platform].version}`), `${platform} public version needs release notes`);
  }
}

// Check gating across every release state, independently for each platform.
const validUrls = { ios: 'https://apps.apple.com/de/app/homeros/id1234567890', android: 'https://play.google.com/store/apps/details?id=app.homeros.android&hl=en' };
for (const platform of ['ios', 'android']) {
  const invalidUrls = [null, '', '#', '/store', 'javascript:alert(1)', 'http://apps.apple.com/app/id123', 'https://example.com/app/id123', 'https://apps.apple.com.evil.test/app/id123', 'https://apps.apple.com@evil.test/app/id123', 'https://play.google.com/apps/testing/app.homeros.android', 'https://apps.apple.com/app/idXXXXXXXXXX', 'https://play.google.com/store/apps/details', 'https://play.google.com/store/apps/details?id=a.b&id=c.d', validUrls[platform] + '#section', validUrls[platform].replace('https://', 'https://user:pass@'), validUrls[platform].replace('.com/', '.com:8080/'), validUrls[platform === 'ios' ? 'android' : 'ios']];
  for (const status of ['coming-soon', 'beta-testing', 'available', 'development', undefined]) {
    assert.equal(release.canDownload(platform, { status, storeUrl: validUrls[platform] }), status === 'available');
    for (const storeUrl of invalidUrls) assert.equal(release.canDownload(platform, { status, storeUrl }), false, `${platform} ${status} ${storeUrl}`);
  }
  assert.equal(release.canDownload(platform, null), false);
}
for (const value of ['1.0.0', '0.1.0', '2.3.4-beta.1', '1.0.0-rc.1+build.5']) assert(release.validVersion(value), value);
for (const value of [null, '1.0', 'v1.0.0', '01.0.0', '1.0.0-01', '1.0.0-rc..1', '1.0.0+']) assert(!release.validVersion(value), value);
for (const value of ['2026-12-26', '2024-02-29']) assert(release.validDate(value), value);
for (const value of ['2026-02-29', '2026-13-01', '2026-04-31', null, '26-12-2026']) assert(!release.validDate(value), value);

// Exercise the real renderer with a small DOM test double; no browser is required.
function element(tagName, attributes = {}) {
  return {
    tagName, attributes, children: [], textContent: '', hidden: false,
    getAttribute(name) { return this.attributes[name]; },
    appendChild(child) { this.children.push(child); },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; }
  };
}
const platformNodes = ['ios', 'android'].map(platform => element('div', { 'data-platform-release': platform }));
const notesNode = element('div');
const emptyNode = element('p');
context.document = {
  createElement: tag => element(tag),
  querySelectorAll: selector => selector === '[data-platform-release]' ? platformNodes : [],
  getElementById: id => id === 'release-notes' ? notesNode : id === 'release-empty' ? emptyNode : null
};
let renderLanguage = 'en';
context.window.HomerosI18n = {
  t: key => resolve(locales[renderLanguage], key),
  getCurrentLang: () => renderLanguage
};
const productionPlatforms = cfg.platforms;
const productionHistory = cfg.releases;
for (const lang of cfg.languages) {
  renderLanguage = lang;
  cfg.platforms = {
    ios: { status: 'available', version: '1.0.0', storeUrl: validUrls.ios },
    android: { status: 'beta-testing', version: null, storeUrl: validUrls.android }
  };
  cfg.releases = [{ platform: 'ios', version: '1.0.0', date: '2026-12-26', changes: {
    en: ['<b>Plain text change</b>'], de: ['Änderung als Text'], tr: ['Metin değişikliği']
  } }];
  release.render();
  assert.equal(platformNodes[0].children.find(node => node.tagName === 'a').textContent, locales[lang].release.download.ios);
  assert(!platformNodes[1].children.some(node => node.tagName === 'a'), 'Beta has no download link');
  assert(platformNodes[1].children[0].textContent.includes(locales[lang].release.statuses['beta-testing']));
  assert.equal(notesNode.children.length, 1);
  const [heading, time, list] = notesNode.children[0].children;
  assert.equal(heading.textContent, 'iOS — 1.0.0');
  assert.equal(time.dateTime, '2026-12-26');
  assert.equal(time.textContent, new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-12-26')));
  assert.equal(list.children[0].textContent, cfg.releases[0].changes[lang][0]);
  assert.equal(list.children[0].children.length, 0, 'Changelog markup stays plain text');
  assert(emptyNode.hidden);
  cfg.platforms.ios.status = 'coming-soon';
  cfg.platforms.android.status = 'available';
  cfg.platforms.android.version = '2.0.0';
  release.render();
  assert(!platformNodes[0].children.some(node => node.tagName === 'a'), 'Status changes remove old links');
  assert.equal(platformNodes[1].children.find(node => node.tagName === 'a').textContent, locales[lang].release.download.android);
  cfg.platforms.android.storeUrl = 'javascript:alert(1)';
  cfg.releases = [];
  release.render();
  assert(!platformNodes[1].children.some(node => node.tagName === 'a'), 'Invalid URL removes old links');
  assert.equal(notesNode.children.length, 0);
  assert.equal(emptyNode.hidden, false);
}
cfg.platforms = productionPlatforms;
cfg.releases = productionHistory;

// Parse HTML with the standard library, including fragments in cross-page links.
const pages = JSON.parse(execFileSync('python3', [path.join(root, 'scripts/inspect_html.py')], { cwd: root, encoding: 'utf8' }));
for (const [file, page] of Object.entries(pages)) {
  assert.equal(page.h1, 1, `${file} needs one h1`);
  assert(page.viewport, `${file} viewport`);
  assert(page.main, `${file} main landmark`);
  assert.equal(new Set(page.ids).size, page.ids.length, `${file} duplicate IDs`);
  for (const key of page.translations) for (const lang of cfg.languages) assert.equal(typeof resolve(locales[lang], key), 'string', `${file}:${lang}:${key}`);
  for (const link of page.links) {
    if (/^(mailto:|https:)/.test(link)) continue;
    assert(!/^[a-z]+:|^\/\//i.test(link), `${file} unsupported link ${link}`);
    assert(!link.startsWith('/'), `${file} project-relative path ${link}`);
    const [target, fragment] = link.split('#');
    const dest = target ? path.normalize(path.join(path.dirname(file), target.split('?')[0])) : file;
    assert(fs.existsSync(path.join(root, dest)), `${file} missing ${link}`);
    if (fragment) assert(pages[dest]?.ids.includes(decodeURIComponent(fragment)), `${file} missing fragment ${link}`);
    assert(link !== '#', `${file} placeholder link`);
  }
}
console.log(`Validated ${Object.keys(pages).length} pages, 3 locales, release data, SemVer/dates, internal links/assets, store gating and localized rendering.`);
