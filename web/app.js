(function () {
  const X = window.EXERCISES, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOPICS = [['All', 0, 99], ['Strings', 3, 10], ['Arrays', 11, 22], ['Conditionals', 23, 33], ['Loops', 34, 35], ['Functions', 36, 45]];
  const topicOf = n => (TOPICS.slice(1).find(([, a, b]) => n >= a && n <= b) || ['Other'])[0];
  let idx = 0, src = 'ts', topic = 'All';

  const KW = /\b(let|const|var|function|return|if|else|for|of|in|while|do|switch|case|break|continue|new|typeof|interface|type|class|extends|implements|export|import|from|as|true|false|null|undefined|this)\b/;
  const TY = /\b(string|number|boolean|any|void|never|unknown|object|Array|Record)\b/;
  function highlight(code) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index)); last = re.lastIndex;
      const [t, cm, st, num, fn, id] = m;
      if (cm) out += `<span class="c">${esc(t)}</span>`;
      else if (st) out += `<span class="s">${esc(t)}</span>`;
      else if (num) out += `<span class="d">${t}</span>`;
      else if (KW.test(t) && t.match(KW)[0] === t) out += `<span class="k">${t}</span>`;
      else if (TY.test(t) && t.match(TY)[0] === t) out += `<span class="t">${t}</span>`;
      else if (fn) out += `<span class="f">${t}</span>`;
      else out += esc(t);
    }
    out += esc(code.slice(last));
    return out.split('\n').map(l => `<span class="l">${l || ' '}</span>`).join('');
  }

  function show(v, depth) {
    if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
    if (v === undefined) return 'undefined';
    if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof v === 'object' && v !== null) { try { return JSON.stringify(v, null, 2); } catch (e) { return String(v); } }
    return String(v);
  }
  function run() {
    const ex = X[idx], lines = [];
    const push = cls => (...a) => lines.push(`<span class="${cls}">${esc(a.map(x => show(x, 0)).join(' '))}</span>`);
    const fake = { log: push(''), info: push(''), warn: push('err'), error: push('err'), table: push('') };
    const t0 = performance.now();
    try { new Function('console', ex.js)(fake); }
    catch (e) { lines.push(`<span class="err">Uncaught ${esc(e.name)}: ${esc(e.message)}</span>`); }
    const ms = (performance.now() - t0).toFixed(1);
    $('out').innerHTML = (lines.join('\n') || '<span class="meta">(no output)</span>') + `\n<span class="meta">— ran ${esc(ex.file.replace('.ts', '.js'))} in ${ms} ms</span>`;
  }

  function visible() { const q = $('filter').value.trim().toLowerCase(); return X.map((e, i) => i).filter(i => (topic === 'All' || topicOf(X[i].n) === topic) && (!q || (X[i].title + ' ' + X[i].n + ' ' + X[i].ts).toLowerCase().includes(q))); }
  function nav() {
    const v = visible();
    $('nav').innerHTML = v.map(i => `<button data-i="${i}" class="${i === idx ? 'on' : ''}"><span class="n">${X[i].n}</span><span>${esc(X[i].title)}</span></button>`).join('') || '<p class="muted small">No exercises match.</p>';
  }
  function select(i, runIt) {
    idx = (i + X.length) % X.length; const ex = X[idx];
    $('crumb').textContent = `Exercise ${ex.n} · ${topicOf(ex.n)}`; $('title').textContent = ex.title;
    $('code').innerHTML = highlight(src === 'ts' ? ex.ts : ex.js);
    history.replaceState(null, '', '#' + ex.n); nav();
    const on = $('nav').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    if (runIt) run(); else $('out').innerHTML = '<span class="meta">Press Run to execute this exercise.</span>';
  }

  $('topics').innerHTML = TOPICS.map(([t]) => `<button data-t="${t}" class="${t === topic ? 'on' : ''}">${t}</button>`).join('');
  $('topics').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; topic = b.dataset.t; $('topics').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); const v = visible(); if (v.length && !v.includes(idx)) select(v[0], true); else nav(); };
  $('nav').onclick = e => { const b = e.target.closest('[data-i]'); if (b) select(+b.dataset.i, true); };
  $('filter').oninput = nav;
  $('prev').onclick = () => select(idx - 1, true); $('next').onclick = () => select(idx + 1, true);
  $('run').onclick = run; $('clear').onclick = () => $('out').innerHTML = '';
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { src = b.dataset.src; document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b)); $('code').innerHTML = highlight(src === 'ts' ? X[idx].ts : X[idx].js); });
  document.addEventListener('keydown', e => { if (e.target.matches('input')) return; if (e.key === 'ArrowRight') select(idx + 1, true); if (e.key === 'ArrowLeft') select(idx - 1, true); });
  $('count').textContent = X.length + ' exercises';
  const start = X.findIndex(e => '#' + e.n === location.hash);
  select(start >= 0 ? start : 0, true);
})();
