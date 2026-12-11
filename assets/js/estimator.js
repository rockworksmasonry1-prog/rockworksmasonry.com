/* Rock Works Masonry — project cost estimator.
   Runs in the browser only. Every number here is a typical Southtowns range
   already published on the service pages (keep the two in step). */
(function () {
  var root = document.getElementById('estimator');
  if (!root) return;

  var SIZE = 'size', CHOICE = 'choice', COUNT = 'count', CHECK = 'check';

  var P = [
    { id: 'patio', label: 'Patio', service: 'Flagstone Patios & Hardscapes', href: '/flagstone-patios/',
      time: '3 to 7 working days; a large patio with walls or steps 2 to 3 weeks',
      opts: [
        { t: SIZE, key: 'sq', label: 'About how big?', unit: 'sq ft', presets: [['Small · 10×12', 120], ['Medium · 12×16', 192], ['Large · 16×24', 384]], def: 192, rate: [20, 40] },
        { t: CHECK, key: 'pit', label: 'Add a wood-burning fire pit', add: [1500, 5000] }
      ],
      notes: ['Price includes the excavated, compacted base.', 'Seating walls, steps, lighting, or a sloped yard add to the price.'] },
    { id: 'driveway', label: 'Paver driveway', service: 'Paver Driveways', href: '/paver-driveways/',
      time: '1 to 2 weeks on site, from tear-out to the last paver',
      opts: [
        { t: SIZE, key: 'sq', label: 'About how big?', unit: 'sq ft', presets: [['One car · 12×40', 480], ['Two car · 20×40', 800], ['Large · 24×60', 1440]], def: 800, rate: [15, 30] }
      ],
      notes: ['Price includes tear-out of the old driveway and a deep compacted base.', 'Borders, inlays, and medallions add to the price.'] },
    { id: 'wall', label: 'Retaining wall', service: 'Flagstone Patios & Hardscapes', href: '/flagstone-patios/',
      time: 'Depends on length and height; most walls take a few days to two weeks',
      opts: [
        { t: SIZE, key: 'sq', label: 'Wall face (length × height)', unit: 'sq ft of wall face', presets: [['30 ft × 2 ft', 60], ['40 ft × 3 ft', 120], ['60 ft × 4 ft', 240]], def: 120, rate: [30, 60] }
      ],
      notes: ['Range is for segmental block. Natural stone costs more.', 'Walls over about 4 feet usually need an engineered design and a permit, which add to the cost.'] },
    { id: 'firepit', label: 'Fire pit', service: 'Fire Pits & Fire Boulders', href: '/fire-pits/',
      time: '1 to 3 days on its own',
      opts: [
        { t: CHOICE, key: 'kind', label: 'Which kind?', choices: [['Wood-burning stone fire pit', [1500, 5000]], ['Gas fire pit or fire boulder', [3000, 8000], true]] }
      ],
      notes: ['A gas fire pit also needs a gas line, run and connected by a licensed plumber — not included.', 'Keep a wood fire at least 25 feet from the house (NYS Fire Code).'] },
    { id: 'kitchen', label: 'Outdoor kitchen', service: 'Outdoor Kitchens & Pizza Ovens', href: '/outdoor-kitchens/',
      time: '3 to 5 days for a grill island; 1 to 3 weeks for a full kitchen',
      opts: [
        { t: CHOICE, key: 'kind', label: 'How big a setup?', choices: [['Grill island with stone countertop', [5000, 12000]], ['Full kitchen: fridge, bar seating, storage, pizza oven', [15000, 40000], true]] }
      ],
      notes: ['Appliances drive most of the price on a full kitchen.', 'Gas and electrical are done by licensed trades and usually need permits.'] },
    { id: 'chimney', label: 'Chimney repair or rebuild', service: 'Chimney Repair', href: '/chimney-repair/',
      time: '1 to 3 days for repairs; 2 to 5 days from the roofline up; 1 to 3 weeks for a full rebuild',
      opts: [
        { t: CHOICE, key: 'kind', label: 'What does it need?', choices: [
          ['Repairs (pick below)', null],
          ['Rebuild from the roofline up', [3000, 8000]],
          ['Full rebuild from the ground up', [10000, 25000], true]] },
        { t: CHECK, key: 'tp', label: 'Tuckpointing (repointing the brick)', add: [650, 2500], when: ['kind', 0], on: true },
        { t: CHECK, key: 'crown', label: 'New crown', add: [1000, 3000], when: ['kind', 0] },
        { t: CHECK, key: 'flash', label: 'New flashing', add: [500, 1500], when: ['kind', 0] }
      ],
      notes: ['Not sure what yours needs? A photo of the chimney is the fastest way to find out.'] },
    { id: 'veneer', label: 'Stone veneer', service: 'Stone Veneer & Cultured Stone', href: '/stone-veneer/',
      time: '2 to 5 days for a foundation skirt or entry; 1 to 3 weeks for a full front',
      opts: [
        { t: CHOICE, key: 'kind', label: 'Which stone?', choices: [['Manufactured (cultured) stone', [18, 35]], ['Natural thin stone', [30, 50]]], rate: true },
        { t: SIZE, key: 'sq', label: 'About how much wall?', unit: 'sq ft of wall', presets: [['Foundation skirt', 200], ['Front entry', 300], ['Full front', 800]], def: 200 }
      ],
      notes: ['Price includes the drainage layer behind the stone.'] },
    { id: 'mailbox', label: 'Stone mailbox or columns', service: 'Stone Mailboxes & Columns', href: '/stone-mailboxes-columns/',
      time: '1 to 2 days per mailbox, plus a few days of curing; 2 to 4 days for a pair of columns',
      opts: [
        { t: COUNT, key: 'mb', label: 'Stone mailboxes', def: 1, max: 4, each: [1500, 4000] },
        { t: COUNT, key: 'col', label: 'Entry columns', def: 0, max: 8, each: [1500, 4000] }
      ],
      notes: ['Height, stone, caps, lights, and house numbers move the price within the range.'] },
    { id: 'fireplace', label: 'Fireplace', service: 'Fireplaces', href: '/fireplaces/',
      time: '2 to 5 days to reface; 1 to 3 weeks for an outdoor fireplace; 2 to 4 weeks for a new indoor fireplace',
      opts: [
        { t: CHOICE, key: 'kind', label: 'What kind of job?', choices: [['Reface an indoor fireplace in stone', [3000, 10000]], ['New outdoor stone fireplace', [8000, 25000]], ['New indoor fireplace and chimney', [15000, 35000], true]] }
      ],
      notes: ['A new fireplace or insert usually needs a permit and an inspection.'] },
    { id: 'waterfall', label: 'Pondless waterfall', service: 'Ponds & Waterfalls', href: '/ponds-waterfalls/',
      time: '3 to 7 days',
      opts: [
        { t: CHOICE, key: 'kind', label: 'What kind?', choices: [['Pondless waterfall', [5000, 20000]]] }
      ],
      notes: ['Size, how much stone it takes, and how much digging the yard needs set where you land in the range.', 'A pond with fish and plants usually costs more than a pondless waterfall of the same size.'] },
    { id: 'restoration', label: 'Brick or stone restoration', service: 'Masonry Restoration', href: '/restoration/',
      time: '1 to 3 days for spot repairs; 1 to 4 weeks for a full wall or house',
      opts: [
        { t: CHOICE, key: 'kind', label: 'How much work?', choices: [['Small repairs and spot repointing', [500, 3000]], ['Repointing a full wall or the whole house', [5000, 20000], true]] }
      ],
      notes: ['On older homes, matching the original mortar matters — soft brick needs soft mortar.'] }
  ];

  var state = { p: null, v: {} };
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var money = function (n) {
    var r = n < 2000 ? 50 : n < 10000 ? 100 : 500;
    return '$' + (Math.round(n / r) * r).toLocaleString('en-US');
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function tiles() {
    return '<div class="ce-step"><p class="ce-q"><span class="ce-n">1</span>What are you planning?</p><div class="ce-tiles" role="radiogroup" aria-label="Project type">' +
      P.map(function (p) { return '<button type="button" class="ce-tile" role="radio" aria-checked="false" data-p="' + p.id + '">' + esc(p.label) + '</button>'; }).join('') +
      '</div></div>';
  }

  function visible(o) { return !o.when || state.v[o.when[0]] === o.when[1]; }

  function optsHtml(p) {
    var h = '<div class="ce-step"><p class="ce-q"><span class="ce-n">2</span>Tell us a little more</p>';
    p.opts.forEach(function (o) {
      if (!visible(o)) return;
      if (o.t === SIZE) {
        var cur = state.v[o.key];
        h += '<fieldset class="ce-f"><legend>' + esc(o.label) + '</legend><div class="ce-pills">' +
          o.presets.map(function (x) { return '<button type="button" class="ce-pill" data-size="' + o.key + '" data-val="' + x[1] + '" aria-pressed="' + (cur === x[1]) + '">' + esc(x[0]) + '</button>'; }).join('') +
          '</div><label class="ce-num">Or enter it: <input type="number" inputmode="numeric" min="10" max="20000" step="10" data-num="' + o.key + '" value="' + cur + '"> ' + esc(o.unit) + '</label></fieldset>';
      } else if (o.t === CHOICE) {
        h += '<fieldset class="ce-f"><legend>' + esc(o.label) + '</legend><div class="ce-pills">' +
          o.choices.map(function (c, i) { return '<button type="button" class="ce-pill" data-choice="' + o.key + '" data-val="' + i + '" aria-pressed="' + (state.v[o.key] === i) + '">' + esc(c[0]) + '</button>'; }).join('') +
          '</div></fieldset>';
      } else if (o.t === CHECK) {
        h += '<label class="ce-check"><input type="checkbox" data-check="' + o.key + '"' + (state.v[o.key] ? ' checked' : '') + '> ' + esc(o.label) + '</label>';
      } else if (o.t === COUNT) {
        h += '<label class="ce-count"><span>' + esc(o.label) + '</span><span class="ce-stepper"><button type="button" data-dec="' + o.key + '" aria-label="Fewer">−</button><output>' + state.v[o.key] + '</output><button type="button" data-inc="' + o.key + '" data-max="' + o.max + '" aria-label="More">+</button></span></label>';
      }
    });
    return h + '</div>';
  }

  function calc(p) {
    var lo = 0, hi = 0, plus = false, rate = null, parts = [];
    p.opts.forEach(function (o) {
      if (!visible(o)) return;
      var v = state.v[o.key];
      if (o.t === CHOICE) {
        var c = o.choices[v];
        if (!c || !c[1]) return;
        if (o.rate) { rate = c[1]; parts.push(c[0]); return; }
        lo += c[1][0]; hi += c[1][1]; if (c[2]) plus = true; if (o.choices.length > 1) parts.push(c[0]);
      } else if (o.t === SIZE) {
        var r = o.rate || rate;
        if (!r || !(v > 0)) return;
        lo += v * r[0]; hi += v * r[1]; parts.push(v.toLocaleString('en-US') + ' ' + o.unit);
      } else if (o.t === CHECK && v) {
        lo += o.add[0]; hi += o.add[1]; parts.push(o.label);
      } else if (o.t === COUNT && v > 0) {
        lo += v * o.each[0]; hi += v * o.each[1]; parts.push(v + ' × ' + o.label.toLowerCase());
      }
    });
    return { lo: lo, hi: hi, plus: plus, parts: parts };
  }

  function result(p) {
    var r = calc(p);
    if (!(r.hi > 0)) {
      return '<div class="ce-result ce-empty"><p>Pick at least one item above to see a typical range.</p></div>';
    }
    var range = money(r.lo) + ' – ' + money(r.hi) + (r.plus ? '+' : '');
    var summary = p.label + (r.parts.length ? ': ' + r.parts.join(', ') : '') + '. Typical range ' + range + '.';
    var q = '?service=' + encodeURIComponent(p.service) + '&notes=' + encodeURIComponent('From the cost estimator — ' + summary + '\n\n');
    return '<div class="ce-result" aria-live="polite">' +
      '<p class="ce-eyebrow">Typical Southtowns range</p>' +
      '<p class="ce-range">' + range + '</p>' +
      '<p class="ce-for">' + esc(r.parts.join(' · ')) + '</p>' +
      '<p class="ce-time"><strong>Time on site:</strong> ' + esc(p.time) + '.</p>' +
      '<ul class="ce-notes">' + p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
      '<div class="ce-actions"><a class="btn" href="/contact/' + q + '">Get my exact price <span aria-hidden="true">&rarr;</span></a>' +
      '<a class="ce-call" href="tel:+17169846848">or call (716) 984-6848</a></div>' +
      '<p class="ce-fine">A typical range for the Southtowns, not a quote. Your free on-site visit and written estimate give you the real number. <a href="' + p.href + '">More about ' + esc(p.label.toLowerCase()) + ' &rarr;</a></p>' +
      '</div>';
  }

  function render(focusSel) {
    var p = state.p;
    root.innerHTML = tiles() + (p ? '<div class="ce-body">' + optsHtml(p) + result(p) + '</div>' : '');
    root.querySelectorAll('.ce-tile').forEach(function (b) {
      var on = p && b.getAttribute('data-p') === p.id;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      if (on) b.classList.add('is-on');
    });
    if (focusSel) { var f = $(focusSel); if (f) { f.focus(); if (f.setSelectionRange && f.type === 'text') { var l = f.value.length; f.setSelectionRange(l, l); } } }
  }

  function pick(id) {
    var p = P.filter(function (x) { return x.id === id; })[0];
    state.p = p; state.v = {};
    p.opts.forEach(function (o) {
      if (o.t === SIZE) state.v[o.key] = o.def;
      else if (o.t === CHOICE) state.v[o.key] = 0;
      else if (o.t === CHECK) state.v[o.key] = !!o.on;
      else if (o.t === COUNT) state.v[o.key] = o.def;
    });
    render();
    var body = $('.ce-body');
    if (body && window.innerWidth < 860) body.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-p')) return pick(b.getAttribute('data-p'));
    if (b.hasAttribute('data-size')) { state.v[b.getAttribute('data-size')] = +b.getAttribute('data-val'); return render(); }
    if (b.hasAttribute('data-choice')) { state.v[b.getAttribute('data-choice')] = +b.getAttribute('data-val'); return render(); }
    if (b.hasAttribute('data-inc')) { var k = b.getAttribute('data-inc'); state.v[k] = Math.min(+b.getAttribute('data-max'), state.v[k] + 1); return render('[data-inc="' + k + '"]'); }
    if (b.hasAttribute('data-dec')) { var k2 = b.getAttribute('data-dec'); state.v[k2] = Math.max(0, state.v[k2] - 1); return render('[data-dec="' + k2 + '"]'); }
  });
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-check')) { state.v[t.getAttribute('data-check')] = t.checked; render('[data-check="' + t.getAttribute('data-check') + '"]'); }
  });
  root.addEventListener('input', function (e) {
    var t = e.target;
    if (!t.hasAttribute('data-num')) return;
    var n = Math.max(0, Math.min(20000, parseInt(t.value, 10) || 0));
    state.v[t.getAttribute('data-num')] = n;
    var res = $('.ce-result'); var tmp = document.createElement('div');
    tmp.innerHTML = result(state.p); res.replaceWith(tmp.firstChild);
    root.querySelectorAll('[data-size="' + t.getAttribute('data-num') + '"]').forEach(function (pb) { pb.setAttribute('aria-pressed', String(+pb.getAttribute('data-val') === n)); });
  });

  render();
  root.classList.add('is-ready');
  var start = new URLSearchParams(location.search).get('project');
  if (start && P.some(function (x) { return x.id === start; })) pick(start);
})();
