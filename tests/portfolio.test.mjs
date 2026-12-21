import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PARENT = path.dirname(ROOT);
const PROJECT_IDS = ['nearby', 'fuyao', 'mall'];
const read = (relative) => fs.readFileSync(path.join(ROOT, relative), 'utf8');
const exists = (relative) => fs.existsSync(path.join(ROOT, relative));

function loadData() {
  const sandbox = { window: {} };
  vm.runInNewContext(read('assets/js/projects-data.js'), sandbox, { filename: 'projects-data.js' });
  // Round-trip through JSON so arrays/objects come from this realm for deepStrictEqual.
  return JSON.parse(JSON.stringify(sandbox.window.PORTFOLIO_DATA));
}

function findBrowser() {
  const candidates = [
    process.env.PORTFOLIO_BROWSER,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error('No Chromium browser found. Set PORTFOLIO_BROWSER to chrome.exe or msedge.exe.');
  return found;
}

let browser;
let server;
let baseUrl;
let fileUrl;

before(async () => {
  server = http.createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      const target = path.resolve(PARENT, pathname.replace(/^\/+/, ''));
      if (target !== PARENT && !target.startsWith(PARENT + path.sep)) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }
      let file = target;
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      const mime = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.json': 'application/json; charset=utf-8',
      }[path.extname(file).toLowerCase()] || 'application/octet-stream';
      response.writeHead(200, { 'content-type': mime });
      fs.createReadStream(file).pipe(response);
    } catch {
      response.writeHead(500);
      response.end('Server error');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}/${encodeURIComponent(path.basename(ROOT))}/index.html`;
  fileUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
  browser = await chromium.launch({ headless: true, executablePath: findBrowser() });
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server?.close(resolve));
});

test('required static files exist', () => {
  for (const file of [
    'index.html',
    'assets/css/style.css',
    'assets/js/projects-data.js',
    'assets/js/app.js',
    'assets/favicon.svg',
  ]) {
    assert.ok(exists(file), `Missing ${file}`);
  }
});

test('project data matches the approved structure and copy', () => {
  const data = loadData();
  assert.ok(data, 'window.PORTFOLIO_DATA must exist');
  assert.equal(data.brand.title, '项目作品集');
  assert.deepEqual(data.projects.map((project) => project.id), PROJECT_IDS);
  assert.deepEqual(data.projects.map((project) => project.index), ['01', '02', '03']);

  for (const project of data.projects) {
    for (const field of ['title', 'role', 'category', 'headline', 'overview']) {
      assert.ok(typeof project[field] === 'string' && project[field].trim().length > 0, `${project.id}.${field}`);
    }
    assert.ok(project.facts.length >= 3, `${project.id} facts`);
    assert.equal(project.responsibilities.length, 4, `${project.id} responsibilities`);
    assert.equal(project.modules.length, 4, `${project.id} modules`);
    assert.ok(project.stack.length >= 3, `${project.id} stack groups`);
    assert.ok(project.modules.every((item) => item.no && item.title && item.detail), `${project.id} module fields`);
    assert.ok(project.responsibilities.every((item) => item.title && item.detail), `${project.id} responsibility fields`);
    assert.ok(project.stack.every((group) => group.label && group.items.length > 0), `${project.id} stack fields`);
    assert.deepEqual(project.media.screenshots, [], `${project.id} screenshots start empty`);
    assert.equal(project.media.video, null, `${project.id} video starts empty`);
  }

  const [nearby, fuyao, mall] = data.projects;
  assert.equal(nearby.title, '附近的人');
  assert.equal(nearby.role, '后端开发');
  assert.equal(fuyao.title, '扶摇咨询');
  assert.match(fuyao.role, /前后端开发/);
  assert.match(fuyao.role, /二次开发/);
  assert.equal(mall.title, '商城项目');
  assert.equal(mall.role, '前端开发');
  assert.match(mall.overview, /商城/);
  assert.match(mall.modules[2].title, /直播/);
});

test('fuyao includes a populated before/after H5 comparison with real screenshot files', () => {
  const fuyao = loadData().projects.find((project) => project.id === 'fuyao');
  const compare = fuyao.beforeAfter;
  assert.ok(compare, 'fuyao.beforeAfter must exist');
  assert.equal(compare.before.label, '改造前');
  assert.equal(compare.after.label, '改造后');
  assert.equal(compare.points.length, 3);
  assert.equal(compare.stats.length, 3);
  assert.ok(compare.summary.length > 50, 'comparison summary should explain the redesign');
  for (const [key, suffix] of [['before', 'before'], ['after', 'after']]) {
    const item = compare[key];
    assert.equal(item.src, `./assets/media/fuyao/h5-${suffix}.png`);
    assert.ok(item.alt.length > 20, `${key} alt text`);
    assert.ok(item.caption.length > 4, `${key} caption`);
    assert.equal(item.width, 780);
    assert.equal(item.height, 1688);
    const file = path.join(ROOT, item.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), `Missing comparison image ${file}`);
    assert.ok(fs.statSync(file).size > 500000, `Comparison image too small: ${file}`);
  }
});

test('site is self-contained, relative, and contains no project secrets', () => {
  const files = ['index.html', 'assets/css/style.css', 'assets/js/projects-data.js', 'assets/js/app.js'];
  for (const file of files) {
    const text = read(file);
    assert.ok(!/(?:src|href)\s*=\s*["']https?:\/\//i.test(text), `${file} must not load external resources`);
    assert.ok(!/url\(\s*["']?https?:\/\//i.test(text), `${file} must not embed external CSS URLs`);
    assert.ok(!/["'(]\/assets\//.test(text), `${file} must use relative asset paths`);
  }

  const allText = files.map(read).join('\n');
  for (const forbidden of ['SDKAppID', 'appKey', 'fuyaoapp.cn', '39.107.245.42', 'gitee.com', 'app.fuyao.com']) {
    assert.ok(!allText.includes(forbidden), `Sensitive or deployment-only text leaked: ${forbidden}`);
  }

  const html = read('index.html');
  assert.match(html, /<meta[^>]+name="viewport"/i);
  assert.match(html, /lang="zh-CN"/);
  assert.match(html, /<noscript>/i);
  assert.ok(!html.includes('onclick='), 'no inline event handlers');
});

test('phone: tabs, hash routing, reload, back, placeholders, keyboard and overflow', async () => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const pageErrors = [];
  const externalRequests = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('request', (request) => {
    if (!/^(http:\/\/127\.0\.0\.1:|file:|data:)/.test(request.url())) externalRequests.push(request.url());
  });

  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.waitForSelector('#project-panel h1');

  assert.equal(await page.locator('#project-panel h1').innerText(), '附近的人');
  assert.equal(await page.title(), '附近的人 · 项目作品集');
  assert.equal(await page.locator('.project-tab').count(), 3);
  assert.equal(await page.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'nearby');
  assert.equal(await page.locator('.project-tab[data-project="nearby"]').getAttribute('aria-current'), 'page');
  assert.ok((await page.locator('.project-tab[data-project="nearby"]').boundingBox()).height >= 44);
  assert.equal(await page.locator('.shot-placeholder').count(), 3);
  assert.equal(await page.locator('.video-placeholder').count(), 1);
  assert.equal(await page.locator('#project-panel img, #project-panel video').count(), 0);
  assert.equal(await page.locator('.module-card').count(), 4);
  assert.equal(await page.locator('.responsibility-item').count(), 4);
  assert.equal(await page.locator('nav[aria-label="项目切换"]').count(), 1);
  assert.equal(await page.locator('.project-tab[data-project="nearby"]').getAttribute('href'), '#nearby');

  const overflowAt = async () =>
    page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
  let overflow = await overflowAt();
  assert.ok(overflow.scrollWidth <= overflow.width, `phone overflow ${JSON.stringify(overflow)}`);

  const accentBefore = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
  );
  assert.ok(accentBefore.length > 0, 'accent token should be defined');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  assert.ok((await page.evaluate(() => window.scrollY)) > 100, 'precondition: page can scroll');
  await page.locator('.project-tab[data-project="fuyao"]').click();
  await page.waitForFunction(
    () => location.hash === '#fuyao' && document.querySelector('#project-panel h1')?.textContent === '扶摇咨询',
  );
  assert.equal(await page.title(), '扶摇咨询 · 项目作品集');
  assert.equal(await page.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'fuyao');
  assert.equal(await page.locator('.project-tab[aria-current="page"]').count(), 1);
  assert.equal(await page.locator('html').getAttribute('data-project'), 'fuyao');
  const accentAfter = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
  );
  assert.notEqual(accentAfter, accentBefore, 'accent colour should follow the active project');
  assert.equal(await page.evaluate(() => window.scrollY), 0, 'switching project scrolls to top');
  assert.equal(await page.locator('.shot-placeholder').count(), 3);
  assert.equal(await page.locator('.video-placeholder').count(), 1);

  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#project-panel h1');
  assert.equal(await page.locator('#project-panel h1').innerText(), '扶摇咨询');
  assert.equal(await page.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'fuyao');

  await page.goBack();
  await page.waitForFunction(
    () => document.querySelector('#project-panel h1')?.textContent === '附近的人',
  );
  assert.equal(new URL(page.url()).hash, '#nearby');
  assert.equal(await page.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'nearby');

  // Keyboard: activate + focus with ArrowRight / End / Home / ArrowLeft.
  await page.locator('.project-tab[data-project="nearby"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(
    () =>
      location.hash === '#fuyao' &&
      document.activeElement?.dataset?.project === 'fuyao' &&
      document.querySelector('.project-tab[aria-current="page"]')?.dataset.project === 'fuyao',
  );
  assert.equal(await page.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'fuyao');
  await page.keyboard.press('End');
  await page.waitForFunction(
    () =>
      location.hash === '#mall' &&
      document.activeElement?.dataset?.project === 'mall' &&
      document.querySelector('.project-tab[aria-current="page"]')?.dataset.project === 'mall',
  );
  assert.equal(await page.locator('#project-panel h1').innerText(), '商城项目');
  await page.keyboard.press('Home');
  await page.waitForFunction(
    () =>
      location.hash === '#nearby' &&
      document.activeElement?.dataset?.project === 'nearby' &&
      document.querySelector('.project-tab[aria-current="page"]')?.dataset.project === 'nearby',
  );
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(
    () =>
      location.hash === '#mall' &&
      document.activeElement?.dataset?.project === 'mall' &&
      document.querySelector('.project-tab[aria-current="page"]')?.dataset.project === 'mall',
  );

  // Next-project link wraps from mall back to nearby.
  await page.locator('.next-project').click();
  await page.waitForFunction(
    () => location.hash === '#nearby' && document.querySelector('#project-panel h1')?.textContent === '附近的人',
  );

  assert.deepEqual(pageErrors, [], 'no uncaught page errors');
  assert.deepEqual(externalRequests, [], 'no external requests');

  // Fresh page: deep link and invalid hash fallback.
  const deep = await context.newPage();
  await deep.goto(`${baseUrl}#fuyao`, { waitUntil: 'load' });
  await deep.waitForSelector('#project-panel h1');
  assert.equal(await deep.locator('#project-panel h1').innerText(), '扶摇咨询');

  const mall = await context.newPage();
  await mall.goto(`${baseUrl}#mall`, { waitUntil: 'load' });
  await mall.waitForSelector('#project-panel h1');
  assert.equal(await mall.locator('#project-panel h1').innerText(), '商城项目');
  assert.equal(await mall.locator('.project-tab[aria-current="page"]').getAttribute('data-project'), 'mall');

  const invalid = await context.newPage();
  await invalid.goto(`${baseUrl}#not-a-project`, { waitUntil: 'load' });
  await invalid.waitForSelector('#project-panel h1');
  assert.equal(await invalid.locator('#project-panel h1').innerText(), '附近的人');
  assert.equal(await invalid.evaluate(() => location.hash), '#nearby');

  await context.close();
});

test('responsive: phone / tablet / desktop widths, no overflow, column counts', async () => {
  const cases = [
    { width: 375, height: 812, columns: 1, heroColumns: 1 },
    { width: 768, height: 1024, columns: 2, heroColumns: 1 },
    { width: 1440, height: 900, columns: 2, heroColumns: 2 },
  ];
  for (const item of cases) {
    const context = await browser.newContext({ viewport: { width: item.width, height: item.height } });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'load' });
    await page.waitForSelector('#project-panel h1');

    const metrics = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      moduleColumns: getComputedStyle(document.querySelector('.module-grid')).gridTemplateColumns.split(' ').filter(Boolean).length,
      heroColumns: getComputedStyle(document.querySelector('.project-hero')).gridTemplateColumns.split(' ').filter(Boolean).length,
    }));
    assert.ok(metrics.scrollWidth <= metrics.width, `overflow at ${item.width}: ${JSON.stringify(metrics)}`);
    assert.equal(metrics.moduleColumns, item.columns, `module columns at ${item.width}`);
    assert.equal(metrics.heroColumns, item.heroColumns, `hero columns at ${item.width}`);

    for (const id of PROJECT_IDS) {
      await page.locator(`.project-tab[data-project="${id}"]`).click();
      await page.waitForFunction(
        (expectedId) => document.querySelector('.project-tab[aria-current="page"]')?.dataset.project === expectedId,
        id,
      );
      const after = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      }));
      assert.ok(after.scrollWidth <= after.width, `overflow for ${id} at ${item.width}: ${JSON.stringify(after)}`);
    }
    await context.close();
  }
});

test('fuyao page renders the two real before/after screenshots with captions and notes', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${baseUrl}#fuyao`, { waitUntil: 'load' });
  await page.waitForSelector('.compare-card img');
  assert.equal(await page.locator('.compare-card').count(), 2);
  assert.deepEqual(await page.locator('.compare-label').allInnerTexts(), ['改造前', '改造后']);
  await page.locator('.compare-grid').scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.compare-card img')].every((image) => image.complete && image.naturalWidth > 0),
  );
  const dimensions = await page.locator('.compare-card img').evaluateAll((images) =>
    images.map((image) => [image.naturalWidth, image.naturalHeight]),
  );
  assert.deepEqual(dimensions, [[780, 1688], [780, 1688]]);
  assert.match(await page.locator('.compare-caption').first().innerText(), /原版快照/);
  assert.match(await page.locator('.compare-caption').last().innerText(), /当前线上/);
  assert.equal(await page.locator('.compare-point').count(), 3);
  assert.equal(await page.locator('.compare-stat').count(), 3);
  assert.match(await page.locator('.compare-summary').innerText(), /首单免费/);
  assert.match(await page.locator('.compare-summary').innerText(), /本机号码一键登录/);
  assert.match(await page.locator('.compare-summary').innerText(), /原有的十年运势入口/);
  assert.match(await page.locator('.compare-points').innerText(), /品牌与登录/);
  assert.match(await page.locator('.compare-points').innerText(), /通用分类入口/);
  assert.match(await page.locator('.compare-points').innerText(), /61 增至 65/);
  assert.equal(await page.locator('.project-section--compare .section-heading h2').innerText(), '改造前后');
  const overflow = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  }));
  assert.ok(overflow.scrollWidth <= overflow.width, `overflow after comparison render: ${JSON.stringify(overflow)}`);
  await context.close();
});

test('media slots render real images/video once data paths are provided', async () => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    let value;
    Object.defineProperty(window, 'PORTFOLIO_DATA', {
      configurable: true,
      get() {
        return value;
      },
      set(next) {
        const nearby = next.projects.find((project) => project.id === 'nearby');
        const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
        nearby.media.screenshots = [
          { src: pixel, alt: '附近列表示意', caption: '附近列表' },
          { src: pixel, alt: '聊天界面示意' },
        ];
        nearby.media.video = {
          src: 'data:video/mp4;base64,AAAA',
          poster: pixel,
          caption: '功能演示',
        };
        value = next;
      },
    });
  });
  await page.goto(baseUrl, { waitUntil: 'load' });
  await page.waitForSelector('#project-panel h1');
  assert.equal(await page.locator('.shot-grid > *').count(), 3);
  assert.equal(await page.locator('.shot-card img').count(), 2);
  assert.equal(await page.locator('.shot-placeholder').count(), 1);
  assert.equal(await page.locator('.shot-card img').first().getAttribute('alt'), '附近列表示意');
  assert.equal(await page.locator('.shot-caption').first().innerText(), '附近列表');
  assert.equal(await page.locator('.video-card video').count(), 1);
  assert.equal(await page.locator('.video-caption').innerText(), '功能演示');
  assert.equal(await page.locator('.video-placeholder').count(), 0);
  await context.close();
});

test('file:// preview works without fetch or external requests', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('request', (request) => {
    if (!/^(file:|data:)/.test(request.url())) external.push(request.url());
  });
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForSelector('#project-panel h1');
  assert.equal(await page.locator('#project-panel h1').innerText(), '附近的人');
  await page.locator('.project-tab[data-project="mall"]').click();
  await page.waitForFunction(() => document.querySelector('#project-panel h1')?.textContent === '商城项目');
  assert.equal(new URL(page.url()).hash, '#mall');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await context.close();
});
