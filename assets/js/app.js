/* 项目作品集 · 交互与渲染（无依赖、无 fetch、可在 file:// 直接运行） */
(function () {
  'use strict';

  var root = document.documentElement;
  var panel = document.getElementById('project-panel');
  var main = document.getElementById('main');
  var nav = document.querySelector('.project-nav');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.project-tab'));
  var skipLink = document.querySelector('.skip-link');
  var metaDescription = document.querySelector('meta[name="description"]');
  var data = window.PORTFOLIO_DATA;
  var projects = data && Array.isArray(data.projects) ? data.projects.filter(Boolean) : [];
  var ids = projects.map(function (project) { return project.id; });
  var byId = {};
  projects.forEach(function (project) { byId[project.id] = project; });
  var defaultId = ids.indexOf('nearby') !== -1 ? 'nearby' : ids[0];
  var currentId = null;

  var SHOT_ICON =
    '<svg class="placeholder-svg" viewBox="0 0 56 56" fill="none" aria-hidden="true" focusable="false">' +
    '<rect x="8" y="11" width="40" height="32" rx="4" stroke="currentColor" stroke-width="1.5"/>' +
    '<circle cx="20" cy="22" r="3" stroke="currentColor" stroke-width="1.5"/>' +
    '<path d="M10 38l12-10 9 8 7-6 9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var PLAY_ICON =
    '<svg class="play-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' +
    '<path d="M9.5 7.2l8 4.8-8 4.8V7.2z" fill="currentColor"/>' +
    '</svg>';

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function asList(value) {
    return Array.isArray(value) ? value : [];
  }

  function twoDigits(number) {
    return String(number).padStart(2, '0');
  }

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function sectionHeading(no, title, english) {
    return (
      '<header class="section-heading">' +
        '<div class="section-heading-title">' +
          '<span class="section-no" aria-hidden="true">' + escapeHtml(no) + '</span>' +
          '<h2>' + escapeHtml(title) + '</h2>' +
        '</div>' +
        '<span class="section-en" lang="en">' + escapeHtml(english) + '</span>' +
      '</header>'
    );
  }

  function renderFacts(facts) {
    return asList(facts).map(function (fact) {
      return (
        '<div class="fact-row">' +
          '<dt>' + escapeHtml(fact.label) + '</dt>' +
          '<dd>' + escapeHtml(fact.value) + '</dd>' +
        '</div>'
      );
    }).join('');
  }

  function renderResponsibilities(items) {
    return asList(items).map(function (item, index) {
      return (
        '<li class="responsibility-item">' +
          '<span class="resp-no" aria-hidden="true">' + twoDigits(index + 1) + '</span>' +
          '<div class="resp-body">' +
            '<h3 class="resp-title">' + escapeHtml(item.title) + '</h3>' +
            '<p class="resp-detail">' + escapeHtml(item.detail) + '</p>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function renderModules(items) {
    return asList(items).map(function (item, index) {
      return (
        '<article class="module-card">' +
          '<div class="module-top">' +
            '<span class="module-no" aria-hidden="true">' + escapeHtml(item.no || twoDigits(index + 1)) + '</span>' +
            '<span class="module-dot" aria-hidden="true"></span>' +
          '</div>' +
          '<h3 class="module-title">' + escapeHtml(item.title) + '</h3>' +
          '<p class="module-detail">' + escapeHtml(item.detail) + '</p>' +
        '</article>'
      );
    }).join('');
  }

  function renderStack(groups) {
    return asList(groups).map(function (group) {
      var chips = asList(group.items).map(function (item) {
        return '<li class="chip">' + escapeHtml(item) + '</li>';
      }).join('');
      return (
        '<div class="stack-row">' +
          '<h3 class="stack-label">' + escapeHtml(group.label) + '</h3>' +
          '<ul class="chip-list">' + chips + '</ul>' +
        '</div>'
      );
    }).join('');
  }

  function renderScreenshot(shot, index) {
    var number = twoDigits(index + 1);
    if (shot && typeof shot === 'object' && shot.src) {
      var dimensions = '';
      if (shot.width) dimensions += ' width="' + escapeHtml(shot.width) + '"';
      if (shot.height) dimensions += ' height="' + escapeHtml(shot.height) + '"';
      var caption = shot.caption
        ? '<figcaption class="shot-caption">' + escapeHtml(shot.caption) + '</figcaption>'
        : '';
      return (
        '<figure class="shot-card">' +
          '<img src="' + escapeHtml(shot.src) + '" alt="' + escapeHtml(shot.alt || '') + '"' + dimensions +
            ' loading="lazy" decoding="async">' +
          caption +
        '</figure>'
      );
    }
    return (
      '<figure class="shot-placeholder" role="img" aria-label="演示截图 ' + number + '，待补充">' +
        '<span class="shot-icon" aria-hidden="true">' + SHOT_ICON + '</span>' +
        '<figcaption class="shot-copy">' +
          '<span class="shot-label">演示截图 ' + number + '</span>' +
          '<span class="shot-status">待补充</span>' +
        '</figcaption>' +
      '</figure>'
    );
  }

  function renderScreenshots(media) {
    var shots = asList(media && media.screenshots);
    var cards = [];
    for (var index = 0; index < 3; index += 1) {
      cards.push(renderScreenshot(shots[index], index));
    }
    return cards.join('');
  }

  function renderVideo(media) {
    var video = media && media.video;
    if (video && typeof video === 'object' && video.src) {
      var poster = video.poster ? ' poster="' + escapeHtml(video.poster) + '"' : '';
      var dimensions = '';
      if (video.width) dimensions += ' width="' + escapeHtml(video.width) + '"';
      if (video.height) dimensions += ' height="' + escapeHtml(video.height) + '"';
      var videoClass = video.orientation === 'portrait' ? 'video-card video-card--portrait' : 'video-card';
      var caption = video.caption
        ? '<figcaption class="video-caption">' + escapeHtml(video.caption) + '</figcaption>'
        : '';
      return (
        '<figure class="' + videoClass + '">' +
          '<video controls preload="none" playsinline' + dimensions + poster + '>' +
            '<source src="' + escapeHtml(video.src) + '" type="' + escapeHtml(video.type || 'video/mp4') + '">' +
            '当前浏览器不支持视频播放。' +
          '</video>' +
          caption +
        '</figure>'
      );
    }
    return (
      '<div class="video-placeholder" role="img" aria-label="演示视频，待补充">' +
        '<span class="video-play" aria-hidden="true">' + PLAY_ICON + '</span>' +
        '<span class="video-copy">' +
          '<span class="video-title">演示视频</span>' +
          '<span class="video-status">待补充</span>' +
        '</span>' +
      '</div>'
    );
  }

  function renderComparisonCard(item, variant, prioritized) {
    if (!item || !item.src) return '';
    var dimensions = '';
    if (item.width) dimensions += ' width="' + escapeHtml(item.width) + '"';
    if (item.height) dimensions += ' height="' + escapeHtml(item.height) + '"';
    return (
      '<figure class="compare-card compare-card--' + variant + '">' +
        '<figcaption class="compare-card-head">' +
          '<span class="compare-stage" lang="en">' + escapeHtml(item.english || variant.toUpperCase()) + '</span>' +
          '<span class="compare-label">' + escapeHtml(item.label) + '</span>' +
        '</figcaption>' +
        '<div class="compare-frame">' +
          '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt || '') + '"' + dimensions +
            ' loading="eager" decoding="async"' + (prioritized ? ' fetchpriority="high"' : ' fetchpriority="low"') + '>' +
        '</div>' +
      '</figure>'
    );
  }

  function renderComparisonCase(item, index) {
    var caseId = escapeHtml(item.id || 'case-' + (index + 1));
    var note = item.note
      ? '<p class="compare-case-note">' + escapeHtml(item.note) + '</p>'
      : '';
    return (
      '<article class="compare-case" id="compare-panel-' + caseId + '" role="tabpanel" ' +
        'aria-labelledby="compare-tab-' + caseId + '" data-compare-panel="' + caseId + '" tabindex="0"' +
        (index === 0 ? '' : ' hidden') + '>' +
        '<header class="compare-case-head">' +
          '<h3 class="compare-case-title">' + escapeHtml(item.title) + '</h3>' +
          '<span class="compare-case-tag">' + escapeHtml(item.tag || '') + '</span>' +
        '</header>' +
        '<p class="compare-lead">' + escapeHtml(item.lead || '') + '</p>' +
        '<div class="compare-grid" role="group" aria-label="' + escapeHtml(item.title) + '改造前后对比">' +
          renderComparisonCard(item.before, 'before', index === 0) +
          renderComparisonCard(item.after, 'after', index === 0) +
        '</div>' +
        note +
        '<p class="compare-summary">' + escapeHtml(item.summary || '') + '</p>' +
      '</article>'
    );
  }

  function renderBeforeAfter(compare) {
    var cases = asList(compare && compare.cases);
    if (!cases.length) return '';

    var tabs = cases.map(function (item, index) {
      var caseId = escapeHtml(item.id || 'case-' + (index + 1));
      return (
        '<button type="button" class="compare-tab" id="compare-tab-' + caseId + '" role="tab" ' +
          'data-compare-tab="' + caseId + '" aria-controls="compare-panel-' + caseId + '" ' +
          'aria-selected="' + (index === 0 ? 'true' : 'false') + '" tabindex="' + (index === 0 ? '0' : '-1') + '">' +
          '<span class="compare-tab-no" aria-hidden="true">' + escapeHtml(item.no || twoDigits(index + 1)) + '</span>' +
          '<span>' + escapeHtml(item.title) + '</span>' +
        '</button>'
      );
    }).join('');

    var panels = cases.map(renderComparisonCase).join('');

    var more = asList(compare.alsoChanged).map(function (item) {
      return (
        '<li class="compare-more-item">' +
          '<h4>' + escapeHtml(item.label) + '</h4>' +
          '<p>' + escapeHtml(item.detail) + '</p>' +
        '</li>'
      );
    }).join('');

    var stats = asList(compare.stats).map(function (stat) {
      return (
        '<div class="compare-stat">' +
          '<dt>' + escapeHtml(stat.label) + '</dt>' +
          '<dd>' + escapeHtml(stat.value) + '</dd>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="compare">' +
        '<p class="compare-intro">' + escapeHtml(compare.intro || '') + '</p>' +
        '<div class="compare-tablist" role="tablist" aria-label="五组前后对比">' + tabs + '</div>' +
        '<div class="compare-cases">' + panels + '</div>' +
        (more
          ? '<div class="compare-more">' +
              '<div class="compare-more-head">' +
                '<p class="compare-more-kicker"><span lang="en">TEXT ONLY</span> · 其余关键改动</p>' +
                '<h3 class="compare-more-title">截图之外，也做了这些</h3>' +
              '</div>' +
              '<ul class="compare-more-list">' + more + '</ul>' +
            '</div>'
          : '') +
        (stats ? '<dl class="compare-stats" aria-label="改版数据">' + stats + '</dl>' : '') +
      '</div>'
    );
  }

  function activateCompareCase(id) {
    var compareTabs = Array.prototype.slice.call(panel.querySelectorAll('[data-compare-tab]'));
    var comparePanels = Array.prototype.slice.call(panel.querySelectorAll('[data-compare-panel]'));
    compareTabs.forEach(function (tab) {
      var active = tab.getAttribute('data-compare-tab') === id;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });
    comparePanels.forEach(function (item) {
      item.hidden = item.getAttribute('data-compare-panel') !== id;
    });
  }

  function renderProject(project) {
    var index = ids.indexOf(project.id);
    var next = projects[(index + 1) % projects.length];
    var comparisonHtml = '';
    var demoNumber = '05';

    if (project.beforeAfter) {
      demoNumber = '06';
      comparisonHtml =
        '<section class="project-section project-section--compare" aria-label="改造前后">' +
          sectionHeading('05', '改造前后', 'BEFORE / AFTER') +
          renderBeforeAfter(project.beforeAfter) +
        '</section>';
    }

    return (
      '<div class="project-shell">' +
        '<header class="project-hero" data-index="' + escapeHtml(project.index) + '">' +
          '<div class="hero-copy">' +
            '<p class="hero-eyebrow">' +
              '<span class="hero-no">' + escapeHtml(project.index) + '</span>' +
              '<span class="hero-slash" aria-hidden="true">/</span>' +
              '<span class="hero-role">' + escapeHtml(project.role) + '</span>' +
            '</p>' +
            '<h1 class="hero-title" id="project-title">' + escapeHtml(project.title) + '</h1>' +
            '<p class="hero-category">' + escapeHtml(project.category) + '</p>' +
            '<p class="hero-headline">' + escapeHtml(project.headline) + '</p>' +
          '</div>' +
          '<aside class="facts-card" aria-label="项目档案">' +
            '<p class="facts-kicker"><span>项目档案</span><span class="micro-en" lang="en">AT A GLANCE</span></p>' +
            '<dl class="facts-list">' + renderFacts(project.facts) + '</dl>' +
          '</aside>' +
        '</header>' +

        '<section class="project-section" aria-label="项目概览">' +
          sectionHeading('01', '项目概览', 'OVERVIEW') +
          '<p class="overview-text">' + escapeHtml(project.overview) + '</p>' +
        '</section>' +

        '<section class="project-section" aria-label="我负责的内容">' +
          sectionHeading('02', '我负责的内容', 'WHAT I DID') +
          '<ol class="responsibility-list">' + renderResponsibilities(project.responsibilities) + '</ol>' +
        '</section>' +

        '<section class="project-section" aria-label="核心模块与亮点">' +
          sectionHeading('03', '核心模块与亮点', 'HIGHLIGHTS') +
          '<div class="module-grid">' + renderModules(project.modules) + '</div>' +
        '</section>' +

        '<section class="project-section" aria-label="技术栈">' +
          sectionHeading('04', '技术栈', 'TECH STACK') +
          '<div class="stack-list">' + renderStack(project.stack) + '</div>' +
        '</section>' +

        comparisonHtml +

        '<section class="project-section project-section--media" aria-label="演示与展示">' +
          sectionHeading(demoNumber, '演示与展示', 'DEMO') +
          '<div class="media-group">' +
            '<div class="media-head"><h3 class="media-title">演示截图</h3><span class="media-meta" lang="en">DEMO SCREENS</span></div>' +
            '<div class="shot-grid" aria-label="演示截图">' + renderScreenshots(project.media) + '</div>' +
          '</div>' +
          '<div class="media-group">' +
            '<div class="media-head"><h3 class="media-title">演示视频</h3><span class="media-meta" lang="en">DEMO VIDEO</span></div>' +
            renderVideo(project.media) +
          '</div>' +
        '</section>' +

        '<footer class="project-footer">' +
          '<a class="next-project" href="#' + escapeHtml(next.id) + '" aria-label="下一个项目：' + escapeHtml(next.title) + '">' +
            '<span class="next-kicker">下一个项目 <span lang="en">NEXT</span></span>' +
            '<span class="next-title"><span class="next-index">' + escapeHtml(next.index) + '</span>' + escapeHtml(next.title) + ' <span class="next-arrow" aria-hidden="true">→</span></span>' +
          '</a>' +
          '<button class="back-to-top" type="button" data-action="top">回到顶部 <span aria-hidden="true">↑</span></button>' +
        '</footer>' +
      '</div>'
    );
  }

  function renderError(message) {
    panel.innerHTML =
      '<div class="project-shell">' +
        '<div class="data-error" role="alert">' +
          '<p class="hero-eyebrow"><span class="hero-role">项目作品集</span></p>' +
          '<h1 class="hero-title">内容暂时无法显示</h1>' +
          '<p class="overview-text">' + escapeHtml(message) + '</p>' +
        '</div>' +
      '</div>';
  }

  function idFromHash() {
    var raw = window.location.hash.slice(1);
    try {
      return decodeURIComponent(raw);
    } catch (error) {
      return raw;
    }
  }

  function replaceHash(id) {
    try {
      window.history.replaceState(null, '', '#' + id);
    } catch (error) {
      window.location.hash = id;
    }
  }

  function syncTabs(id) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-project') === id;
      tab.classList.toggle('is-active', active);
      if (active) {
        tab.setAttribute('aria-current', 'page');
        tab.tabIndex = 0;
      } else {
        tab.removeAttribute('aria-current');
        tab.tabIndex = -1;
      }
    });
  }

  function route() {
    var id = idFromHash();
    if (!Object.prototype.hasOwnProperty.call(byId, id)) {
      id = defaultId;
      replaceHash(id);
    }
    if (!id) return;

    var project = byId[id];
    var switched = currentId !== null && currentId !== id;
    currentId = id;
    root.setAttribute('data-project', id);
    syncTabs(id);
    panel.innerHTML = renderProject(project);
    panel.setAttribute('aria-labelledby', 'project-title');
    document.title = project.title + ' · 项目作品集';
    if (metaDescription) {
      metaDescription.setAttribute('content', project.title + '｜' + project.role + '。' + project.overview);
    }
    if (switched) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }

  function switchProject(id) {
    if (id === currentId) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }
    if (window.location.hash === '#' + id) {
      route();
    } else {
      window.location.hash = id;
    }
  }

  if (!projects.length) {
    renderError('项目数据未加载。请确认 assets/js/projects-data.js 存在，然后刷新页面。');
    return;
  }

  if (nav) {
    nav.addEventListener('click', function (event) {
      var tab = event.target.closest ? event.target.closest('.project-tab') : null;
      if (!tab || !nav.contains(tab)) return;
      event.preventDefault();
      switchProject(tab.getAttribute('data-project'));
    });

    nav.addEventListener('keydown', function (event) {
      var active = document.activeElement;
      if (!active || !active.getAttribute || active.getAttribute('data-project') === null) return;
      var currentIndex = ids.indexOf(active.getAttribute('data-project'));
      if (currentIndex < 0) return;
      var nextIndex = null;

      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % ids.length;
      else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + ids.length) % ids.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = ids.length - 1;

      if (nextIndex === null) return;
      event.preventDefault();
      var nextId = ids[nextIndex];
      switchProject(nextId);
      var nextTab = tabs.filter(function (tab) { return tab.getAttribute('data-project') === nextId; })[0];
      if (nextTab) nextTab.focus();
    });
  }

  panel.addEventListener('click', function (event) {
    var compareTab = event.target.closest ? event.target.closest('[data-compare-tab]') : null;
    if (compareTab && panel.contains(compareTab)) {
      activateCompareCase(compareTab.getAttribute('data-compare-tab'));
      return;
    }
    var trigger = event.target.closest ? event.target.closest('[data-action="top"]') : null;
    if (!trigger) return;
    window.scrollTo({ top: 0, left: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  panel.addEventListener('keydown', function (event) {
    var active = event.target.closest ? event.target.closest('[data-compare-tab]') : null;
    if (!active) return;
    var compareTabs = Array.prototype.slice.call(panel.querySelectorAll('[data-compare-tab]'));
    var currentIndex = compareTabs.indexOf(active);
    if (currentIndex < 0) return;
    var nextIndex = null;

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % compareTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + compareTabs.length) % compareTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = compareTabs.length - 1;

    if (nextIndex === null) return;
    event.preventDefault();
    var nextTab = compareTabs[nextIndex];
    activateCompareCase(nextTab.getAttribute('data-compare-tab'));
    nextTab.focus();
  });

  if (skipLink && main) {
    skipLink.addEventListener('click', function (event) {
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();
