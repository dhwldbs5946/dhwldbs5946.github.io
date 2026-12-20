// Shared by the site and the local editor. Coordinates are in 16 px tiles.
// An object's (x, y) points to the top left of its footprint on the ground.
(() => {
  'use strict';
  const catalog = {
    window:  ['Window', 5, 1, 'wall', 64],
    board:   ['Notice board', 3, 1, 'wall', 37],
    clock:   ['Clock', 1, 1, 'wall', 27],
    lamp:    ['Wall lamp', 1, 1, 'wall', 21],
    door:    ['Door', 2, 1, 'wall', 65],
    shelf:   ['Bookshelf', 3, 1, 'solid', 67],
    desk:    ['Desk', 4, 2, 'solid', 52],
    computer:['Computer desk', 4, 2, 'solid', 51],
    chair:   ['Chair', 1, 1, 'solid', 27],
    plant:   ['Plant', 1, 1, 'solid', 40],
    sofa:    ['Sofa', 4, 1, 'solid', 32],
    cabinet: ['Cabinet', 2, 1, 'solid', 38],
    stack:   ['Books', 1, 1, 'solid', 14],
    tea:     ['Tea table', 2, 1, 'solid', 24],
    light:   ['Floor lamp', 1, 1, 'solid', 53],
    box:     ['File box', 2, 1, 'solid', 24],
    rug:     ['Rug', 9, 5, 'mat', 80],
    runner:  ['Small rug', 4, 2, 'mat', 32]
  };
  const tiles = { W: 'Wall', F: 'Wood', T: 'Stone', R: 'Carpet', X: 'Empty' };
  const fonts = {
    classic: '"Baskerville", "Baskerville Old Face", "Times New Roman", serif',
    georgia: 'Georgia, serif',
    palatino: '"Palatino Linotype", Palatino, "Book Antiqua", serif',
    modern: '"Segoe UI", "Helvetica Neue", Arial, sans-serif'
  };
  const defaults = {
    version: 1,
    site: {
      "name": "Jiyun Oh",
      "affiliation": "Department of Economics, Kyungpook National University",
      "bio": "I am a graduate student at Kyungpook National University, studying macroeconomics and behavioral economics.",
      "email": "dhwldbs5946@gmail.com",
      "github": "",
      "cv": "CV.pdf",
      "photo": "assets/profile.jpg",
      "photoZoom": 110,
      "photoY": 48,
      "font": "georgia",
      "background": "#fdfdfb",
      "accent": "#265a80",
      "fields": [
        {
          "title": "Macroeconomics",
          "text": "How do changes in the decisions of households and firms add up to fluctuations in the economy?"
        },
        {
          "title": "Firm Heterogeneity",
          "text": "Why do firms respond differently to the same economic shock, and how do those differences affect aggregate outcomes?"
        },
        {
          "title": "Behavioral Economics",
          "text": "How do beliefs and expectations influence the choices people make under uncertainty?"
        }
      ],
      "papers": [
        {
          "title": "Why doesn’t scarcity guarantee seller power? Evidence from resale platform transactions",
          "authors": "Jiyun Oh and Taehun Jung",
          "journal": "Applied Economics Letters",
          "year": "2026",
          "url": "assets/resale-platforms.pdf",
          "doi": "10.1080/13504851.2026.2773572",
          "text": "Scarcity can strengthen sellers’ bargaining power in markets, but it does not always preserve it. Using approximately one million sneaker resale transactions from an auction platform, we examine how the interdependence of sellers’ decisions affects their bargaining power. Even among scarce products, sellers’ sensitivity to lower offers varies, shaping their ability to defend prevailing prices. Stronger sensitivity is associated with smaller subsequent declines in reference prices, whereas weaker sensitivity allows accepted discounts to enter future reference prices more widely. These findings suggest that sellers’ ability to defend prices depends on how their responses to lower offers interact through publicly observed transactions."
        }
      ],
      "showResearch": false
    },
    game: {
      width: 576, cols: 24, rows: 15, brightness: 100, lighting: 100, rain: 72,
      floor: '#51404a', wall: '#3e4d61', glow: '#ffbd69', moon: '#83bcdf',
      player: { x: 11, y: 9, hair: '#191828', shirt: '#e4cdb6', skirt: '#78394b', src: '', sheet: false },
      cat: { x: 15, y: 10, src: '' },
      tiles: Array.from({length: 15}, (_, y) => (y < 5 ? 'W' : 'F').repeat(24)),
      objects: [
        ['shelf', 0, 4], ['window', 4, 4], ['clock', 9, 2],
        ['window', 10, 4], ['board', 16, 3], ['shelf', 19, 4], ['door', 22, 4],
        ['rug', 7, 8], ['runner', 19, 11],
        ['desk', 4, 6], ['chair', 6, 8], ['stack', 3, 7], ['plant', 3, 5],
        ['computer', 15, 6], ['chair', 17, 8], ['cabinet', 19, 6],
        ['plant', 14, 5], ['shelf', 0, 9], ['stack', 1, 10],
        ['cabinet', 0, 13], ['box', 2, 13], ['stack', 4, 13],
        ['plant', 6, 13], ['tea', 19, 12], ['sofa', 19, 10], ['light', 18, 10],
        ['plant', 23, 10], ['box', 16, 14], ['shelf', 21, 14]
      ].map(([type, x, y]) => ({type, x, y})),
      sprites: []
    }
  };

  const clone = obj => JSON.parse(JSON.stringify(obj));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const integer = (n, lo, hi) => Number.isFinite(+n) && Number.isInteger(+n) && +n >= lo && +n <= hi;
  function asset(value) {
    if (typeof value !== 'string') return '';
    if (/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(value)) return value;
    return link(value);
  }
  function link(value) {
    if (typeof value !== 'string' || !value.trim() || /[\x00-\x1f\\]/.test(value)) return '';
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith('//') || value.includes(':')) return '';
    return value;
  }
  function info(g, type) {
    const def = Object.hasOwn(catalog, type) && catalog[type];
    if (def) {
      const [label, w, h, layer, height] = def;
      return {label, w, h, layer, height};
    }
    const s = g.sprites.find(item => item.id === type);
    return s && {label: s.name, w: s.w, h: s.h, layer: s.solid ? 'solid' : 'mat', height: s.h * 16, src: s.src};
  }
  function inside(g, x, y, w = 1, h = 1) {
    return x >= 0 && y >= 0 && x + w <= g.cols && y + h <= g.rows;
  }
  const contains = (g, o, x, y) => {
    const {w,h} = info(g, o.type);
    return x >= o.x && x < o.x + w && y >= o.y && y < o.y + h;
  };
  function walkable(g, x, y) {
    return inside(g,x,y) && 'FTR'.includes(g.tiles[y][x]) &&
      !g.objects.some(o => {
        const d = info(g, o.type);
        return d.layer !== 'mat' && x >= o.x && x < o.x + d.w && y >= o.y && y < o.y + d.h;
      });
  }
  function validate(raw) {
    const check = (test, msg) => { if (!test) throw new Error(msg); };
    check(raw?.version === 1 && raw.site && raw.game, 'Choose a version 1 site configuration.');
    const {site:s, game:g} = clone(raw);
    if (s.showResearch === undefined) s.showResearch = false;
    for (const group of [s, g, g.player, g.cat]) check(group && typeof group === 'object', 'A required entry is missing.');
    for (const [group, schema] of [[s,defaults.site],[g,defaults.game],[g.player,defaults.game.player],[g.cat,defaults.game.cat]]) {
      for (const [key, sample] of Object.entries(schema)) {
        check(typeof group[key] === typeof sample, key + ' has an invalid type.');
        if (typeof sample === 'string' && sample.startsWith('#')) check(/^#[0-9a-f]{6}$/i.test(group[key]), 'Check the color code.');
        if (Array.isArray(sample)) check(Array.isArray(group[key]), key + ' must be a list.');
      }
    }
    check(s.name.trim() && Object.hasOwn(fonts,s.font), 'Check the name and font.');
    check(integer(s.photoZoom,100,180) && integer(s.photoY,0,100), 'Check the photo settings.');
    for (const item of [...s.papers,...s.fields]) {
      check(typeof item?.title === 'string' && Object.values(item).every(v => typeof v === 'string'), 'Check the papers and research fields.');
      check(!item.url || link(item.url), 'Use a path or URL for each paper.');
    }
    check((!s.github || link(s.github)) && (!s.cv || link(s.cv)), 'Check the file path or website URL.');
    check([s.photo,g.player.src,g.cat.src].every(v => !v || asset(v)), 'Check the image file.');
    check(integer(g.cols,12,36) && integer(g.rows,9,24) && integer(g.width,320,1152), 'Check the room dimensions.');
    check(integer(g.brightness,50,155) && integer(g.lighting,0,160) && integer(g.rain,0,100), 'Check the lighting or rain settings.');
    check(g.tiles.length === g.rows && g.tiles.every(r => typeof r === 'string' && r.length === g.cols && /^[WFTRX]+$/.test(r)), 'Check the tile map.');
    const ids = new Set();
    for (const item of g.sprites) {
      check(/^custom_[a-z0-9_]+$/.test(item.id) && !ids.has(item.id) && typeof item.name === 'string' && asset(item.src) && integer(item.w,1,10) && integer(item.h,1,10) && typeof item.solid === 'boolean', 'Check the custom sprites.');
      ids.add(item.id);
    }
    check(g.objects.length <= g.cols * g.rows * 3, 'There are too many objects.');
    for (const o of [...g.objects,g.player,g.cat]) {
      const d = (o === g.player || o === g.cat) ? {w:1,h:1} : info(g,o.type);
      check(d && integer(o.x,0,g.cols-d.w) && integer(o.y,0,g.rows-d.h), 'An object is outside the room.');
    }
    return {version:1,site:s,game:g};
  }
  async function load() {
    if (location.protocol === 'file:') return clone(defaults);
    const r = await fetch(new URL('config.json', document.baseURI), {cache: 'no-store'});
    if (!r.ok) throw new Error('config.json (' + r.status + ')');
    return validate(await r.json());
  }
  window.Study = {catalog, tiles, fonts, defaults, clone, clamp, link, asset, info, inside, contains, walkable, validate, load};
})();
