// Shared by the site and the local editor. Coordinates are in 16 px tiles.
// An object's (x, y) points to the top left of its footprint on the ground.
(() => {
  'use strict';
  const catalog = {
    window:  ['창문', 5, 1, 'wall', 64],
    board:   ['게시판', 3, 1, 'wall', 37],
    clock:   ['괘종시계', 1, 1, 'wall', 27],
    lamp:    ['벽등', 1, 1, 'wall', 21],
    door:    ['연구실 문', 2, 1, 'wall', 65],
    shelf:   ['책장', 3, 1, 'solid', 67],
    desk:    ['스탠드 책상', 4, 2, 'solid', 52],
    computer:['컴퓨터 책상', 4, 2, 'solid', 51],
    chair:   ['나무 의자', 1, 1, 'solid', 27],
    plant:   ['화분', 1, 1, 'solid', 40],
    sofa:    ['소파', 4, 1, 'solid', 32],
    cabinet: ['서랍장', 2, 1, 'solid', 38],
    stack:   ['책 더미', 1, 1, 'solid', 14],
    tea:     ['찻상', 2, 1, 'solid', 24],
    light:   ['장스탠드', 1, 1, 'solid', 53],
    box:     ['서류 상자', 2, 1, 'solid', 24],
    rug:     ['러그', 9, 5, 'mat', 80],
    runner:  ['작은 러그', 4, 2, 'mat', 32]
  };
  const tiles = { W: '벽', F: '마룻바닥', T: '석재 바닥', R: '카펫', X: '여백' };
  const fonts = {
    classic: '"Baskerville", "Baskerville Old Face", "Times New Roman", "NanumMyeongjo", "AppleMyungjo", Batang, serif',
    georgia: 'Georgia, "NanumMyeongjo", Batang, serif',
    palatino: '"Palatino Linotype", Palatino, "Book Antiqua", "NanumMyeongjo", Batang, serif',
    modern: '"Segoe UI", "Helvetica Neue", Arial, "Malgun Gothic", sans-serif'
  };
  const defaults = {
    version: 1,
    site: {
      name: 'Jiyun Oh', nameKo: '', affiliation: 'Department of Economics, Kyungpook National University', affiliationKo: '경북대학교 경제학과',
      bio: 'My research interests are in macroeconomics, firm heterogeneity, and behavioral economics. My recent work examines how sellers respond to lower offers in online resale markets.',
      bioKo: '거시경제학, 기업 이질성, 행동경제학에 관심을 두고 연구합니다. 최근에는 온라인 재판매 시장에서 판매자가 시세보다 낮은 가격 제안에 어떻게 반응하는지 살펴보았습니다.',
      email: 'dhwldbs5946@gmail.com', github: '', cv: 'cv.pdf',
      photo: 'assets/profile.jpg', photoZoom: 110, photoY: 48,
      font: 'classic', background: '#faf8f1', accent: '#823934', language: 'en',
      fields: [
        { title: 'Macroeconomics', titleKo: '거시경제학', text: 'How do changes in the decisions of households and firms add up to fluctuations in the economy?', textKo: '가계와 기업의 의사결정 변화가 어떻게 경제 전체의 변동으로 이어질까요?' },
        { title: 'Firm Heterogeneity', titleKo: '기업 이질성', text: 'Why do firms respond differently to the same economic shock, and how do those differences affect aggregate outcomes?', textKo: '같은 경제적 충격에 기업이 다르게 반응하는 이유는 무엇이며, 그 차이는 경제 전체에 어떤 영향을 미칠까요?' },
        { title: 'Behavioral Economics', titleKo: '행동경제학', text: 'How do beliefs and expectations influence the choices people make under uncertainty?', textKo: '불확실한 상황에서 믿음과 기대는 사람들의 선택에 어떤 영향을 미칠까요?' }
      ], papers: [{"title":"Why doesn’t scarcity guarantee seller power? Evidence from resale platform transactions","authors":"Jiyun Oh and Taehun Jung","journal":"Applied Economics Letters","year":"2026","url":"assets/resale-platforms.pdf","doi":"10.1080/13504851.2026.2773572","text":"Scarcity can strengthen sellers’ bargaining power in markets, but it does not always preserve it. Using approximately one million sneaker resale transactions from an auction platform, we examine how the interdependence of sellers’ decisions affects their bargaining power. Even among scarce products, sellers’ sensitivity to lower offers varies, shaping their ability to defend prevailing prices. Stronger sensitivity is associated with smaller subsequent declines in reference prices, whereas weaker sensitivity allows accepted discounts to enter future reference prices more widely. These findings suggest that sellers’ ability to defend prices depends on how their responses to lower offers interact through publicly observed transactions.","textKo":"희소성이 판매자의 협상력을 높일 수는 있지만, 그 힘이 항상 유지되는 것은 아닙니다. 경매 플랫폼의 운동화 재판매 거래 약 100만 건을 분석해 판매자들의 결정이 서로 어떻게 영향을 미치는지 살펴보았습니다. 희소한 상품이라도 낮은 가격 제안에 대한 판매자의 민감도는 달랐습니다. 민감도가 높을수록 이후 기준가격의 하락 폭이 작았고, 민감도가 낮을수록 할인된 거래가격이 이후 기준가격에 더 많이 반영되었습니다. 판매자가 가격을 지킬 수 있는지는 공개된 거래 내역을 통해 판매자들의 반응이 어떻게 맞물리는지에 달려 있습니다."}]
    },
    game: {
      width: 768, cols: 24, rows: 15, brightness: 100, lighting: 100, rain: 72,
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
    check(raw?.version === 1 && raw.site && raw.game, '버전 1의 홈페이지 설정 파일을 선택하세요.');
    const {site:s, game:g} = clone(raw);
    for (const group of [s, g, g.player, g.cat]) check(group && typeof group === 'object', '필수 항목이 없습니다.');
    for (const [group, schema] of [[s,defaults.site],[g,defaults.game],[g.player,defaults.game.player],[g.cat,defaults.game.cat]]) {
      for (const [key, sample] of Object.entries(schema)) {
        check(typeof group[key] === typeof sample, key + ' 형식을 확인하세요.');
        if (typeof sample === 'string' && sample.startsWith('#')) check(/^#[0-9a-f]{6}$/i.test(group[key]), '색상 코드를 확인하세요.');
        if (Array.isArray(sample)) check(Array.isArray(group[key]), key + ' 목록을 확인하세요.');
      }
    }
    check(s.name.trim() && ['en','ko'].includes(s.language) && Object.hasOwn(fonts,s.font), '이름, 언어, 서체를 확인하세요.');
    check(integer(s.photoZoom,100,180) && integer(s.photoY,0,100), '사진 설정을 확인하세요.');
    for (const item of [...s.papers,...s.fields]) {
      check(typeof item?.title === 'string' && Object.values(item).every(v => typeof v === 'string'), '논문과 연구 분야 입력을 확인하세요.');
      check(!item.url || link(item.url), '논문 링크는 파일 경로나 웹 주소로 입력하세요.');
    }
    check((!s.github || link(s.github)) && (!s.cv || link(s.cv)), '파일 경로나 웹 주소를 확인하세요.');
    check([s.photo,g.player.src,g.cat.src].every(v => !v || asset(v)), '이미지 파일을 확인하세요.');
    check(integer(g.cols,12,36) && integer(g.rows,9,24) && integer(g.width,320,1152), '방 크기를 확인하세요.');
    check(integer(g.brightness,50,155) && integer(g.lighting,0,160) && integer(g.rain,0,100), '조명 또는 비 설정을 확인하세요.');
    check(g.tiles.length === g.rows && g.tiles.every(r => typeof r === 'string' && r.length === g.cols && /^[WFTRX]+$/.test(r)), '타일맵을 확인하세요.');
    const ids = new Set();
    for (const item of g.sprites) {
      check(/^custom_[a-z0-9_]+$/.test(item.id) && !ids.has(item.id) && typeof item.name === 'string' && asset(item.src) && integer(item.w,1,10) && integer(item.h,1,10) && typeof item.solid === 'boolean', '추가한 스프라이트를 확인하세요.');
      ids.add(item.id);
    }
    check(g.objects.length <= g.cols * g.rows * 3, '오브젝트가 너무 많습니다.');
    for (const o of [...g.objects,g.player,g.cat]) {
      const d = (o === g.player || o === g.cat) ? {w:1,h:1} : info(g,o.type);
      check(d && integer(o.x,0,g.cols-d.w) && integer(o.y,0,g.rows-d.h), '방 바깥의 오브젝트를 확인하세요.');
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
