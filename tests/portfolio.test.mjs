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
        '.webp': 'image/webp',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.mp4': 'video/mp4',
      }[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const size = fs.statSync(file).size;
      const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range || '');
      if (range) {
        const start = range[1] ? Number(range[1]) : 0;
        const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
        response.writeHead(206, {
          'content-type': mime,
          'accept-ranges': 'bytes',
          'content-range': `bytes ${start}-${end}/${size}`,
          'content-length': end - start + 1,
        });
        fs.createReadStream(file, { start, end }).pipe(response);
        return;
      }
      response.writeHead(200, { 'content-type': mime, 'accept-ranges': 'bytes', 'content-length': size });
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
    assert.equal(project.media.screenshots.length, 3, `${project.id} demo screenshots are populated`);
    assert.ok(project.media.video && project.media.video.src, `${project.id} demo video is populated`);
  }

  const [nearby, fuyao, mall] = data.projects;
  assert.equal(nearby.title, '附近的人');
  assert.equal(nearby.role, '后端开发');
  assert.equal(nearby.facts[1].value, '后端开发');
  assert.equal(fuyao.title, '扶摇咨询');
  assert.match(fuyao.role, /前后端开发/);
  assert.match(fuyao.role, /二次开发/);
  assert.equal(mall.title, '商城项目');
  assert.equal(mall.role, '前端开发');
  assert.equal(mall.facts[1].value, '前端开发');
  assert.match(mall.overview, /商城/);
  assert.match(mall.modules[2].title, /直播/);

  for (const project of [nearby, mall]) {
    const text = JSON.stringify(project);
    for (const phrase of ['独立完成', '一个人', '一人独立', '由我一人', '全量，一人']) {
      assert.ok(!text.includes(phrase), `${project.id} should show responsibility scope without self-promotional wording: ${phrase}`);
    }
  }
  const nearbyScope = JSON.stringify([nearby.overview, nearby.facts, nearby.responsibilities]);
  for (const keyword of ['ThinkPHP 8', 'Workerman', 'Redis GEO', 'JWT', '阿里云 OSS', '腾讯地图', 'BuildAdmin', 'think-queue']) {
    assert.ok(nearbyScope.includes(keyword), `nearby backend duties should cover ${keyword}`);
  }
  const mallScope = JSON.stringify([mall.overview, mall.responsibilities]);
  for (const keyword of ['商品', '订单', '支付', '社区', '直播', '腾讯云 IM', 'Vuex', 'App', 'H5', '售后', '商家']) {
    assert.ok(mallScope.includes(keyword), `mall frontend duties should cover ${keyword}`);
  }
});

test('fuyao includes five populated before/after H5 cases with real screenshot files', () => {
  const fuyao = loadData().projects.find((project) => project.id === 'fuyao');
  const compare = fuyao.beforeAfter;
  assert.ok(compare, 'fuyao.beforeAfter must exist');
  assert.deepEqual(compare.cases.map((item) => item.id), ['home', 'master', 'recharge', 'first-order', 'followup']);
  assert.equal(compare.cases.length, 5);
  assert.equal(compare.alsoChanged.length, 4, 'changes without screenshots are described in text');
  assert.equal(compare.stats.length, 3);
  const imageSources = new Set();
  for (const item of compare.cases) {
    assert.ok(item.title && item.tag && item.lead, `${item.id} heading fields`);
    assert.ok(item.summary.length > 45, `${item.id} summary should explain the change`);
    assert.ok(item.before.label === '改造前' && item.after.label === '改造后', `${item.id} labels`);
    assert.equal(Object.prototype.hasOwnProperty.call(item.before, 'caption'), false, `${item.id} before must not show a dated caption`);
    assert.equal(Object.prototype.hasOwnProperty.call(item.after, 'caption'), false, `${item.id} after must not show a dated caption`);
    for (const [key, side] of [['before', item.before], ['after', item.after]]) {
      assert.match(side.src, /^\.\/assets\/media\/fuyao\/h5\/\d{2}-[a-z-]+\.webp$/);
      assert.ok(side.alt.length > 20, `${item.id} ${key} alt text`);
      assert.equal(side.width, 780);
      assert.ok(imageSources.add(side.src), `Duplicate comparison image ${side.src}`);
      const file = path.join(ROOT, side.src.replace(/^\.\//, ''));
      assert.ok(fs.existsSync(file), `Missing comparison image ${file}`);
      const size = fs.statSync(file).size;
      assert.ok(size > 20000, `Comparison image too small: ${file}`);
      assert.ok(size < 120000, `Comparison image still too heavy: ${file} (${size} bytes)`);
      const bytes = fs.readFileSync(file);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', `${file} must be WebP`);
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', `${file} must be WebP`);
    }
  }
  assert.equal(imageSources.size, 10);
  assert.equal(Object.prototype.hasOwnProperty.call(compare, 'footnote'), false, 'comparison footnote is intentionally removed');
  assert.ok(!/\b20\d{2}-\d{2}-\d{2}\b/.test(JSON.stringify(compare)), 'comparison copy must not expose specific dates');
  const totalBytes = [...imageSources].reduce((total, src) => total + fs.statSync(path.join(ROOT, src.replace(/^\.\//, ''))).size, 0);
  assert.ok(totalBytes < 700000, `all comparison images should stay under 700 KB (got ${totalBytes})`);
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'assets/media/fuyao/h5')).filter((name) => !name.endsWith('.webp')), []);
  assert.equal(compare.cases.filter((item) => item.tag === '新增能力').length, 2);
});

test('fuyao demo section has three real screenshots and the supplied portrait video', () => {
  const fuyao = loadData().projects.find((project) => project.id === 'fuyao');
  const media = fuyao.media;
  assert.equal(media.screenshots.length, 3);
  assert.deepEqual(media.screenshots.map((shot) => shot.caption), ['梦境解析', '手相预测', '心理图谱']);
  assert.deepEqual(media.screenshots.map((shot) => shot.src), [
    './assets/media/fuyao/demo/01-dream.webp',
    './assets/media/fuyao/demo/02-shouxiang.webp',
    './assets/media/fuyao/demo/03-report.webp',
  ]);
  for (const shot of media.screenshots) {
    assert.equal(shot.width, 780);
    assert.equal(shot.height, 1688);
    assert.ok(shot.alt.length > 30, `${shot.caption} needs descriptive alt text`);
    const file = path.join(ROOT, shot.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), `Missing demo screenshot ${file}`);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length > 20000 && bytes.length < 60000, `Demo screenshot should stay light: ${file}`);
  }

  const video = media.video;
  assert.equal(video.src, './assets/media/fuyao/demo/demo-480.mp4');
  assert.equal(video.poster, './assets/media/fuyao/demo/demo-poster.webp');
  assert.equal(video.type, 'video/mp4');
  assert.equal(video.orientation, 'portrait');
  assert.equal(video.width, 480);
  assert.equal(video.height, 984);
  assert.ok(video.caption.length > 3);
  const videoFile = path.join(ROOT, video.src.replace(/^\.\//, ''));
  const posterFile = path.join(ROOT, video.poster.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(videoFile), 'Missing demo video');
  assert.ok(fs.existsSync(posterFile), 'Missing demo video poster');
  const videoBytes = fs.readFileSync(videoFile);
  assert.equal(videoBytes.toString('ascii', 4, 8), 'ftyp', 'demo video is an MP4 container');
  assert.ok(videoBytes.length > 500000 && videoBytes.length < 1000000, 'fuyao demo video should stay below 1 MB');
  const posterBytes = fs.readFileSync(posterFile);
  assert.equal(posterBytes.toString('ascii', 8, 12), 'WEBP');
  assert.ok(posterBytes.length > 1000);
});

test('nearby demo section has three real screenshots and the supplied portrait video', () => {
  const nearby = loadData().projects.find((project) => project.id === 'nearby');
  const media = nearby.media;
  assert.equal(media.screenshots.length, 3);
  assert.deepEqual(media.screenshots.map((shot) => shot.caption), ['附近 · 列表与筛选', '消息 · 会话列表', '我的 · 账号与设置']);
  assert.deepEqual(media.screenshots.map((shot) => shot.src), [
    './assets/media/nearby/demo/01-nearby.webp',
    './assets/media/nearby/demo/02-messages.webp',
    './assets/media/nearby/demo/03-profile.webp',
  ]);
  assert.deepEqual(media.screenshots.map((shot) => [shot.width, shot.height]), [[780, 1542], [780, 1544], [780, 1538]]);
  for (const shot of media.screenshots) {
    assert.ok(shot.alt.length > 30, `${shot.caption} needs descriptive alt text`);
    const file = path.join(ROOT, shot.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), `Missing nearby demo screenshot ${file}`);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length > 10000 && bytes.length < 60000, `Nearby demo screenshot should stay light: ${file}`);
  }

  const video = media.video;
  assert.equal(video.src, './assets/media/nearby/demo/demo-480.mp4');
  assert.equal(video.poster, './assets/media/nearby/demo/demo-poster.webp');
  assert.equal(video.type, 'video/mp4');
  assert.equal(video.orientation, 'portrait');
  assert.equal(video.width, 480);
  assert.equal(video.height, 984);
  assert.ok(video.caption.length > 3);
  const videoFile = path.join(ROOT, video.src.replace(/^\.\//, ''));
  const posterFile = path.join(ROOT, video.poster.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(videoFile), 'Missing nearby demo video');
  assert.ok(fs.existsSync(posterFile), 'Missing nearby demo poster');
  const videoBytes = fs.readFileSync(videoFile);
  assert.equal(videoBytes.toString('ascii', 4, 8), 'ftyp', 'nearby video is an MP4 container');
  assert.ok(videoBytes.length > 500000 && videoBytes.length < 1000000, 'nearby demo video should stay below 1 MB');
  const posterBytes = fs.readFileSync(posterFile);
  assert.equal(posterBytes.toString('ascii', 8, 12), 'WEBP');
  assert.ok(posterBytes.length > 5000);
});

test('mall demo section has three real screenshots and the supplied portrait video', () => {
  const mall = loadData().projects.find((project) => project.id === 'mall');
  const media = mall.media;
  assert.equal(media.screenshots.length, 3);
  assert.deepEqual(media.screenshots.map((shot) => shot.caption), ['首页 · 推荐与活动入口', '商品详情 · 购买入口', '我的 · 会员与个人中心']);
  assert.deepEqual(media.screenshots.map((shot) => shot.src), [
    './assets/media/mall/demo/01-home.webp',
    './assets/media/mall/demo/02-product.webp',
    './assets/media/mall/demo/03-my.webp',
  ]);
  assert.deepEqual(media.screenshots.map((shot) => [shot.width, shot.height]), [[780, 1544], [780, 1544], [780, 1546]]);
  for (const shot of media.screenshots) {
    assert.ok(shot.alt.length > 30, `${shot.caption} needs descriptive alt text`);
    const file = path.join(ROOT, shot.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(file), `Missing mall demo screenshot ${file}`);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length > 10000 && bytes.length < 100000, `Mall demo screenshot should stay light: ${file}`);
  }

  const video = media.video;
  assert.equal(video.src, './assets/media/mall/demo/demo-480.mp4');
  assert.equal(video.poster, './assets/media/mall/demo/demo-poster.webp');
  assert.equal(video.type, 'video/mp4');
  assert.equal(video.orientation, 'portrait');
  assert.equal(video.width, 480);
  assert.equal(video.height, 984);
  assert.ok(video.caption.length > 3);
  const videoFile = path.join(ROOT, video.src.replace(/^\.\//, ''));
  const posterFile = path.join(ROOT, video.poster.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(videoFile), 'Missing mall demo video');
  assert.ok(fs.existsSync(posterFile), 'Missing mall demo poster');
  const videoBytes = fs.readFileSync(videoFile);
  assert.equal(videoBytes.toString('ascii', 4, 8), 'ftyp', 'mall video is an MP4 container');
  assert.ok(videoBytes.length > 1500000 && videoBytes.length < 3000000, 'mall demo video should stay below 3 MB');
  const posterBytes = fs.readFileSync(posterFile);
  assert.equal(posterBytes.toString('ascii', 8, 12), 'WEBP');
  assert.ok(posterBytes.length > 5000);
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
  assert.equal(await page.locator('.shot-placeholder').count(), 0);
  assert.equal(await page.locator('.video-placeholder').count(), 0);
  assert.equal(await page.locator('.shot-card img').count(), 3);
  assert.equal(await page.locator('.video-card video').count(), 1);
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
  assert.equal(await page.locator('.shot-placeholder').count(), 0);
  assert.equal(await page.locator('.video-placeholder').count(), 0);
  assert.equal(await page.locator('.shot-card img').count(), 3);
  assert.equal(await page.locator('.video-card video').count(), 1);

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

test('fuyao page renders five switchable before/after cases, real screenshots and text-only changes', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${baseUrl}#fuyao`, { waitUntil: 'load' });
  await page.waitForSelector('.compare-card img');
  const cases = loadData().projects.find((project) => project.id === 'fuyao').beforeAfter.cases;
  assert.equal(await page.locator('[role="tab"]').count(), 5);
  assert.equal(await page.locator('.compare-card').count(), 10);
  assert.equal(await page.locator('.compare-case:not([hidden])').count(), 1);
  assert.equal(await page.locator('.compare-tab[aria-selected="true"]').getAttribute('data-compare-tab'), 'home');
  assert.equal(await page.locator('.compare-card img[loading="eager"]').count(), 10, 'all screenshots should start loading up front');
  assert.equal(await page.locator('.compare-card img[fetchpriority="high"]').count(), 2, 'first pair gets priority');
  assert.equal(await page.locator('.compare-card img[fetchpriority="low"]').count(), 8, 'remaining pairs get lower priority');
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.compare-card img')].every((image) => image.complete && image.naturalWidth > 0),
  );

  for (const item of cases) {
    await page.locator(`[data-compare-tab="${item.id}"]`).click();
    assert.equal(await page.locator('.compare-case:not([hidden])').count(), 1, `${item.id} only one visible panel`);
    assert.equal(await page.locator(`[data-compare-panel="${item.id}"]`).isVisible(), true, `${item.id} visible`);
    assert.equal(await page.locator('.compare-case:not([hidden]) .compare-case-title').innerText(), item.title);
    assert.equal(await page.locator(`[data-compare-tab="${item.id}"]`).getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('.compare-tab[aria-selected="true"]').count(), 1);
    assert.deepEqual(await page.locator('.compare-case:not([hidden]) .compare-label').allInnerTexts(), ['改造前', '改造后']);
    const panel = page.locator('.compare-case:not([hidden])');
    assert.equal(await panel.locator('.compare-caption').count(), 0, `${item.id} should not show date captions`);
    await panel.locator('.compare-grid').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const visiblePanel = document.querySelector('.compare-case:not([hidden])');
      return [...visiblePanel.querySelectorAll('.compare-card img')].every((image) => image.complete && image.naturalWidth > 0);
    });
    const dimensions = await panel.locator('.compare-card img').evaluateAll((images) =>
      images.map((image) => [image.naturalWidth, image.naturalHeight]),
    );
    assert.deepEqual(dimensions, [[item.before.width, item.before.height], [item.after.width, item.after.height]]);
    assert.equal(await panel.locator('.compare-summary').innerText(), item.summary);
  }

  assert.equal(await page.locator('.compare-more-item').count(), 4);
  assert.match(await page.locator('.compare-more').innerText(), /IM 底层迁移/);
  assert.match(await page.locator('.compare-more').innerText(), /直播连麦记录/);
  assert.equal(await page.locator('.compare-more img').count(), 0, 'text-only changes must not add screenshots');
  assert.equal(await page.locator('.compare-stat').count(), 3);
  assert.equal(await page.locator('.compare-footnote').count(), 0, 'footnote is intentionally removed');
  assert.ok(!/\b20\d{2}-\d{2}-\d{2}\b/.test(await page.locator('.project-section--compare').innerText()), 'no specific dates in comparison section');
  assert.equal(await page.locator('.project-section--compare .section-heading h2').innerText(), '改造前后');
  await page.locator('[data-compare-tab="home"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('.compare-tab[aria-selected="true"]').getAttribute('data-compare-tab'), 'master');
  await page.keyboard.press('End');
  assert.equal(await page.locator('.compare-case:not([hidden]) .compare-case-title').innerText(), '10 次追问');
  const overflow = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  }));
  assert.ok(overflow.scrollWidth <= overflow.width, `overflow after comparison render: ${JSON.stringify(overflow)}`);
  await context.close();
});

test('fuyao demo section renders three portrait screenshots and a playable portrait video', async () => {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}#fuyao`, { waitUntil: 'load' });
    await page.waitForSelector('.shot-card img');
    assert.equal(await page.locator('.shot-placeholder').count(), 0, 'demo screenshot placeholders are filled');
    assert.equal(await page.locator('.video-placeholder').count(), 0, 'demo video placeholder is filled');
    assert.equal(await page.locator('.shot-card img').count(), 3);
    assert.deepEqual(await page.locator('.shot-caption').allInnerTexts(), ['梦境解析', '手相预测', '心理图谱']);
    await page.locator('.shot-grid').scrollIntoViewIfNeeded();
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.shot-card img')].every((image) => image.complete && image.naturalWidth > 0),
    );
    const dimensions = await page.locator('.shot-card img').evaluateAll((images) =>
      images.map((image) => [image.naturalWidth, image.naturalHeight]),
    );
    assert.deepEqual(dimensions, [[780, 1688], [780, 1688], [780, 1688]]);
    const shotBox = await page.locator('.shot-card img').first().boundingBox();
    assert.ok(Math.abs(shotBox.width / shotBox.height - 780 / 1688) < 0.02, 'screenshots show in full portrait, not cropped');
    if (width === 1440) {
      const columns = await page.locator('.shot-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
      assert.equal(columns, 3, 'three demo screenshots sit side by side on desktop');
    }

    const video = page.locator('.video-card video');
    assert.equal(await video.count(), 1);
    assert.equal(await video.getAttribute('preload'), 'none', 'video downloads are deferred until play');
    assert.equal(await page.locator('.video-card--portrait').count(), 1, 'portrait video gets a centered mobile-shaped frame');
    assert.equal(await video.getAttribute('poster'), './assets/media/fuyao/demo/demo-poster.webp');
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((player) => player.load());
    await page.waitForFunction(() => {
      const player = document.querySelector('.video-card video');
      return player.readyState >= 1 && player.videoWidth > 0;
    }, null, { timeout: 20000 });
    assert.deepEqual(await video.evaluate((player) => [player.videoWidth, player.videoHeight]), [480, 984]);
    assert.match(await video.evaluate((player) => player.currentSrc), /demo-480\.mp4$/);
    const videoBox = await video.boundingBox();
    assert.ok(videoBox.width <= 371, 'portrait video stays narrow enough to show the full screen recording');
    assert.ok(Math.abs(videoBox.width / videoBox.height - 480 / 984) < 0.03);
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    assert.ok(overflow.scrollWidth <= overflow.width, `overflow after demo media at ${width}: ${JSON.stringify(overflow)}`);
    await context.close();
  }
});

test('nearby demo section renders three portrait screenshots and a playable portrait video', async () => {
  const expectedCaptions = ['附近 · 列表与筛选', '消息 · 会话列表', '我的 · 账号与设置'];
  const expectedDimensions = [[780, 1542], [780, 1544], [780, 1538]];
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}#nearby`, { waitUntil: 'load' });
    await page.waitForSelector('.shot-card img');
    assert.equal(await page.locator('.shot-placeholder').count(), 0, 'nearby demo screenshot placeholders are filled');
    assert.equal(await page.locator('.video-placeholder').count(), 0, 'nearby demo video placeholder is filled');
    assert.equal(await page.locator('.shot-card img').count(), 3);
    assert.deepEqual(await page.locator('.shot-caption').allInnerTexts(), expectedCaptions);
    await page.locator('.shot-grid').scrollIntoViewIfNeeded();
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.shot-card img')].every((image) => image.complete && image.naturalWidth > 0),
    );
    const dimensions = await page.locator('.shot-card img').evaluateAll((images) =>
      images.map((image) => [image.naturalWidth, image.naturalHeight]),
    );
    assert.deepEqual(dimensions, expectedDimensions);
    const shotBox = await page.locator('.shot-card img').first().boundingBox();
    assert.ok(Math.abs(shotBox.width / shotBox.height - 780 / 1542) < 0.02, 'nearby screenshots keep their full portrait ratio');
    if (width === 1440) {
      const columns = await page.locator('.shot-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
      assert.equal(columns, 3, 'three nearby demo screenshots sit side by side on desktop');
    }
    const video = page.locator('.video-card video');
    assert.equal(await video.count(), 1);
    assert.equal(await video.getAttribute('preload'), 'none', 'video downloads are deferred until play');
    assert.equal(await page.locator('.video-card--portrait').count(), 1, 'nearby video uses the centered portrait frame');
    assert.equal(await video.getAttribute('poster'), './assets/media/nearby/demo/demo-poster.webp');
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((player) => player.load());
    await page.waitForFunction(() => {
      const player = document.querySelector('.video-card video');
      return player.readyState >= 1 && player.videoWidth > 0;
    }, null, { timeout: 20000 });
    assert.deepEqual(await video.evaluate((player) => [player.videoWidth, player.videoHeight]), [480, 984]);
    assert.match(await video.evaluate((player) => player.currentSrc), /demo-480\.mp4$/);
    const videoBox = await video.boundingBox();
    assert.ok(videoBox.width <= 371);
    assert.ok(Math.abs(videoBox.width / videoBox.height - 480 / 984) < 0.03);
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    assert.ok(overflow.scrollWidth <= overflow.width, `overflow after nearby demo media at ${width}: ${JSON.stringify(overflow)}`);
    await context.close();
  }
});

test('mall demo section renders three portrait screenshots and a playable portrait video', async () => {
  const expectedCaptions = ['首页 · 推荐与活动入口', '商品详情 · 购买入口', '我的 · 会员与个人中心'];
  const expectedDimensions = [[780, 1544], [780, 1544], [780, 1546]];
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}#mall`, { waitUntil: 'load' });
    await page.waitForSelector('.shot-card img');
    assert.equal(await page.locator('.shot-placeholder').count(), 0, 'mall demo screenshot placeholders are filled');
    assert.equal(await page.locator('.video-placeholder').count(), 0, 'mall demo video placeholder is filled');
    assert.equal(await page.locator('.shot-card img').count(), 3);
    assert.deepEqual(await page.locator('.shot-caption').allInnerTexts(), expectedCaptions);
    await page.locator('.shot-grid').scrollIntoViewIfNeeded();
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.shot-card img')].every((image) => image.complete && image.naturalWidth > 0),
    );
    const dimensions = await page.locator('.shot-card img').evaluateAll((images) =>
      images.map((image) => [image.naturalWidth, image.naturalHeight]),
    );
    assert.deepEqual(dimensions, expectedDimensions);
    const shotBox = await page.locator('.shot-card img').first().boundingBox();
    assert.ok(Math.abs(shotBox.width / shotBox.height - 780 / 1544) < 0.02, 'mall screenshots keep their full portrait ratio');
    if (width === 1440) {
      const columns = await page.locator('.shot-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
      assert.equal(columns, 3, 'three mall demo screenshots sit side by side on desktop');
    }
    const video = page.locator('.video-card video');
    assert.equal(await video.count(), 1);
    assert.equal(await video.getAttribute('preload'), 'none', 'video downloads are deferred until play');
    assert.equal(await page.locator('.video-card--portrait').count(), 1, 'mall video uses the centered portrait frame');
    assert.equal(await video.getAttribute('poster'), './assets/media/mall/demo/demo-poster.webp');
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((player) => player.load());
    await page.waitForFunction(() => {
      const player = document.querySelector('.video-card video');
      return player.readyState >= 1 && player.videoWidth > 0;
    }, null, { timeout: 20000 });
    assert.deepEqual(await video.evaluate((player) => [player.videoWidth, player.videoHeight]), [480, 984]);
    assert.match(await video.evaluate((player) => player.currentSrc), /demo-480\.mp4$/);
    const videoBox = await video.boundingBox();
    assert.ok(videoBox.width <= 371);
    assert.ok(Math.abs(videoBox.width / videoBox.height - 480 / 984) < 0.03);
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    assert.ok(overflow.scrollWidth <= overflow.width, `overflow after mall demo media at ${width}: ${JSON.stringify(overflow)}`);
    await context.close();
  }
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
