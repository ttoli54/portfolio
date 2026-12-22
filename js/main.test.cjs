// Run with: node --test js/main.test.cjs (no network or dependencies).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8');

function setup({ saved = null, dark = false, blocked = false, repos = [] } = {}) {
  const elements = new Map();
  const element = (selector) => {
    if (elements.has(selector)) return elements.get(selector);
    const attrs = new Map(), classes = new Set(), listeners = {};
    const el = {
      id: selector.slice(1), value: '', textContent: '', innerHTML: '', hidden: false,
      dataset: { formEndpoint: 'https://example.invalid/form' }, listeners,
      classList: { add: (x) => classes.add(x), remove: (x) => classes.delete(x),
        toggle: (x, force = !classes.has(x)) => { force ? classes.add(x) : classes.delete(x); return force; },
        contains: (x) => classes.has(x) },
      setAttribute: (k, v) => attrs.set(k, String(v)), getAttribute: (k) => attrs.get(k) ?? null,
      removeAttribute: (k) => attrs.delete(k), addEventListener: (k, fn) => { listeners[k] = fn; },
      focus: () => { el.focused = true; }, querySelectorAll: () => [],
      querySelector: () => ['#name', '#email', '#message'].map(element).find(x => x.getAttribute('aria-invalid') === 'true'),
      reset: () => ['#name', '#email', '#message'].forEach(x => { element(x).value = ''; })
    };
    elements.set(selector, el);
    return el;
  };
  const theme = { matches: dark, addEventListener: (_, fn) => { theme.change = fn; } };
  const scroll = {};
  const calls = [];
  let answer = { ok: true, json: async () => repos };
  const ctx = vm.createContext({
    document: { querySelector: element, getElementById: id => element('#' + id), querySelectorAll: () => [], documentElement: element('html') },
    window: { matchMedia: q => q.includes('reduced-motion') ? { matches: true } : theme,
      addEventListener: (k, fn) => { scroll[k] = fn; }, scrollY: 0, scrollTo: () => {} },
    localStorage: { getItem: () => { if (blocked) throw Error('blocked'); return saved; },
      setItem: (_, v) => { if (blocked) throw Error('blocked'); saved = v; } },
    FormData: class {}, performance: { now: () => 0 }, console: { error: () => {} },
    fetch: async (...args) => { calls.push(args); if (answer instanceof Error) throw answer; return answer; }
  });
  vm.runInContext(source, ctx);
  const run = s => vm.runInContext(s, ctx);
  return { element, run, theme, calls, scroll, window: ctx.window, saved: () => saved,
    respond: a => { answer = a; }, ready: () => new Promise(resolve => setImmediate(resolve)) };
}

test('manual theme overrides system, persists and handles blocked/invalid storage', () => {
  const a = setup({ saved: 'light', dark: true });
  assert.equal(a.run('STATE.theme'), 'light');
  a.element('.theme-toggle').listeners.click();
  assert.equal(a.saved(), 'dark');
  a.theme.change({ matches: false });
  assert.equal(a.run('STATE.theme'), 'dark');
  const b = setup({ saved: 'invalid', dark: true });
  assert.equal(b.run('STATE.theme'), 'dark');
  b.theme.change({ matches: false });
  assert.equal(b.run('STATE.theme'), 'light');
  const c = setup({ blocked: true });
  c.element('.theme-toggle').listeners.click();
  assert.equal(c.run('STATE.theme'), 'dark');
});

test('empty submission marks all fields and blocks POST; corrected field clears error', async () => {
  const a = setup(); await a.ready();
  await a.element('#contact-form').listeners.submit({ preventDefault() {} });
  for (const field of ['name', 'email', 'message']) {
    assert.equal(a.element('#' + field).getAttribute('aria-invalid'), 'true');
    assert.notEqual(a.element('#' + field + '-error').textContent, '');
  }
  assert.equal(a.element('#name').focused, true);
  assert.equal(a.calls.length, 1);
  a.element('#email').value = 'wrong';
  a.run('validateField("email")');
  assert.match(a.element('#email-error').textContent, /올바른/);
  a.element('#email').value = 'name@example.com';
  assert.equal(a.run('validateField("email")'), true);
  assert.equal(a.element('#email').getAttribute('aria-invalid'), 'false');
});

test('form POST failure preserves input, simulated success resets form', async () => {
  const a = setup(); await a.ready();
  a.element('#name').value = 'Test'; a.element('#email').value = 'name@example.com'; a.element('#message').value = 'Test message';
  a.respond({ ok: false, status: 500 });
  await a.element('#contact-form').listeners.submit({ preventDefault() {} });
  assert.match(a.element('#form-success').textContent, /실패/);
  assert.equal(a.element('#message').value, 'Test message');
  assert.equal(a.element('#submit-button').disabled, false);
  a.respond({ ok: true });
  await a.element('#contact-form').listeners.submit({ preventDefault() {} });
  assert.match(a.element('#form-success').textContent, /성공/);
  assert.equal(a.element('#message').value, '');
  assert.equal(a.calls[2][1].method, 'POST');
});

test('GitHub API loading, success, filter, empty, 403, 404, 500, network and retry', async () => {
  const repos = ['JavaScript', 'Python'].map(language => ({ name: language, language, stargazers_count: 0, html_url: 'https://github.com/example/repo' }));
  const a = setup({ repos });
  assert.equal(a.run('STATE.projectStatus'), 'loading');
  await a.ready();
  assert.equal(a.run('STATE.projectStatus'), 'success');
  assert.match(a.element('#project-list').innerHTML, /Python/);
  a.run('STATE.selectedLanguage = "Python"; renderProjects()');
  assert.doesNotMatch(a.element('#project-list').innerHTML, /JavaScript/);
  a.run('STATE.selectedLanguage = "Other"; renderProjects()');
  assert.match(a.element('#project-list').innerHTML, /없습니다/);
  for (const code of [403, 404, 500]) {
    a.respond({ ok: false, status: code }); await a.run('loadProjects()');
    assert.equal(a.run('STATE.projectStatus'), 'error');
    assert.equal(a.element('#retry-button').hidden, false);
    assert.equal(a.element('#project-filters').innerHTML, '');
    assert.equal(a.element('#project-list').innerHTML, '');
  }
  a.respond(new Error('offline')); await a.run('loadProjects()');
  assert.match(a.element('#project-status').textContent, /네트워크/);
  a.respond({ ok: true, json: async () => ({ unexpected: true }) }); await a.run('loadProjects()');
  assert.equal(a.run('STATE.projectStatus'), 'error');
  a.respond({ ok: true, json: async () => [] }); await a.run('loadProjects()');
  assert.equal(a.run('STATE.projectStatus'), 'empty');
  assert.match(a.element('#project-status').textContent, /표시할 프로젝트가 없습니다/);
  a.respond({ ok: true, json: async () => repos }); await a.run('loadProjects()');
  assert.equal(a.run('STATE.selectedLanguage'), 'all');
  assert.equal(a.run('STATE.projectStatus'), 'success');
  assert.equal(a.element('#retry-button').hidden, true);
});

test('menu toggle and scroll thresholds update accessibility and visibility', () => {
  const a = setup();
  a.element('.menu-toggle').listeners.click();
  assert.equal(a.element('#nav-menu').classList.contains('active'), true);
  assert.equal(a.element('.menu-toggle').getAttribute('aria-expanded'), 'true');
  a.run('closeMobileMenu()');
  assert.equal(a.element('.menu-toggle').getAttribute('aria-expanded'), 'false');
  a.window.scrollY = 60; a.scroll.scroll();
  assert.equal(a.element('header').classList.contains('scrolled'), true);
  assert.equal(a.element('#top-button').classList.contains('show'), false);
  a.window.scrollY = 300; a.scroll.scroll();
  assert.equal(a.element('#top-button').classList.contains('show'), true);
});
