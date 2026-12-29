(function () {
  "use strict";

  const ATLAS = window.ATLAS;
  if (!ATLAS) {
    console.error("ATLAS data not loaded.");
    return;
  }

  const STORAGE_KEY = "reading_atlas_v2";
  const SVG_NS = "http://www.w3.org/2000/svg";
  const XLINK_NS = "http://www.w3.org/1999/xlink";

  // Vintage bookbinding palette for typographic covers / fallback
  const COVER_PALETTE = [
    ["#8b3a44", "#f7ece1"],
    ["#2f4858", "#f3efe6"],
    ["#5a6b4c", "#f4f1e6"],
    ["#9c6644", "#fbf5eb"],
    ["#4a4e69", "#f2e9e4"],
    ["#7f4f24", "#f8f1e7"],
    ["#355070", "#f4ede4"],
    ["#6d597a", "#f7f1ee"],
    ["#3d5a80", "#f5f2eb"],
    ["#8c4a32", "#faf0e6"],
    ["#4f6d7a", "#f4f6f7"],
    ["#6b4c3b", "#f8f0e5"]
  ];

  // Built-in fallback for famous authors without nationality brackets in CSV
  const FAMOUS_AUTHORS = {
    "司汤达": "FRA", "雨果": "FRA", "巴尔扎克": "FRA", "加缪": "FRA", "普鲁斯特": "FRA",
    "福楼拜": "FRA", "波伏娃": "FRA", "萨特": "FRA", "圣埃克苏佩里": "FRA", "大仲马": "FRA",
    "小仲马": "FRA", "莫泊桑": "FRA", "杜拉斯": "FRA", "罗曼·罗兰": "FRA", "左拉": "FRA",
    "波娃": "FRA", "西蒙.德.波娃": "FRA", "阿尔都塞": "FRA", "福柯": "FRA", "安妮·埃尔诺": "FRA",
    "莎士比亚": "GBR", "简·奥斯汀": "GBR", "狄更斯": "GBR", "毛姆": "GBR", "乔治·奥威尔": "GBR",
    "弗吉尼亚·伍尔夫": "GBR", "勃朗特": "GBR", "托尔金": "GBR", "阿加莎·克里斯蒂": "GBR", "石黑一雄": "GBR",
    "约翰·厄里": "GBR", "奈保尔": "GBR",
    "福克纳": "USA", "海明威": "USA", "菲茨杰拉德": "USA", "塞林格": "USA", "斯坦贝克": "USA",
    "马克·吐温": "USA", "麦尔维尔": "USA", "卡波特": "USA", "莫里森": "USA", "冯内古特": "USA",
    "纳博科夫": "USA", "哈珀·李": "USA", "杰克·伦敦": "USA", "梭罗": "USA", "爱伦·坡": "USA",
    "罗伯特·墨菲": "USA", "特德·姜": "USA",
    "托尔斯泰": "RUS", "陀思妥耶夫斯基": "RUS", "契诃夫": "RUS", "普希金": "RUS", "果戈理": "RUS",
    "屠格涅夫": "RUS", "布尔加科夫": "RUS", "帕斯捷尔纳克": "RUS", "索尔仁尼琴": "RUS", "高尔基": "RUS",
    "歌德": "DEU", "黑塞": "DEU", "托马斯·曼": "DEU", "雷马克": "DEU", "君特·格拉斯": "DEU",
    "尼采": "DEU", "叔本华": "DEU", "康德": "DEU", "茨威格": "AUT", "卡夫卡": "CZE",
    "米兰·昆德拉": "CZE", "卡尔维诺": "ITA", "埃科": "ITA", "但丁": "ITA", "费兰特": "ITA",
    "博尔赫斯": "ARG", "科塔萨尔": "ARG", "马尔克斯": "COL", "略萨": "PER", "波拉尼奥": "CHL",
    "聂鲁达": "CHL", "阿连德": "CHL", "胡安·鲁尔福": "MEX", "帕斯": "MEX",
    "村上春树": "JPN", "东野圭吾": "JPN", "川端康成": "JPN", "太宰治": "JPN", "三岛由纪夫": "JPN",
    "夏目漱石": "JPN", "芥川龙之介": "JPN", "谷崎润一郎": "JPN", "大江健三郎": "JPN", "松浦弥太郎": "JPN",
    "上野千鹤子": "JPN", "文春在线": "JPN", "伊坂幸太郎": "JPN",
    "韩江": "KOR", "韓江": "KOR", "赵南柱": "KOR", "金爱烂": "KOR", "李沧东": "KOR", "金草叶": "KOR",
    "张贵兴": "MYS", "黎紫书": "MYS", "黄锦树": "MYS",
    "果麦": "CHN", "新京报": "CHN", "林海音": "CHN", "白先勇": "CHN", "三毛": "CHN", "龙应台": "CHN", "当年明月": "CHN",
    "塞万提斯": "ESP", "萨拉马戈": "PRT", "佩索阿": "PRT", "乔伊斯": "IRL", "王尔德": "IRL",
    "贝克特": "IRL", "叶芝": "IRL", "帕慕克": "TUR", "胡赛尼": "AFG", "泰戈尔": "IND",
    "库切": "ZAF", "阿契贝": "NGA", "阿特伍德": "CAN", "门罗": "CAN",
    "安徒生": "DNK", "易卜生": "NOR", "克瑙斯高": "NOR", "巴克曼": "SWE", "托卡尔丘克": "POL",
    "辛波丝卡": "POL", "凯尔泰斯": "HUN", "马洛伊": "HUN", "阿列克谢耶维奇": "BLR"
  };

  // Extra nationality alias -> ISO overrides
  const EXTRA_ALIASES = {
    "古希腊": "GRC", "古罗马": "ITA", "罗马": "ITA",
    "苏联": "RUS", "前苏联": "RUS", "苏": "RUS", "沙俄": "RUS", "俄国": "RUS", "俄罗斯": "RUS",
    "奥匈": "AUT", "奥匈帝国": "AUT", "奥": "AUT",
    "中国台湾": "CHN", "台湾": "CHN", "台": "CHN",
    "中国香港": "CHN", "香港": "CHN", "港": "CHN",
    "中国澳门": "CHN", "澳门": "CHN", "澳": "CHN",
    "美籍华裔": "USA", "华裔美籍": "USA", "英籍日裔": "GBR", "日裔英籍": "GBR",
    "捷克斯洛伐克": "CZE", "波斯": "IRN", "巴勒斯坦": "ISR",
    "德意志": "DEU", "西德": "DEU", "东德": "DEU", "普鲁士": "DEU",
    "南斯拉夫": "SRB", "波黑": "SRB", "白俄": "BLR", "白俄罗斯": "BLR",
    "英": "GBR", "美": "USA", "法": "FRA", "德": "DEU", "日": "JPN", "俄": "RUS",
    "意": "ITA", "西": "ESP", "葡": "PRT", "荷": "NLD", "比": "BEL", "瑞": "CHE",
    "挪": "NOR", "丹": "DNK", "芬": "FIN", "波": "POL", "捷": "CZE", "匈": "HUN",
    "希": "GRC", "土": "TUR", "印": "IND", "韩": "KOR", "加": "CAN", "墨": "MEX",
    "巴": "BRA", "阿": "ARG", "秘": "PER", "智": "CHL", "哥": "COL", "埃": "EGY",
    "以": "ISR", "爱": "IRL", "越": "VNM", "泰": "THA", "新": "SGP", "马": "MYS"
  };

  // Curated Demo Books (every book has a rich review & realistic reading date)
  const DEFAULT_BOOKS = [
    {
      id: "demo-1",
      title: "红与黑",
      author: "[法] 司汤达",
      iso: "FRA",
      countryZh: "法国",
      lat: 47.2,
      lon: 2.4,
      rating: 5,
      date: "2024-02-05",
      comment: "“红与黑”这名字太好了，“献给幸运的少数人”。冲突都是存在主义。",
      cover: "https://img9.doubanio.com/view/subject/s/public/s29184396.jpg",
      url: "https://book.douban.com/subject/26897469/",
      featured: true
    },
    {
      id: "demo-2",
      title: "喧哗与骚动",
      author: "[美] 威廉·福克纳",
      iso: "USA",
      countryZh: "美国",
      lat: 34.4,
      lon: -89.5,
      rating: 4.5,
      date: "2025-11-21",
      comment: "福克纳的写作就像一场无尽的低语，意识流的现实与思绪解离得令人屏息。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s34408863.jpg",
      url: "https://book.douban.com/subject/26986887/",
      featured: true
    },
    {
      id: "demo-3",
      title: "公羊的节日",
      author: "[秘鲁] 马里奥·巴尔加斯·略萨",
      iso: "PER",
      countryZh: "秘鲁",
      lat: -9.2,
      lon: -75.0,
      rating: 5,
      date: "2025-07-11",
      comment: "文字带来的想象张力太狂暴了，多线叙事里的冲突和转折自然流淌。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s34493523.jpg",
      url: "https://book.douban.com/subject/34933181/",
      featured: true
    },
    {
      id: "demo-4",
      title: "百年孤独",
      author: "[哥伦比亚] 加西亚·马尔克斯",
      iso: "COL",
      countryZh: "哥伦比亚",
      lat: 4.6,
      lon: -74.1,
      rating: 5,
      date: "2019-03-11",
      comment: "马孔多在下雨，布恩迪亚家族七代人的循环宿命，像一场醒不来的拉美季风。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s27237850.jpg",
      url: "https://book.douban.com/subject/6082808/",
      featured: false
    },
    {
      id: "demo-5",
      title: "呼啸山庄",
      author: "[英] 艾米莉·勃朗特",
      iso: "GBR",
      countryZh: "英国",
      lat: 53.8,
      lon: -1.9,
      rating: 4,
      date: "2024-01-12",
      comment: "荒原上狂风一样的爱，面目全非却又无比诚实。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s6231340.jpg",
      url: "https://book.douban.com/subject/4898521/",
      featured: false
    },
    {
      id: "demo-6",
      title: "罪与罚",
      author: "[俄] 陀思妥耶夫斯基",
      iso: "RUS",
      countryZh: "俄罗斯",
      lat: 59.9,
      lon: 30.3,
      rating: 5,
      date: "2026-02-23",
      comment: "没有比陀笔下的爱与救赎更为动容的……在圣彼得堡的潮湿夏日里深刻流泪。",
      cover: "https://img9.doubanio.com/view/subject/s/public/s34711694.jpg",
      url: "https://book.douban.com/subject/25887912/",
      featured: true
    },
    {
      id: "demo-7",
      title: "我的天才女友",
      author: "[意] 埃莱娜·费兰特",
      iso: "ITA",
      countryZh: "意大利",
      lat: 40.8,
      lon: 14.2,
      rating: 5,
      date: "2022-02-23",
      comment: "那不勒斯炽热又粗粝的街巷，两个女孩互相照亮又彼此角力的一生。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s29164777.jpg",
      url: "https://book.douban.com/subject/26878124/",
      featured: false
    },
    {
      id: "demo-8",
      title: "挪威的森林",
      author: "[日] 村上春树",
      iso: "JPN",
      countryZh: "日本",
      lat: 35.7,
      lon: 139.7,
      rating: 5,
      date: "2022-05-18",
      comment: "死并非生的对立面，而作为生的一部分永存。",
      cover: "https://img2.doubanio.com/view/subject/s/public/s34412041.jpg",
      url: "https://book.douban.com/subject/27200257/",
      featured: false
    },
    {
      id: "demo-9",
      title: "局外人",
      author: "[法] 阿尔贝·加缪",
      iso: "FRA",
      countryZh: "法国",
      lat: 46.2,
      lon: 2.2,
      rating: 5,
      date: "2024-06-10",
      comment: "在刺眼的阿尔及尔阳光下，对抗荒诞最好的姿态依然是清醒而快乐地活。",
      cover: "https://img9.doubanio.com/view/subject/s/public/s4468484.jpg",
      url: "https://book.douban.com/subject/4908885/",
      featured: false
    },
    {
      id: "demo-10",
      title: "活着",
      author: "余华",
      iso: "CHN",
      countryZh: "中国",
      lat: 35.5,
      lon: 104.0,
      rating: 5,
      date: "2019-06-20",
      comment: "人是为了活着本身而活着的，而不是为了活着之外的任何事物所活着。",
      cover: "https://img9.doubanio.com/view/subject/s/public/s29869926.jpg",
      url: "https://book.douban.com/subject/4913064/",
      featured: true
    },
    {
      id: "demo-11",
      title: "重走",
      author: "杨潇",
      iso: "CHN",
      countryZh: "中国",
      lat: 34.5,
      lon: 103.5,
      rating: 5,
      date: "2024-08-15",
      comment: "沿着公路、河流和旧驿道徒步一千六百公里，在行走中重新打量西南联大。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s33878309.jpg",
      url: "https://book.douban.com/subject/35436901/",
      featured: false
    },
    {
      id: "demo-12",
      title: "耻",
      author: "[南非] J.M. 库切",
      iso: "ZAF",
      countryZh: "南非",
      lat: -30.5,
      lon: 24.5,
      rating: 4.5,
      date: "2026-03-19",
      comment: "克制又冷峻的视角——什么是人性，什么是真正承认另一个生命的人性。",
      cover: "https://img2.doubanio.com/view/subject/s/public/s34023001.jpg",
      url: "https://book.douban.com/subject/35571558/",
      featured: false
    },
    {
      id: "demo-13",
      title: "长日将尽",
      author: "[英] 石黑一雄",
      iso: "GBR",
      countryZh: "英国",
      lat: 51.5,
      lon: -0.1,
      rating: 5,
      date: "2025-10-11",
      comment: "极其克制的叙事，像黄昏里的一场体面雨，石黑一雄的人物塑造太动人了。",
      cover: "https://img3.doubanio.com/view/subject/s/public/s29738720.jpg",
      url: "https://book.douban.com/subject/30142261/",
      featured: false
    }
  ];

  // Refined 8-Color Qualitative Morandi Palette (Art Director spec: L* 79-84, zero ocean clash!)
  const LIT_COUNTRY_PALETTE = [
    ["#eccca4", "#c79e6d"], // 0 Apricot Ochre
    ["#cdd9bf", "#99ae88"], // 1 Botanical Sage
    ["#e8c2b8", "#c08f83"], // 2 Terracotta Rose
    ["#d6cee2", "#a498b8"], // 3 Antique Wisteria
    ["#eedba0", "#c5ad67"], // 4 Wheat Gold
    ["#d6dbb4", "#a2aa7b"], // 5 Olive Moss
    ["#e4bda6", "#bb8c72"], // 6 Clay Apricot
    ["#e2c7d0", "#b5909d"]  // 7 Blush Mauve
  ];
  const UNREAD_LAND_FILL = "#f5efe4";
  const UNREAD_LAND_STROKE = "#ddd0bc";

  // Neighbor anti-collision mapping for high-frequency reading countries
  const PINNED_ISO_COLOR = {
    CHN: 0, RUS: 1, JPN: 2, KOR: 4, IND: 5,
    USA: 6, CAN: 4, MEX: 1,
    GBR: 2, FRA: 3, DEU: 1, ITA: 0, ESP: 7, PRT: 4, POL: 5, IRL: 1,
    BRA: 1, ARG: 3, COL: 0, PER: 2, CHL: 4,
    ZAF: 0, EGY: 4, AUS: 6, NZL: 1, TUR: 7
  };

  function getCountryLitColor(iso) {
    if (!iso) return LIT_COUNTRY_PALETTE[0];
    if (Object.prototype.hasOwnProperty.call(PINNED_ISO_COLOR, iso)) {
      return LIT_COUNTRY_PALETTE[PINNED_ISO_COLOR[iso]];
    }
    let h = 2166136261;
    for (let i = 0; i < iso.length; i++) {
      h ^= iso.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return LIT_COUNTRY_PALETTE[Math.abs(h) % LIT_COUNTRY_PALETTE.length];
  }

  // Decode base64 binary masks
  function decodeBase64Bytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  const MASK_W = ATLAS.mask.w;
  const MASK_H = ATLAS.mask.h;
  const MASK_CELL = ATLAS.mask.cell;
  const LAND_MASK = decodeBase64Bytes(ATLAS.mask.land);
  const CN_MASK = decodeBase64Bytes(ATLAS.mask.cn);

  // Country indexes
  const COUNTRY_BY_ISO = new Map();
  const ALIAS_TO_COUNTRY = new Map();
  for (const c of ATLAS.countries) {
    COUNTRY_BY_ISO.set(c.iso, c);
    const keys = [c.zh, c.en, c.iso, ...(c.alias || [])];
    for (const k of keys) {
      if (!k) continue;
      ALIAS_TO_COUNTRY.set(String(k).trim().toLowerCase(), c);
    }
  }
  for (const [alias, iso] of Object.entries(EXTRA_ALIASES)) {
    const c = COUNTRY_BY_ISO.get(iso);
    if (c) ALIAS_TO_COUNTRY.set(alias.toLowerCase(), c);
  }

  // Keep mainland China centroid squarely on mainland shp
  const cnCountry = COUNTRY_BY_ISO.get("CHN");
  if (cnCountry) {
    cnCountry.lat = 35.5;
    cnCountry.lon = 104.0;
  }

  // Continent lookup for poetic summary
  const CONTINENT_BY_ISO = {
    CHN:"AS",JPN:"AS",KOR:"AS",PRK:"AS",MNG:"AS",IND:"AS",PAK:"AS",BGD:"AS",LKA:"AS",NPL:"AS",
    THA:"AS",VNM:"AS",MMR:"AS",LAO:"AS",KHM:"AS",MYS:"AS",SGP:"AS",IDN:"AS",PHL:"AS",AFG:"AS",
    IRN:"AS",IRQ:"AS",SAU:"AS",SYR:"AS",LBN:"AS",ISR:"AS",PSE:"AS",TUR:"AS",KAZ:"AS",UZB:"AS",
    GEO:"AS",ARM:"AS",
    GBR:"EU",FRA:"EU",DEU:"EU",ITA:"EU",ESP:"EU",PRT:"EU",NLD:"EU",BEL:"EU",CHE:"EU",AUT:"EU",
    SWE:"EU",NOR:"EU",DNK:"EU",FIN:"EU",ISL:"EU",IRL:"EU",POL:"EU",CZE:"EU",SVK:"EU",HUN:"EU",
    ROU:"EU",BGR:"EU",GRC:"EU",SRB:"EU",HRV:"EU",UKR:"EU",BLR:"EU",RUS:"EU",
    USA:"NA",CAN:"NA",MEX:"NA",CUB:"NA",JAM:"NA",HTI:"NA",GTM:"NA",CRI:"NA",
    COL:"SA",VEN:"SA",PER:"SA",CHL:"SA",ARG:"SA",BRA:"SA",URY:"SA",BOL:"SA",ECU:"SA",PRY:"SA",
    EGY:"AF",LBY:"AF",DZA:"AF",MAR:"AF",TUN:"AF",NGA:"AF",GHA:"AF",SEN:"AF",ETH:"AF",KEN:"AF",
    TZA:"AF",UGA:"AF",COD:"AF",ZAF:"AF",ZWE:"AF",MOZ:"AF",AGO:"AF",SDN:"AF",SOM:"AF",MDG:"AF",
    AUS:"OC",NZL:"OC"
  };

  function lonLatToXY(lon, lat) {
    return { x: (lon + 180) * 10, y: (84 - lat) * 10 };
  }

  // Keep South China Sea ten-dash line & Taiwan unobstructed
  function rectHitsProtectedSea(x, y, w, h, pad = 6) {
    const lon0 = (x - pad) / 10 - 180;
    const lon1 = (x + w + pad) / 10 - 180;
    const lat1 = 84 - (y - pad) / 10;
    const lat0 = 84 - (y + h + pad) / 10;
    return lon1 >= 108.0 && lon0 <= 123.5 && lat1 >= 2.5 && lat0 <= 25.5;
  }

  function rectLandRatio(x, y, w, h) {
    const lon0 = x / 10 - 180;
    const lon1 = (x + w) / 10 - 180;
    const lat1 = 84 - y / 10;
    const lat0 = 84 - (y + h) / 10;

    const ix0 = Math.max(0, Math.floor((lon0 + 180) / MASK_CELL));
    const ix1 = Math.min(MASK_W - 1, Math.floor((lon1 + 180) / MASK_CELL));
    const iy0 = Math.max(0, Math.floor((84 - lat1) / MASK_CELL));
    const iy1 = Math.min(MASK_H - 1, Math.floor((84 - lat0) / MASK_CELL));

    let total = 0;
    let land = 0;
    const step = Math.max(1, Math.floor((ix1 - ix0) / 8));
    for (let iy = iy0; iy <= iy1; iy += step) {
      const row = iy * MASK_W;
      for (let ix = ix0; ix <= ix1; ix += step) {
        total++;
        if (LAND_MASK[row + ix] || CN_MASK[row + ix]) land++;
      }
    }
    return total ? land / total : 0;
  }

  function hashColor(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return COVER_PALETTE[Math.abs(h) % COVER_PALETTE.length];
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Default 1x world shift: viewBox already reserves 260 SVG units of pure ocean on the right for the meridian timeline
  const DEFAULT_TX = 24;
  const DEFAULT_TY = 0;

  // Application State
  const state = {
    title: "ReadMap",
    customSummary: "",
    signature: "",
    isDemo: false,
    mode: "highlight",
    showGrid: true,
    selectedYear: null,       // Exact single-year filter when user clicks a year
    replayUpToYear: null,     // Cumulative <= year during Timeline Replay animation
    books: [],
    selectedBookId: null,
    tx: DEFAULT_TX,
    ty: DEFAULT_TY,
    zoom: 1,
    layoutItems: [],
    clusterOffsets: {},
    exportRatio: "current",
    exportZoom: 1.0,
    exportPanX: 0,
    exportPanY: 0
  };

  // DOM References
  const el = {
    paperGrainOverlay: document.getElementById("paperGrainOverlay"),
    demoBannerWrap: document.getElementById("demoBannerWrap"),
    btnDemoBanner: document.getElementById("btnDemoBanner"),
    btnShuffleHighlight: document.getElementById("btnShuffleHighlight"),
    btnList: document.getElementById("btnList"),
    unmatchedBadge: document.getElementById("unmatchedBadge"),
    btnImport: document.getElementById("btnImport"),
    btnExport: document.getElementById("btnExport"),
    stage: document.getElementById("stage"),
    svg: document.getElementById("mapSvg"),
    viewport: document.getElementById("viewport"),
    layerGraticule: document.getElementById("layerGraticule"),
    layerOceanLabels: document.getElementById("layerOceanLabels"),
    pathLandHaloOuter: document.getElementById("pathLandHaloOuter"),
    pathCnHaloOuter: document.getElementById("pathCnHaloOuter"),
    pathLandHaloMid: document.getElementById("pathLandHaloMid"),
    pathCnHaloMid: document.getElementById("pathCnHaloMid"),
    pathLandHaloInner: document.getElementById("pathLandHaloInner"),
    pathCnHaloInner: document.getElementById("pathCnHaloInner"),
    pathLand: document.getElementById("pathLand"),
    layerLitCountries: document.getElementById("layerLitCountries"),
    pathCnFill: document.getElementById("pathCnFill"),
    pathCnOutline: document.getElementById("pathCnOutline"),
    pathLandCoast: document.getElementById("pathLandCoast"),
    pathCnCoast: document.getElementById("pathCnCoast"),
    pathCnLines: document.getElementById("pathCnLines"),
    layerContinentBorders: document.getElementById("layerContinentBorders"),
    layerCountryCounts: document.getElementById("layerCountryCounts"),
    layerLeaders: document.getElementById("layerLeaders"),
    layerCards: document.getElementById("layerCards"),
    dropOverlay: document.getElementById("dropOverlay"),
    btnZoomIn: document.getElementById("btnZoomIn"),
    btnZoomOut: document.getElementById("btnZoomOut"),
    btnResetView: document.getElementById("btnResetView"),
    yearTimeline: document.getElementById("yearTimeline"),
    btnTimelinePlay: document.getElementById("btnTimelinePlay"),
    ytTrack: document.getElementById("ytTrack"),
    ytActiveDot: document.getElementById("ytActiveDot"),
    ytItems: document.getElementById("ytItems"),
    mapCaption: document.getElementById("mapCaption"),
    captionTitle: document.getElementById("captionTitle"),
    captionSummary: document.getElementById("captionSummary"),
    bookTooltip: document.getElementById("bookTooltip"),
    mapSignature: document.getElementById("mapSignature"),
    drawer: document.getElementById("drawer"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerBody: document.getElementById("drawerBody"),
    btnCloseDrawer: document.getElementById("btnCloseDrawer"),
    csvFileInput: document.getElementById("csvFileInput"),
    coverFileInput: document.getElementById("coverFileInput"),
    importModal: document.getElementById("importModal"),
    importDemoNotice: document.getElementById("importDemoNotice"),
    importModeGroup: document.getElementById("importModeGroup"),
    importDropZone: document.getElementById("importDropZone"),
    btnLoadDemo: document.getElementById("btnLoadDemo"),
    btnClearAll: document.getElementById("btnClearAll"),
    exportModal: document.getElementById("exportModal"),
    exportPreviewStage: document.getElementById("exportPreviewStage"),
    exportPreviewCanvas: document.getElementById("exportPreviewCanvas"),
    exportThirdsGrid: document.getElementById("exportThirdsGrid"),
    exportPreviewLoading: document.getElementById("exportPreviewLoading"),
    exportPreviewMeta: document.getElementById("exportPreviewMeta"),
    btnExpZoomIn: document.getElementById("btnExpZoomIn"),
    btnExpZoomOut: document.getElementById("btnExpZoomOut"),
    btnExpReset: document.getElementById("btnExpReset"),
    exportRatioGroup: document.getElementById("exportRatioGroup"),
    exportRatioThumb: document.getElementById("exportRatioThumb"),
    expShowTitle: document.getElementById("expShowTitle"),
    expShowGrid: document.getElementById("expShowGrid"),
    expCaptionFields: document.getElementById("expCaptionFields"),
    expTitleInput: document.getElementById("expTitleInput"),
    expTitleCount: document.getElementById("expTitleCount"),
    expSummaryInput: document.getElementById("expSummaryInput"),
    expSummaryCount: document.getElementById("expSummaryCount"),
    btnResetSummary: document.getElementById("btnResetSummary"),
    expSignatureInput: document.getElementById("expSignatureInput"),
    expSigCount: document.getElementById("expSigCount"),
    btnDoExportPng: document.getElementById("btnDoExportPng"),
    btnCopyExportPng: document.getElementById("btnCopyExportPng"),
    btnDoExportSvg: document.getElementById("btnDoExportSvg"),
    toast: document.getElementById("toast")
  };

  // =========================================================
  // Toast (Smooth top pill — never overlaps bottom caption!)
  // =========================================================
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.setAttribute("aria-hidden", "false");
    el.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("is-visible");
      el.toast.setAttribute("aria-hidden", "true");
    }, duration);
  }

  // =========================================================
  // Archival Paper Grain Generator (Cached once for both live UI & PNG export!)
  // =========================================================
  let paperGrainCanvas = null;
  function getPaperGrainCanvas() {
    if (!paperGrainCanvas) {
      paperGrainCanvas = document.createElement("canvas");
      paperGrainCanvas.width = 160;
      paperGrainCanvas.height = 160;
      const gctx = paperGrainCanvas.getContext("2d");
      const imgData = gctx.createImageData(160, 160);
      const d = imgData.data;
      let seed = 4219;
      for (let i = 0; i < d.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const v = (seed >>> 24) & 255;
        d[i] = 74;
        d[i + 1] = 98;
        d[i + 2] = 116;
        d[i + 3] = v > 148 ? Math.round((v - 148) * 0.145) : 0;
      }
      gctx.putImageData(imgData, 0, 0);
    }
    return paperGrainCanvas;
  }

  function initPaperGrain() {
    if (!el.paperGrainOverlay) return;
    const c = getPaperGrainCanvas();
    el.paperGrainOverlay.style.backgroundImage = `url(${c.toDataURL("image/png")})`;
  }

  // =========================================================
  // State Persistence & Demo Mode Lifecycle
  // =========================================================
  function saveState() {
    try {
      const payload = {
        title: state.title,
        customSummary: state.customSummary,
        signature: state.signature,
        isDemo: state.isDemo,
        mode: state.mode,
        showGrid: state.showGrid,
        books: state.books
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn("Failed to save state:", e);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (typeof data.title === "string") {
          state.title = (data.title === "Reading Atlas" || data.title === "Reading, Thinking, Traveling")
            ? "ReadMap"
            : data.title;
        }
        if (typeof data.customSummary === "string") state.customSummary = data.customSummary;
        if (typeof data.signature === "string") {
          state.signature = data.signature === "@your_id" ? "" : data.signature;
        }
        if (typeof data.showGrid === "boolean") state.showGrid = data.showGrid;
        if (Array.isArray(data.books)) {
          state.books = data.books;
          if (typeof data.isDemo === "boolean") {
            state.isDemo = data.isDemo;
          } else {
            state.isDemo = data.books.length > 0 && data.books.every(b => String(b.id || "").startsWith("demo-"));
          }
          return;
        }
      }
    } catch (e) {
      console.warn("Failed to load state:", e);
    }
    state.books = DEFAULT_BOOKS.map(b => ({ ...b }));
    state.isDemo = true;
  }

  function syncDemoAndPrimaryUI() {
    if (el.demoBannerWrap) {
      el.demoBannerWrap.classList.toggle("is-hidden", !state.isDemo);
    }
    // Dynamic Single Primary Accent: Demo emphasizes Import; Personal emphasizes Export
    if (el.btnImport && el.btnExport) {
      el.btnImport.classList.toggle("primary-btn", state.isDemo);
      el.btnExport.classList.toggle("primary-btn", !state.isDemo);
    }
    if (el.importDemoNotice) {
      el.importDemoNotice.classList.toggle("hidden", !state.isDemo);
    }
    if (el.importModeGroup) {
      el.importModeGroup.classList.toggle("hidden", state.isDemo);
    }
  }

  // =========================================================
  // Static Basemap & Persistent Country Paths
  // =========================================================
  const CONTINENT_BORDERS = [
    [[68.8, 66.2], [66.5, 62.6], [64.4, 59.6], [61.5, 59.3], [58.0, 59.5], [54.6, 58.9], [51.3, 58.5], [51.3, 55.0], [51.2, 51.4], [49.0, 51.2], [47.0, 51.8]],
    [[40.6, 49.6], [41.8, 46.5], [43.0, 43.0], [44.2, 39.2]],
    [[31.25, 32.3], [29.9, 32.55]],
    [[8.65, -77.35], [7.8, -77.7], [7.22, -77.88]],
    [[-2.6, 141.0], [-9.1, 141.0]]
  ];

  function buildContinentBorderPathD(coords) {
    return coords.map(([lat, lon], idx) => {
      const pt = lonLatToXY(lon, lat);
      return `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }).join(" ");
  }

  const OCEAN_LABELS = [
    { lines: ["ARCTIC OCEAN"], lat: 82.6, lon: 42, size: 28 },
    { lines: ["PACIFIC", "OCEAN"], lat: 4.5, lon: -136, size: 35 },
    { lines: ["PACIFIC", "OCEAN"], lat: 12.0, lon: 152, size: 35 },
    { lines: ["ATLANTIC", "OCEAN"], lat: 28.5, lon: -42, size: 35 },
    { lines: ["ATLANTIC", "OCEAN"], lat: -24.5, lon: -19, size: 35 },
    { lines: ["INDIAN", "OCEAN"], lat: -15.5, lon: 76, size: 35 }
  ];

  // Persistent map of ISO -> SVGPathElement (never destroyed on year switch -> smooth watercolor transitions!)
  const countryPathMap = new Map();
  let exportBasemapCache = null;

  function invalidateExportBasemapCache() {
    exportBasemapCache = null;
  }

  function initBasemap() {
    // 3-layer coastal watercolor halos
    el.pathLandHaloOuter.setAttribute("d", ATLAS.landD);
    el.pathCnHaloOuter.setAttribute("d", ATLAS.cnOutD);
    el.pathLandHaloMid.setAttribute("d", ATLAS.landD);
    el.pathCnHaloMid.setAttribute("d", ATLAS.cnOutD);
    el.pathLandHaloInner.setAttribute("d", ATLAS.landD);
    el.pathCnHaloInner.setAttribute("d", ATLAS.cnOutD);

    // Parchment land + copperplate outer coastlines + cinnabar ten-dash line
    el.pathLand.setAttribute("d", ATLAS.landD);
    el.pathCnFill.setAttribute("d", ATLAS.cnD);
    el.pathCnOutline.setAttribute("d", ATLAS.cnOutD);
    el.pathLandCoast.setAttribute("d", ATLAS.landD);
    el.pathCnCoast.setAttribute("d", ATLAS.cnOutD);
    el.pathCnLines.setAttribute("d", ATLAS.lineD);

    // Persistent non-China country paths (initialized transparent; lit via CSS fill/opacity transitions)
    countryPathMap.set("CHN", el.pathCnFill);
    if (el.layerLitCountries && ATLAS.countryPaths) {
      const cFrag = document.createDocumentFragment();
      for (const [iso, d] of Object.entries(ATLAS.countryPaths)) {
        const p = document.createElementNS(SVG_NS, "path");
        p.setAttribute("d", d);
        p.setAttribute("class", "country-lit-path");
        p.setAttribute("fill", UNREAD_LAND_FILL);
        p.setAttribute("stroke", "transparent");
        p.setAttribute("stroke-width", "1.0");
        p.setAttribute("stroke-linejoin", "round");
        p.setAttribute("opacity", "0");
        p.style.pointerEvents = "none";
        p.dataset.iso = iso;
        countryPathMap.set(iso, p);
        cFrag.appendChild(p);
      }
      el.layerLitCountries.appendChild(cFrag);
    }

    // 30-degree delicate graticule lines (separate from ocean labels!)
    const gFrag = document.createDocumentFragment();
    for (let lon = -150; lon <= 150; lon += 30) {
      const x = (lon + 180) * 10;
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", x);
      line.setAttribute("y1", -240);
      line.setAttribute("x2", x);
      line.setAttribute("y2", ATLAS.H + 300);
      line.setAttribute("stroke", "#99bdd0");
      line.setAttribute("stroke-width", "0.78");
      line.setAttribute("opacity", "0.48");
      gFrag.appendChild(line);
    }
    for (let lat = -30; lat <= 60; lat += 30) {
      const y = (84 - lat) * 10;
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", -300);
      line.setAttribute("y1", y);
      line.setAttribute("x2", ATLAS.W + 300);
      line.setAttribute("y2", y);
      line.setAttribute("stroke", "#99bdd0");
      line.setAttribute("stroke-width", "0.78");
      line.setAttribute("opacity", "0.48");
      gFrag.appendChild(line);
    }
    el.layerGraticule.appendChild(gFrag);

    // Italic English ocean typography in its own always-visible layer
    const oFrag = document.createDocumentFragment();
    for (const oc of OCEAN_LABELS) {
      const pt = lonLatToXY(oc.lon, oc.lat);
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("x", pt.x.toFixed(1));
      t.setAttribute("y", pt.y.toFixed(1));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", "#47748f");
      t.setAttribute("font-size", String(oc.size));
      t.setAttribute("font-style", "italic");
      t.setAttribute("font-weight", "500");
      t.setAttribute("letter-spacing", "4.6");
      t.setAttribute("font-family", "'Cormorant Garamond', 'Baskerville', Georgia, serif");
      t.setAttribute("opacity", "0.66");
      t.style.pointerEvents = "none";
      oc.lines.forEach((lineText, idx) => {
        const tspan = document.createElementNS(SVG_NS, "tspan");
        tspan.setAttribute("x", pt.x.toFixed(1));
        tspan.setAttribute("dy", idx === 0 ? "0" : String(Math.round(oc.size * 1.24)));
        tspan.textContent = lineText;
        t.appendChild(tspan);
      });
      oFrag.appendChild(t);
    }
    el.layerOceanLabels.appendChild(oFrag);

    // Antique bronze dashed inter-continental dividers
    if (el.layerContinentBorders) {
      const cbFrag = document.createDocumentFragment();
      for (const coords of CONTINENT_BORDERS) {
        const p = document.createElementNS(SVG_NS, "path");
        p.setAttribute("d", buildContinentBorderPathD(coords));
        p.setAttribute("fill", "none");
        p.setAttribute("stroke", "#8e7d6b");
        p.setAttribute("stroke-width", "1.35");
        p.setAttribute("stroke-dasharray", "4 5");
        p.setAttribute("stroke-linecap", "round");
        p.setAttribute("stroke-linejoin", "round");
        p.setAttribute("opacity", "0.56");
        cbFrag.appendChild(p);
      }
      el.layerContinentBorders.appendChild(cbFrag);
    }
  }

  // =========================================================
  // Fluid Camera Physics Engine (Damped Zoom, Pan Inertia, Rubber-Band, Log Fly-To)
  // =========================================================
  function clientToSvg(clientX, clientY) {
    const pt = el.svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = el.svg.getScreenCTM();
    if (!ctm) return { x: ATLAS.W / 2, y: ATLAS.H / 2 };
    const inv = pt.matrixTransform(ctm.inverse());
    return { x: inv.x, y: inv.y };
  }

  function getClampBounds(zoom) {
    if (zoom <= 1.001) {
      return { minTx: DEFAULT_TX, maxTx: DEFAULT_TX, minTy: DEFAULT_TY, maxTy: DEFAULT_TY };
    }
    const padX = ATLAS.W * 0.05;
    const padY = ATLAS.H * 0.05;
    return {
      minTx: ATLAS.W - ATLAS.W * zoom - padX,
      maxTx: padX,
      minTy: ATLAS.H - ATLAS.H * zoom - padY,
      maxTy: padY
    };
  }

  function clampPoint(tx, ty, zoom) {
    const b = getClampBounds(zoom);
    return {
      tx: Math.max(b.minTx, Math.min(b.maxTx, tx)),
      ty: Math.max(b.minTy, Math.min(b.maxTy, ty))
    };
  }

  function easeOutExpo(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  const camera = {
    targetTx: DEFAULT_TX,
    targetTy: DEFAULT_TY,
    targetZoom: 1,
    vx: 0,
    vy: 0,
    coasting: false,
    flyAnim: null,
    rafId: null,
    lastTs: 0,
    isMoving: false,
    layoutCommitTimer: null,
    lastLayoutZoom: 1,
    isExpanded: false, // Hysteresis state (>=2.6 expands, <2.35 collapses)

    applyNow() {
      el.viewport.setAttribute(
        "transform",
        `translate(${state.tx.toFixed(2)}, ${state.ty.toFixed(2)}) scale(${state.zoom.toFixed(4)})`
      );
    },

    setMoving(flag) {
      if (this.isMoving === flag) return;
      this.isMoving = flag;
      el.svg.classList.toggle("is-camera-moving", flag);
    },

    cancelFly() {
      this.flyAnim = null;
      this.coasting = false;
      this.vx = 0;
      this.vy = 0;
    },

    syncTargetsToCurrent() {
      this.targetTx = state.tx;
      this.targetTy = state.ty;
      this.targetZoom = state.zoom;
    },

    zoomAt(svgX, svgY, factor) {
      this.cancelFly();
      hideBookTooltip();
      const oldZ = this.targetZoom;
      const newZ = Math.max(1.0, Math.min(7.5, oldZ * factor));
      const ratio = newZ / oldZ;
      const rawTx = svgX - (svgX - this.targetTx) * ratio;
      const rawTy = svgY - (svgY - this.targetTy) * ratio;
      const clamped = clampPoint(rawTx, rawTy, newZ);
      this.targetZoom = newZ;
      this.targetTx = clamped.tx;
      this.targetTy = clamped.ty;
      this.ensureLoop();
    },

    flyTo(worldX, worldY, targetZoom, duration = 480) {
      this.cancelFly();
      hideBookTooltip();
      const z1 = Math.max(1.0, Math.min(7.5, targetZoom));
      const rawTx1 = z1 <= 1.001 ? DEFAULT_TX : ATLAS.W / 2 - worldX * z1;
      const rawTy1 = z1 <= 1.001 ? DEFAULT_TY : ATLAS.H / 2 - worldY * z1;
      const clamped1 = clampPoint(rawTx1, rawTy1, z1);

      const cx0 = (ATLAS.W / 2 - state.tx) / state.zoom;
      const cy0 = (ATLAS.H / 2 - state.ty) / state.zoom;
      const cx1 = (ATLAS.W / 2 - clamped1.tx) / z1;
      const cy1 = (ATLAS.H / 2 - clamped1.ty) / z1;

      this.flyAnim = {
        startTime: performance.now(),
        duration,
        z0: state.zoom,
        z1,
        cx0,
        cy0,
        cx1,
        cy1,
        tx1: clamped1.tx,
        ty1: clamped1.ty
      };
      this.targetZoom = z1;
      this.targetTx = clamped1.tx;
      this.targetTy = clamped1.ty;
      this.ensureLoop();
    },

    resetAnimated() {
      this.flyTo(ATLAS.W / 2, ATLAS.H / 2, 1.0, 440);
    },

    startInertia(vx, vy) {
      this.flyAnim = null;
      this.vx = vx;
      this.vy = vy;
      const clamped = clampPoint(state.tx, state.ty, state.zoom);
      const outOfBounds = Math.abs(clamped.tx - state.tx) > 0.5 || Math.abs(clamped.ty - state.ty) > 0.5;
      if (Math.hypot(vx, vy) > 0.08 || outOfBounds) {
        this.coasting = true;
        this.ensureLoop();
      } else {
        this.syncTargetsToCurrent();
        updateViewportCulling();
      }
    },

    checkLayoutCommit(immediate = false) {
      const crossedExpand = !this.isExpanded && state.zoom >= 2.6;
      const crossedCollapse = this.isExpanded && state.zoom < 2.35;
      if (crossedExpand || crossedCollapse) {
        const prevExpanded = this.isExpanded;
        this.isExpanded = crossedExpand ? true : false;
        this.lastLayoutZoom = state.zoom;
        clearTimeout(this.layoutCommitTimer);
        renderCards({ reason: !prevExpanded && this.isExpanded ? "expand" : "collapse" });
        return;
      }

      const relDiff = Math.abs(state.zoom - this.lastLayoutZoom) / Math.max(0.1, this.lastLayoutZoom);
      if (relDiff > 0.14) {
        clearTimeout(this.layoutCommitTimer);
        if (immediate) {
          this.lastLayoutZoom = state.zoom;
          renderCards({ reason: "zoom" });
        } else {
          this.layoutCommitTimer = setTimeout(() => {
            this.lastLayoutZoom = state.zoom;
            renderCards({ reason: "zoom" });
          }, 140);
        }
      }
    },

    ensureLoop() {
      if (this.rafId) return;
      this.lastTs = performance.now();
      this.setMoving(true);
      this.rafId = requestAnimationFrame((ts) => this.tick(ts));
    },

    tick(now) {
      this.rafId = null;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      let keepRunning = false;

      if (this.flyAnim) {
        const a = this.flyAnim;
        const p = Math.min(1, (now - a.startTime) / a.duration);
        const e = easeOutExpo(p);
        state.zoom = a.z0 * Math.pow(a.z1 / a.z0, e);
        const cx = a.cx0 + (a.cx1 - a.cx0) * e;
        const cy = a.cy0 + (a.cy1 - a.cy0) * e;
        state.tx = ATLAS.W / 2 - cx * state.zoom;
        state.ty = ATLAS.H / 2 - cy * state.zoom;

        if (p >= 1) {
          state.zoom = a.z1;
          state.tx = a.tx1;
          state.ty = a.ty1;
          this.flyAnim = null;
          this.syncTargetsToCurrent();
          this.checkLayoutCommit(true);
        } else {
          keepRunning = true;
          // Trigger cluster expand/collapse smoothly mid-flight when crossing threshold
          if ((!this.isExpanded && state.zoom >= 2.6) || (this.isExpanded && state.zoom < 2.35)) {
            this.checkLayoutCommit(false);
          }
        }
      } else if (this.coasting) {
        const decay = Math.exp(-6.5 * dt);
        state.tx += this.vx * (dt * 1000);
        state.ty += this.vy * (dt * 1000);
        this.vx *= decay;
        this.vy *= decay;

        const clamped = clampPoint(state.tx, state.ty, state.zoom);
        const dx = clamped.tx - state.tx;
        const dy = clamped.ty - state.ty;
        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
          const rebound = 1 - Math.exp(-12.5 * dt);
          state.tx += dx * rebound;
          state.ty += dy * rebound;
          this.vx *= 0.72;
          this.vy *= 0.72;
        }
        this.syncTargetsToCurrent();

        if (Math.hypot(this.vx, this.vy) > 0.055 || Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          keepRunning = true;
        } else {
          state.tx = clamped.tx;
          state.ty = clamped.ty;
          this.vx = 0;
          this.vy = 0;
          this.coasting = false;
          this.syncTargetsToCurrent();
        }
      } else {
        // Exponential damped zoom/pan convergence
        const k = 1 - Math.exp(-14.5 * dt);
        state.zoom += (this.targetZoom - state.zoom) * k;
        state.tx += (this.targetTx - state.tx) * k;
        state.ty += (this.targetTy - state.ty) * k;

        const dz = Math.abs(this.targetZoom - state.zoom);
        const dx = Math.abs(this.targetTx - state.tx);
        const dy = Math.abs(this.targetTy - state.ty);

        if (dz > 0.001 || dx > 0.35 || dy > 0.35) {
          keepRunning = true;
          this.checkLayoutCommit(false);
        } else {
          state.zoom = this.targetZoom;
          state.tx = this.targetTx;
          state.ty = this.targetTy;
          this.checkLayoutCommit(true);
        }
      }

      this.applyNow();
      if (keepRunning) {
        this.rafId = requestAnimationFrame((ts) => this.tick(ts));
      } else {
        this.setMoving(false);
        updateViewportCulling();
      }
    }
  };

  function resetViewImmediate() {
    camera.cancelFly();
    state.zoom = 1;
    state.tx = DEFAULT_TX;
    state.ty = DEFAULT_TY;
    camera.syncTargetsToCurrent();
    camera.isExpanded = false;
    camera.lastLayoutZoom = 1;
    camera.applyNow();
    renderCards({ reason: "reset" });
  }

  let renderRaf = null;
  function scheduleRenderCards(opts = {}) {
    if (renderRaf) return;
    renderRaf = requestAnimationFrame(() => {
      renderRaf = null;
      renderCards(opts);
    });
  }

  // =========================================================
  // CSV Parser & Cross-Platform Smart Deduplication
  // =========================================================
  function parseCSV(text) {
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field);
          field = "";
        } else if (ch === "\r") {
          if (text[i + 1] === "\n") i++;
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else if (ch === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }
    return rows.filter(r => r.some(cell => cell.trim() !== ""));
  }

  function matchCountryFromAuthor(authorRaw, explicitCountry = "") {
    if (explicitCountry) {
      const hit = ALIAS_TO_COUNTRY.get(explicitCountry.trim().toLowerCase());
      if (hit) return hit;
    }
    const author = String(authorRaw || "").trim();
    if (!author) return null;

    const bracketRe = /[\[\(（【［〔<「]\s*([^\]\)）】］〕>」]{1,12}?)\s*[\]\)）】］〕>」]/g;
    let m;
    while ((m = bracketRe.exec(author)) !== null) {
      const rawToken = m[1].trim();
      const token = rawToken.replace(/国$/, "");
      const hit = ALIAS_TO_COUNTRY.get(rawToken.toLowerCase()) || ALIAS_TO_COUNTRY.get(token.toLowerCase());
      if (hit) return hit;
    }

    for (const [name, iso] of Object.entries(FAMOUS_AUTHORS)) {
      if (author.includes(name)) {
        const hit = COUNTRY_BY_ISO.get(iso);
        if (hit) return hit;
      }
    }

    const primary = author.split(/[\/／、,，;；]/)[0].trim().replace(/(著|编著|编|主编|译|绘)$/, "").trim();
    if (/^[\u4e00-\u9fff]{2,4}$/.test(primary) && !author.includes("·") && !author.includes("•")) {
      return COUNTRY_BY_ISO.get("CHN") || null;
    }
    return null;
  }

  function normalizeDate(raw) {
    if (!raw) return "";
    const s = String(raw).trim().replace(/\//g, "-");
    const m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  }

  function normalizeBookKey(title) {
    return String(title || "")
      .trim()
      .split(/[:：—–]/)[0]
      .replace(/[\(（\[【][^\)）\]】]*[\)）\]】]/g, "")
      .replace(/[\s·•・,，.。!！?？《》「」"'`\-_]/g, "")
      .toLowerCase();
  }

  function mergeOneBook(existing, incoming) {
    if (!existing.cover && incoming.cover) existing.cover = incoming.cover;
    if ((incoming.rating || 0) > (existing.rating || 0)) existing.rating = incoming.rating;
    if (!existing.date && incoming.date) existing.date = incoming.date;
    if (!existing.url && incoming.url) existing.url = incoming.url;
    if (!existing.author && incoming.author) existing.author = incoming.author;
    if (!existing.iso && incoming.iso) {
      existing.iso = incoming.iso;
      existing.countryZh = incoming.countryZh;
      existing.lat = incoming.lat;
      existing.lon = incoming.lon;
    }
    const c1 = (existing.comment || "").trim();
    const c2 = (incoming.comment || "").trim();
    if (c2 && !c1) {
      existing.comment = c2;
    } else if (c2 && c1 && !c1.includes(c2) && !c2.includes(c1)) {
      existing.comment = `${c1}\n\n${c2}`;
    }
  }

  function mergeBooksSmart(incomingList, requestedMode = "append") {
    stopTimelineReplay();
    // Critical UX fix: importing into Demo state automatically clears demo books!
    const effectiveMode = state.isDemo ? "replace" : requestedMode;
    let added = 0;
    let merged = 0;
    const base = effectiveMode === "replace" ? [] : [...state.books];
    const keyMap = new Map();
    for (const b of base) {
      const k = normalizeBookKey(b.title);
      if (k) keyMap.set(k, b);
    }

    for (const item of incomingList) {
      const k = normalizeBookKey(item.title);
      if (k && keyMap.has(k)) {
        mergeOneBook(keyMap.get(k), item);
        merged++;
      } else {
        base.push(item);
        if (k) keyMap.set(k, item);
        added++;
      }
    }

    state.books = base;
    state.isDemo = false;
    state.selectedBookId = null;
    state.selectedYear = null;
    state.replayUpToYear = null;
    state.clusterOffsets = {};
    invalidateExportBasemapCache();
    saveState();
    syncDemoAndPrimaryUI();
    updateUnmatchedBadge();
    resetViewImmediate();
    return { added, merged, replacedDemo: effectiveMode === "replace" };
  }

  function importCSVText(csvText, mode = "append") {
    const rows = parseCSV(csvText);
    if (rows.length < 2) {
      showToast("CSV 内容为空或格式不正确");
      return;
    }

    const header = rows[0].map(h => h.trim());
    const findCol = (...names) => {
      for (const n of names) {
        const idx = header.findIndex(h => h.toLowerCase() === n.toLowerCase());
        if (idx !== -1) return idx;
      }
      return -1;
    };

    const idxCover = findCol("封面", "cover", "image");
    const idxTitle = findCol("标题", "书名", "title", "name");
    const idxRating = findCol("个人评分", "评分", "rating", "score");
    const idxDate = findCol("打分日期", "阅读日期", "日期", "date");
    const idxComment = findCol("我的短评", "短评", "书评", "comment", "review", "note");
    const idxAuthor = findCol("作者", "author");
    const idxUrl = findCol("条目链接", "链接", "url", "link");
    const idxCountry = findCol("国家", "地区", "country");

    if (idxTitle === -1) {
      showToast("未找到「标题」或「书名」列，请确认是豆瓣或微信读书导出的 CSV");
      return;
    }

    const imported = [];
    let skippedBanned = 0;
    let unmatched = 0;

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const title = (r[idxTitle] || "").trim();
      if (!title) continue;
      if (title === "被封禁的图书" || title === "未知图书") {
        skippedBanned++;
        continue;
      }

      const author = idxAuthor !== -1 ? (r[idxAuthor] || "").trim() : "";
      const cover = idxCover !== -1 ? (r[idxCover] || "").trim() : "";
      const ratingNum = parseFloat(idxRating !== -1 ? (r[idxRating] || "").trim() : "");
      const rating = !isNaN(ratingNum) && ratingNum > 0 ? Math.min(5, Math.round(ratingNum * 2) / 2) : 0;
      const date = idxDate !== -1 ? normalizeDate(r[idxDate]) : "";
      const comment = idxComment !== -1 ? (r[idxComment] || "").trim() : "";
      const url = idxUrl !== -1 ? (r[idxUrl] || "").trim() : "";
      const explicitCountry = idxCountry !== -1 ? (r[idxCountry] || "").trim() : "";

      const country = matchCountryFromAuthor(author, explicitCountry);
      if (!country) unmatched++;

      imported.push({
        id: `b-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        author,
        iso: country ? country.iso : null,
        countryZh: country ? country.zh : "",
        lat: country ? country.lat : null,
        lon: country ? country.lon : null,
        rating,
        date,
        comment,
        cover,
        url,
        featured: false
      });
    }

    if (imported.length === 0) {
      showToast("未在 CSV 中解析到有效书目");
      return;
    }

    const { added, merged, replacedDemo } = mergeBooksSmart(imported, mode);
    let msg = replacedDemo ? `已点亮你的阅读版图 · 共 ${added} 本书` : `新增 ${added} 本书`;
    if (merged > 0) msg += `（智能去重合并 ${merged} 本）`;
    if (skippedBanned > 0) msg += `，跳过 ${skippedBanned} 本下架条目`;
    if (unmatched > 0) msg += `，${unmatched} 本待手动定位`;
    showToast(msg, 4200);
  }

  // =========================================================
  // Meridian Year Timeline (Persistent + Glide Dot + Scrub + Timeline Replay)
  // =========================================================
  function getBookYear(b) {
    if (!b || !b.date) return null;
    const m = String(b.date).match(/(\d{4})/);
    return m ? m[1] : null;
  }

  function getAvailableYears() {
    const yearsSet = new Set();
    for (const b of state.books) {
      const y = getBookYear(b);
      if (y) yearsSet.add(y);
    }
    return Array.from(yearsSet).sort((a, b) => Number(a) - Number(b));
  }

  function getVisibleBooks() {
    if (state.replayUpToYear) {
      const maxY = Number(state.replayUpToYear);
      return state.books.filter(b => {
        const y = getBookYear(b);
        return y && Number(y) <= maxY;
      });
    }
    if (!state.selectedYear) return state.books;
    return state.books.filter(b => getBookYear(b) === state.selectedYear);
  }

  let cachedTimelineSig = "";
  let replayTimer = null;
  let isReplaying = false;

  function updateTimelineActiveVisuals() {
    if (!el.ytItems || !el.ytActiveDot) return;
    const activeVal = state.replayUpToYear || state.selectedYear || "";
    let activeBtn = null;
    el.ytItems.querySelectorAll(".yt-item").forEach(btn => {
      const match = (btn.dataset.year || "") === activeVal;
      btn.classList.toggle("active", match);
      if (match) activeBtn = btn;
    });
    if (activeBtn) {
      const y = activeBtn.offsetTop + activeBtn.offsetHeight / 2 - 3.5;
      el.ytActiveDot.style.opacity = "1";
      el.ytActiveDot.style.transform = `translateY(${y.toFixed(1)}px)`;
    } else {
      el.ytActiveDot.style.opacity = "0";
    }
  }

  function renderYearTimeline() {
    if (!el.yearTimeline || !el.ytItems) return;
    const years = getAvailableYears();
    if (years.length <= 1) {
      el.yearTimeline.classList.add("is-hidden");
      cachedTimelineSig = "";
      return;
    }
    el.yearTimeline.classList.remove("is-hidden");

    const sig = years.join(",");
    if (sig !== cachedTimelineSig) {
      cachedTimelineSig = sig;
      const items = [
        { label: "全部", value: "" },
        ...years.map(y => ({ label: y, value: y }))
      ];
      el.ytItems.innerHTML = items.map(it =>
        `<button type="button" class="yt-item" data-year="${it.value}">
          <span>${it.label}</span>
          <span class="yt-dot"></span>
        </button>`
      ).join("");
    }
    updateTimelineActiveVisuals();
  }

  function selectYearValue(val) {
    const normalized = val || null;
    if (state.selectedYear === normalized && !state.replayUpToYear) return;
    stopTimelineReplay();
    state.selectedYear = normalized;
    state.clusterOffsets = {};
    invalidateExportBasemapCache();
    updateTimelineActiveVisuals();
    renderCards({ reason: "year" });
  }

  function syncReplayButtonUI() {
    if (!el.btnTimelinePlay) return;
    el.btnTimelinePlay.classList.toggle("is-playing", isReplaying);
    const playIcon = el.btnTimelinePlay.querySelector(".yt-icon-play");
    const pauseIcon = el.btnTimelinePlay.querySelector(".yt-icon-pause");
    if (playIcon) playIcon.classList.toggle("hidden", isReplaying);
    if (pauseIcon) pauseIcon.classList.toggle("hidden", !isReplaying);
  }

  function stopTimelineReplay() {
    clearTimeout(replayTimer);
    replayTimer = null;
    if (isReplaying) {
      isReplaying = false;
      state.replayUpToYear = null;
      syncReplayButtonUI();
    }
  }

  function startTimelineReplay() {
    const years = getAvailableYears();
    if (years.length <= 1) return;

    if (isReplaying) {
      stopTimelineReplay();
      state.selectedYear = null;
      updateTimelineActiveVisuals();
      renderCards({ reason: "year" });
      return;
    }

    // Ensure full global overview for cinematic playback
    if (state.zoom > 1.05) {
      camera.resetAnimated();
    }
    closeDrawer();
    hideBookTooltip();

    isReplaying = true;
    state.selectedYear = null;
    syncReplayButtonUI();

    const stepMs = Math.max(760, Math.min(1150, Math.round(5200 / years.length)));
    let idx = 0;

    const advance = () => {
      if (!isReplaying) return;
      if (idx < years.length) {
        state.replayUpToYear = years[idx];
        state.clusterOffsets = {};
        updateTimelineActiveVisuals();
        renderCards({ reason: "year" });
        idx++;
        replayTimer = setTimeout(advance, stepMs);
      } else {
        // Settle cleanly onto full atlas ("全部")
        isReplaying = false;
        state.replayUpToYear = null;
        state.selectedYear = null;
        syncReplayButtonUI();
        updateTimelineActiveVisuals();
        renderCards({ reason: "year" });
      }
    };
    advance();
  }

  function initTimelineInteractions() {
    if (!el.ytTrack || !el.ytItems) return;

    if (el.btnTimelinePlay) {
      el.btnTimelinePlay.addEventListener("click", startTimelineReplay);
    }

    // Click + vertical pointer scrubbing on the meridian track
    let scrubbing = false;
    let lastScrubTime = 0;
    let lastScrubVal = undefined;

    const pickYearAtClientY = (clientY) => {
      const btns = Array.from(el.ytItems.querySelectorAll(".yt-item"));
      if (!btns.length) return null;
      let best = btns[0];
      let bestDist = Infinity;
      for (const b of btns) {
        const r = b.getBoundingClientRect();
        const dist = Math.abs(clientY - (r.top + r.height / 2));
        if (dist < bestDist) {
          bestDist = dist;
          best = b;
        }
      }
      return best.dataset.year || null;
    };

    el.ytTrack.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      scrubbing = true;
      el.ytTrack.setPointerCapture(e.pointerId);
      const val = pickYearAtClientY(e.clientY);
      lastScrubVal = val;
      selectYearValue(val);
    });

    el.ytTrack.addEventListener("pointermove", (e) => {
      if (!scrubbing) return;
      const now = performance.now();
      if (now - lastScrubTime < 65) return;
      const val = pickYearAtClientY(e.clientY);
      if (val !== lastScrubVal) {
        lastScrubTime = now;
        lastScrubVal = val;
        selectYearValue(val);
      }
    });

    const endScrub = () => { scrubbing = false; };
    el.ytTrack.addEventListener("pointerup", endScrub);
    el.ytTrack.addEventListener("pointercancel", endScrub);
  }

  // =========================================================
  // Editorial Bottom Lockup, Smooth Rolling Counters & Inline Edit
  // =========================================================
  function getSummaryStats() {
    const visible = getVisibleBooks();
    const isos = new Set();
    const continents = new Set();
    for (const b of visible) {
      if (b.iso) {
        isos.add(b.iso);
        const cont = CONTINENT_BY_ISO[b.iso];
        if (cont) continents.add(cont);
      }
    }
    return {
      year: state.selectedYear,
      replayYear: state.replayUpToYear,
      totalBooks: visible.length,
      continentCount: continents.size,
      countryCount: isos.size
    };
  }

  function getActiveCaptionTexts(overrideNums = null) {
    const st = getSummaryStats();
    const nBooks = overrideNums ? overrideNums.totalBooks : st.totalBooks;
    const nCont = overrideNums ? overrideNums.continentCount : st.continentCount;
    const nCtry = overrideNums ? overrideNums.countryCount : st.countryCount;

    let yearPrefixHtml = "";
    let yearPrefixPlain = "";
    if (st.replayYear) {
      yearPrefixHtml = `截至 <span class="cap-num">${st.replayYear}</span> 年，`;
      yearPrefixPlain = `截至 ${st.replayYear} 年，`;
    } else if (st.year) {
      yearPrefixHtml = `<span class="cap-num">${st.year}</span> 年，`;
      yearPrefixPlain = `${st.year} 年，`;
    }

    const customSum = (state.customSummary || "").trim();
    return {
      title: (state.title || "ReadMap").trim(),
      summaryHtml: customSum
        ? escapeHtml(customSum)
        : `${yearPrefixHtml}你阅读过<span class="cap-num">${nBooks}</span>本书，跨越<span class="cap-num">${nCont}</span>大洲，遍历<span class="cap-num">${nCtry}</span>个国家`,
      summaryPlain: customSum
        ? customSum
        : `${yearPrefixPlain}你阅读过 ${nBooks} 本书，跨越 ${nCont} 大洲，遍历 ${nCtry} 个国家`,
      stats: st
    };
  }

  let prevCapNums = null;
  let capRollRaf = null;
  let inlineEditingField = null;

  function updateCaption(animateRoll = true) {
    if (!el.captionTitle || !el.captionSummary) return;
    const cap = getActiveCaptionTexts();

    if (inlineEditingField !== "title") {
      el.captionTitle.textContent = cap.title;
    }
    if (inlineEditingField === "summary") return;

    const target = cap.stats;
    if ((state.customSummary || "").trim() || !animateRoll || !prevCapNums) {
      cancelAnimationFrame(capRollRaf);
      el.captionSummary.innerHTML = cap.summaryHtml;
      prevCapNums = {
        totalBooks: target.totalBooks,
        continentCount: target.continentCount,
        countryCount: target.countryCount
      };
      return;
    }

    const from = { ...prevCapNums };
    if (
      from.totalBooks === target.totalBooks &&
      from.continentCount === target.continentCount &&
      from.countryCount === target.countryCount
    ) {
      el.captionSummary.innerHTML = cap.summaryHtml;
      return;
    }

    cancelAnimationFrame(capRollRaf);
    const start = performance.now();
    const dur = 360;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = easeOutExpo(p);
      const cur = {
        totalBooks: Math.round(from.totalBooks + (target.totalBooks - from.totalBooks) * e),
        continentCount: Math.round(from.continentCount + (target.continentCount - from.continentCount) * e),
        countryCount: Math.round(from.countryCount + (target.countryCount - from.countryCount) * e)
      };
      el.captionSummary.innerHTML = getActiveCaptionTexts(cur).summaryHtml;
      if (p < 1) {
        capRollRaf = requestAnimationFrame(step);
      } else {
        prevCapNums = {
          totalBooks: target.totalBooks,
          continentCount: target.continentCount,
          countryCount: target.countryCount
        };
      }
    };
    capRollRaf = requestAnimationFrame(step);
  }

  function syncSignatureDisplay() {
    if (!el.mapSignature || inlineEditingField === "signature") return;
    const sig = (state.signature || "").trim();
    if (sig) {
      el.mapSignature.textContent = sig;
      el.mapSignature.classList.remove("is-empty");
    } else {
      el.mapSignature.textContent = "+ 添加署名";
      el.mapSignature.classList.add("is-empty");
    }
  }

  function startInlineEdit(kind) {
    if (inlineEditingField) return;
    inlineEditingField = kind;

    let hostEl, initialVal, maxLen, placeholder, inputClass;
    if (kind === "title") {
      hostEl = el.captionTitle;
      initialVal = state.title || "ReadMap";
      maxLen = 28;
      placeholder = "如：ReadMap / 纸上经纬";
      inputClass = "inline-caption-input is-title";
    } else if (kind === "summary") {
      hostEl = el.captionSummary;
      initialVal = state.customSummary || "";
      maxLen = 42;
      placeholder = "自定义一句阅读注脚（留空自动统计）";
      inputClass = "inline-caption-input is-summary";
    } else {
      hostEl = el.mapSignature;
      hostEl.classList.remove("is-empty");
      initialVal = state.signature || "";
      maxLen = 24;
      placeholder = "@你的小红书ID";
      inputClass = "inline-caption-input is-sig";
    }

    const input = document.createElement("input");
    input.type = "text";
    input.className = inputClass;
    input.maxLength = maxLen;
    input.value = initialVal;
    input.placeholder = placeholder;
    hostEl.textContent = "";
    hostEl.appendChild(input);
    input.focus();
    input.select();

    let committed = false;
    const commit = (save) => {
      if (committed) return;
      committed = true;
      if (save) {
        const val = input.value.trim().slice(0, maxLen);
        if (kind === "title") state.title = val || "ReadMap";
        else if (kind === "summary") state.customSummary = val;
        else state.signature = val;
        saveState();
      }
      inlineEditingField = null;
      updateCaption(false);
      syncSignatureDisplay();
      syncExportCaptionUI();
    };

    input.addEventListener("blur", () => commit(true));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commit(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        commit(false);
      }
    });
  }

  // =========================================================
  // Layout & Clustering Engine (Upright 0° + Same-Author Shelf + Dense 5×4)
  // =========================================================
  function rectsOverlap(a, b, padX = 12, padTop = 44) {
    return !(
      a.x + a.w + padX <= b.x ||
      b.x + b.w + padX <= a.x ||
      a.y + a.h + padTop <= b.y ||
      b.y + b.h + padTop <= a.y
    );
  }

  function findBestCardPosition(anchorX, anchorY, w, h, placedRects) {
    const candidates = [];
    const baseR = Math.max(w, h) * 0.42;
    const rings = [0, baseR * 0.65, baseR * 1.25, baseR * 1.9, baseR * 2.6, baseR * 3.4, baseR * 4.3, baseR * 5.4];

    for (let ri = 0; ri < rings.length; ri++) {
      const r = rings[ri];
      if (r === 0) {
        candidates.push({ x: anchorX - w / 2, y: anchorY - h / 2, dist: 0 });
        continue;
      }
      const steps = ri <= 2 ? 12 : 18;
      for (let s = 0; s < steps; s++) {
        const ang = (s / steps) * Math.PI * 2;
        const cx = anchorX + Math.cos(ang) * r * 1.1;
        const cy = anchorY + Math.sin(ang) * r * 0.9;
        const x = cx - w / 2;
        const y = cy - h / 2;
        if (x < 16 || x + w > ATLAS.W - 16 || y < 16 || y + h > ATLAS.H - 16) continue;
        candidates.push({ x, y, dist: r });
      }
    }

    let best = null;
    let bestScore = Infinity;
    const padX = 14 / Math.pow(state.zoom, 0.4);
    const padTop = 52 / Math.pow(state.zoom, 0.45);

    for (const cand of candidates) {
      const box = { x: cand.x, y: cand.y, w, h };
      if (rectHitsProtectedSea(box.x, box.y, box.w, box.h, 6)) continue;

      let overlaps = false;
      for (const p of placedRects) {
        if (rectsOverlap(box, p, padX, padTop)) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      const landRatio = rectLandRatio(box.x, box.y, box.w, box.h);
      const score = cand.dist * 1.0 + (1 - landRatio) * 28;
      if (score < bestScore) {
        bestScore = score;
        best = box;
        if (cand.dist === 0) break;
      }
    }

    if (best) return best;
    return {
      x: Math.min(ATLAS.W - w - 20, Math.max(20, anchorX - w / 2)),
      y: Math.min(ATLAS.H - h - 20, Math.max(20, anchorY - h / 2)),
      w,
      h
    };
  }

  function getCoverSizingRule(bookCount, zoom) {
    let baseW;
    if (bookCount <= 15) baseW = 216;
    else if (bookCount <= 50) baseW = 176;
    else if (bookCount <= 150) baseW = 142;
    else baseW = 118;

    const invScale = 1 / Math.pow(zoom, 0.62);
    const singleW = baseW * invScale;
    const singleH = singleW * 1.42;
    return { baseW, invScale, singleW, singleH };
  }

  let shuffleSpinCount = 0;
  function shuffleHighlightBooks(silent = false) {
    const visible = getVisibleBooks();
    const located = visible.filter(b => b.lat != null && b.lon != null);
    if (located.length === 0) return;

    if (!silent && el.btnShuffleHighlight) {
      shuffleSpinCount++;
      const icon = el.btnShuffleHighlight.querySelector(".icon-shuffle");
      if (icon) icon.style.transform = `rotate(${shuffleSpinCount * 180}deg)`;
    }

    for (const b of visible) b.featured = false;
    const byIso = new Map();
    for (const b of located) {
      const k = b.iso || "OTHER";
      if (!byIso.has(k)) byIso.set(k, []);
      byIso.get(k).push(b);
    }

    const isos = Array.from(byIso.keys()).sort(() => Math.random() - 0.5);
    const targetCount = Math.min(isos.length, Math.max(4, Math.min(7, Math.ceil(located.length / 25) + 3)));

    for (let i = 0; i < targetCount; i++) {
      const pool = byIso.get(isos[i]);
      const top = pool.filter(b => (b.rating || 0) >= 4.5 && b.cover);
      const src = top.length ? top : pool;
      const pick = src[Math.floor(Math.random() * src.length)];
      pick.featured = true;
    }

    saveState();
    renderCards({ reason: "shuffle" });
    if (!silent) showToast(`已切换 ${targetCount} 本焦点代表作`);
  }

  function ensureHighlightSelection() {
    const visible = getVisibleBooks();
    const hasFeatured = visible.some(b => b.featured && b.lat != null && b.lon != null);
    if (!hasFeatured) {
      shuffleHighlightBooks(true);
    }
  }

  function normalizeAuthorKey(author) {
    return String(author || "")
      .replace(/[\[\(（【［〔<「][^\]\)）】］〕>」]{1,12}[\]\)）】］〕>」]/g, "")
      .split(/[\/／、,，]/)[0]
      .replace(/(著|编著|编|主编|译|文|图)$/g, "")
      .replace(/[\s·•・.]/g, "")
      .trim()
      .toLowerCase();
  }

  function computeLayout() {
    const visible = getVisibleBooks();
    const located = visible.filter(b => b.lat != null && b.lon != null);
    ensureHighlightSelection();

    const { invScale, singleW, singleH } = getCoverSizingRule(located.length, state.zoom);
    // Hysteresis-aware expansion flag
    const expanded = camera.isExpanded;
    const clusterRadius = expanded ? 0 : Math.max(singleW * 0.88, (singleW * 1.45) / Math.pow(state.zoom, 0.5));

    if (clusterRadius === 0) {
      const authorCounts = new Map();
      for (const b of located) {
        const ak = `${b.iso || ""}|${normalizeAuthorKey(b.author)}`;
        authorCounts.set(ak, (authorCounts.get(ak) || 0) + 1);
      }
      located.sort((a, b) => {
        const isoCmp = String(a.iso || "").localeCompare(String(b.iso || ""));
        if (isoCmp !== 0) return isoCmp;
        const akA = `${a.iso || ""}|${normalizeAuthorKey(a.author)}`;
        const akB = `${b.iso || ""}|${normalizeAuthorKey(b.author)}`;
        const cntDiff = (authorCounts.get(akB) || 0) - (authorCounts.get(akA) || 0);
        if (cntDiff !== 0) return cntDiff;
        const authCmp = akA.localeCompare(akB, "zh-CN");
        if (authCmp !== 0) return authCmp;
        return String(b.date || "").localeCompare(String(a.date || ""));
      });
    }

    const clusters = [];
    const used = new Set();

    // Featured books break out as hero covers
    for (const b of located) {
      if (b.featured) {
        used.add(b.id);
        const pt = lonLatToXY(b.lon, b.lat);
        clusters.push({
          key: `single-${b.id}`,
          books: [b],
          ax: pt.x,
          ay: pt.y,
          featured: true,
          primaryIso: b.iso || ""
        });
      }
    }

    for (const b of located) {
      if (used.has(b.id)) continue;
      used.add(b.id);
      const pt = lonLatToXY(b.lon, b.lat);
      const group = [b];

      if (clusterRadius > 0) {
        for (const other of located) {
          if (used.has(other.id)) continue;
          const opt = lonLatToXY(other.lon, other.lat);
          if (Math.hypot(opt.x - pt.x, opt.y - pt.y) <= clusterRadius) {
            used.add(other.id);
            group.push(other);
          }
        }
      }

      let sumX = 0, sumY = 0;
      const isoFreq = new Map();
      for (const gb of group) {
        const gp = lonLatToXY(gb.lon, gb.lat);
        sumX += gp.x;
        sumY += gp.y;
        if (gb.iso) isoFreq.set(gb.iso, (isoFreq.get(gb.iso) || 0) + 1);
      }
      let primaryIso = "";
      let bestCnt = 0;
      for (const [iso, cnt] of isoFreq.entries()) {
        if (cnt > bestCnt) { bestCnt = cnt; primaryIso = iso; }
      }

      group.sort((a, b2) => (b2.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b2.rating || 0) - (a.rating || 0));

      const key = group.length === 1
        ? `single-${group[0].id}`
        : `cluster-${primaryIso || group[0].id}-${group[0].id}`;
      clusters.push({
        key,
        books: group,
        ax: sumX / group.length,
        ay: sumY / group.length,
        featured: false,
        primaryIso
      });
    }

    if (clusterRadius > 0) {
      clusters.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.books.length - a.books.length);
    }

    const placedRects = [];
    const items = [];
    const lastAuthorBox = new Map();
    const uiScale = singleW / 110;

    for (const cl of clusters) {
      const n = cl.books.length;
      let w, h, cols = 1, rows = 1;

      if (n === 1) {
        const mult = cl.featured ? 1.55 : 0.78;
        w = singleW * mult;
        h = singleH * mult;
      } else {
        // Dense zero-blank-cell grids up to 20 covers (5x4) inside tighter translucent archival vellum tray
        let tileScale;
        if (n === 2) { cols = 2; rows = 1; tileScale = 0.64; }
        else if (n === 3) { cols = 3; rows = 1; tileScale = 0.60; }
        else if (n <= 5) { cols = 2; rows = 2; tileScale = 0.60; }
        else if (n <= 8) { cols = 3; rows = 2; tileScale = 0.56; }
        else if (n <= 11) { cols = 3; rows = 3; tileScale = 0.52; }
        else if (n <= 15) { cols = 4; rows = 3; tileScale = 0.48; }
        else if (n <= 24) { cols = 4; rows = 4; tileScale = 0.44; }
        else { cols = 5; rows = 4; tileScale = 0.40; }

        const tileW = singleW * tileScale;
        const tileH = tileW * 1.42;
        const gap = Math.max(2.2, 3.2 * uiScale);
        const pad = Math.max(3.2, 4.2 * uiScale);
        w = cols * tileW + (cols - 1) * gap + pad * 2;
        h = rows * tileH + (rows - 1) * gap + pad * 2;
      }

      let box;
      if (n === 1 && cl.books[0].manualX != null && cl.books[0].manualY != null) {
        box = { x: cl.books[0].manualX - w / 2, y: cl.books[0].manualY - h / 2, w, h };
      } else if (n > 1 && state.clusterOffsets[cl.key]) {
        const off = state.clusterOffsets[cl.key];
        box = { x: off.cx - w / 2, y: off.cy - h / 2, w, h };
      } else if (clusterRadius === 0 && n === 1) {
        const ak = `${cl.books[0].iso || ""}|${normalizeAuthorKey(cl.books[0].author)}`;
        const prev = ak.endsWith("|") ? null : lastAuthorBox.get(ak);
        const targetAx = prev ? prev.x + prev.w + w * 0.55 : cl.ax;
        const targetAy = prev ? prev.y + prev.h / 2 : cl.ay;
        box = findBestCardPosition(targetAx, targetAy, w, h, placedRects);
        if (!ak.endsWith("|")) lastAuthorBox.set(ak, box);
      } else {
        box = findBestCardPosition(cl.ax, cl.ay, w, h, placedRects);
      }

      placedRects.push(box);
      items.push({
        ...cl,
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        cols,
        rows,
        invScale,
        singleW
      });
    }

    state.layoutItems = items;
    return items;
  }

  // Refined proportional serif font size
  function getCountFontSize(count, scale) {
    return (25 + Math.log10(Math.max(1, count) + 0.6) * 19) * scale;
  }

  function getReadIsoCounts() {
    const map = new Map();
    for (const b of getVisibleBooks()) {
      if (b.iso) map.set(b.iso, (map.get(b.iso) || 0) + 1);
    }
    return map;
  }

  // =========================================================
  // Persistent Watercolor Country Lighting (Zero DOM Destroy!)
  // =========================================================
  function renderLitCountries(placedItems = []) {
    const isoCounts = getReadIsoCounts();

    // Update China
    const cnCol = isoCounts.has("CHN") ? getCountryLitColor("CHN") : null;
    el.pathCnFill.setAttribute("fill", cnCol ? cnCol[0] : UNREAD_LAND_FILL);
    el.pathCnOutline.setAttribute("stroke", cnCol ? cnCol[1] : UNREAD_LAND_STROKE);

    // Update persistent non-China paths smoothly
    for (const [iso, pathEl] of countryPathMap.entries()) {
      if (iso === "CHN") continue;
      if (isoCounts.has(iso)) {
        const [fill, stroke] = getCountryLitColor(iso);
        pathEl.setAttribute("fill", fill);
        pathEl.setAttribute("stroke", stroke);
        pathEl.setAttribute("opacity", "1");
      } else {
        pathEl.setAttribute("opacity", "0");
      }
    }

    // Floating proportional serif counts on uncovered multi-book countries
    if (el.layerCountryCounts) {
      el.layerCountryCounts.innerHTML = "";
      const cFrag = document.createDocumentFragment();
      const invScale = 1 / Math.pow(state.zoom, 0.55);

      for (const [iso, count] of isoCounts.entries()) {
        if (count <= 1) continue;
        const c = COUNTRY_BY_ISO.get(iso);
        if (!c) continue;
        const pt = lonLatToXY(c.lon, c.lat);
        const covered = placedItems.some(it =>
          pt.x >= it.x - 36 && pt.x <= it.x + it.w + 36 &&
          pt.y >= it.y - 54 && pt.y <= it.y + it.h + 36
        );
        if (covered) continue;

        const fontSize = Math.round(getCountFontSize(count, invScale));
        const t = document.createElementNS(SVG_NS, "text");
        t.setAttribute("class", "country-count-text");
        t.setAttribute("x", pt.x.toFixed(1));
        t.setAttribute("y", pt.y.toFixed(1));
        t.setAttribute("text-anchor", "middle");
        t.setAttribute("dominant-baseline", "central");
        t.setAttribute("font-size", String(fontSize));
        t.textContent = String(count);
        cFrag.appendChild(t);
      }
      el.layerCountryCounts.appendChild(cFrag);
    }
  }

  let hoveredCountryIso = null;
  function setHoveredCountry(iso) {
    if (hoveredCountryIso === iso) return;
    if (hoveredCountryIso) {
      const prev = countryPathMap.get(hoveredCountryIso);
      if (prev) prev.classList.remove("is-country-hovered");
    }
    hoveredCountryIso = iso || null;
    if (hoveredCountryIso) {
      const next = countryPathMap.get(hoveredCountryIso);
      if (next) next.classList.add("is-country-hovered");
    }
  }

  // =========================================================
  // Pure Native SVG Book Renderer + Keyed Card Reconciliation Pool
  // (Zero <foreignObject> — 3x-5x faster & razor-sharp on Safari/Chrome!)
  // =========================================================
  function resolveCoverUrl(url) {
    if (!url) return "";
    if (url.startsWith("data:") || url.startsWith("blob:") || url.startsWith("/")) return url;
    const isDouban = /^https?:\/\/[^/]*doubanio\.com\//.test(url);
    if (!isDouban) return url;
    const isLocalHttp = location.protocol === "http:" && (location.hostname === "localhost" || location.hostname === "127.0.0.1");
    if (isLocalHttp) return `/cover?url=${encodeURIComponent(url)}`;
    return url.endsWith(".jpg") ? url.slice(0, -4) + ".webp" : url;
  }

  let clipIdSeq = 0;

  // Build pure-SVG book cover inside (x, y, w, h) with vintage fallback + native <image> + realistic spine crease!
  function buildSvgBookCover(book, x, y, w, h, rx, isMini = false) {
    const g = document.createElementNS(SVG_NS, "g");
    const [bg, fg] = hashColor(book.title || "book");

    const clipId = `bc-${++clipIdSeq}`;
    const cp = document.createElementNS(SVG_NS, "clipPath");
    cp.setAttribute("id", clipId);
    const cpRect = document.createElementNS(SVG_NS, "rect");
    cpRect.setAttribute("x", x.toFixed(2));
    cpRect.setAttribute("y", y.toFixed(2));
    cpRect.setAttribute("width", w.toFixed(2));
    cpRect.setAttribute("height", h.toFixed(2));
    cpRect.setAttribute("rx", rx.toFixed(2));
    cp.appendChild(cpRect);
    g.appendChild(cp);

    const inner = document.createElementNS(SVG_NS, "g");
    inner.setAttribute("clip-path", `url(#${clipId})`);

    // Vintage bookbinding typographic backdrop (visible cleanly if cover is absent or fails to load)
    const bgRect = document.createElementNS(SVG_NS, "rect");
    bgRect.setAttribute("x", x.toFixed(2));
    bgRect.setAttribute("y", y.toFixed(2));
    bgRect.setAttribute("width", w.toFixed(2));
    bgRect.setAttribute("height", h.toFixed(2));
    bgRect.setAttribute("fill", bg);
    inner.appendChild(bgRect);

    // Subtle decorative spine band for typographic cover
    const spineBand = document.createElementNS(SVG_NS, "rect");
    spineBand.setAttribute("x", x.toFixed(2));
    spineBand.setAttribute("y", y.toFixed(2));
    spineBand.setAttribute("width", Math.max(1.5, w * 0.06).toFixed(2));
    spineBand.setAttribute("height", h.toFixed(2));
    spineBand.setAttribute("fill", "rgba(255,255,255,0.2)");
    inner.appendChild(spineBand);

    // Typographic title lines (wrapped)
    const titleChars = Array.from(book.title || "");
    const fz = Math.max(6, Math.min(isMini ? 11 : 17, w * (isMini ? 0.2 : 0.175)));
    const padX = Math.max(2.5, w * 0.11);
    const charsPerLine = Math.max(2, Math.floor((w - padX * 2) / (fz * 0.96)));
    const maxLines = isMini ? 3 : 4;
    const lines = [];
    for (let i = 0; i < titleChars.length && lines.length < maxLines; i += charsPerLine) {
      lines.push(titleChars.slice(i, i + charsPerLine).join(""));
    }

    const typoText = document.createElementNS(SVG_NS, "text");
    typoText.setAttribute("x", (x + padX).toFixed(2));
    typoText.setAttribute("y", (y + padX + fz).toFixed(2));
    typoText.setAttribute("fill", fg);
    typoText.setAttribute("font-size", fz.toFixed(1));
    typoText.setAttribute("font-weight", "600");
    typoText.setAttribute("font-family", "'Noto Serif SC', 'Songti SC', Georgia, serif");
    lines.forEach((ln, idx) => {
      const ts = document.createElementNS(SVG_NS, "tspan");
      ts.setAttribute("x", (x + padX).toFixed(2));
      ts.setAttribute("dy", idx === 0 ? "0" : (fz * 1.28).toFixed(1));
      ts.textContent = ln;
      typoText.appendChild(ts);
    });
    inner.appendChild(typoText);

    // Real cover image via native SVG <image> (respects global <meta name="referrer" content="no-referrer">)
    if (book.cover) {
      const img = document.createElementNS(SVG_NS, "image");
      const primaryUrl = resolveCoverUrl(book.cover);
      img.setAttribute("x", x.toFixed(2));
      img.setAttribute("y", y.toFixed(2));
      img.setAttribute("width", w.toFixed(2));
      img.setAttribute("height", h.toFixed(2));
      img.setAttribute("preserveAspectRatio", "xMidYMid slice");
      img.setAttribute("href", primaryUrl);
      img.setAttributeNS(XLINK_NS, "xlink:href", primaryUrl);

      let retried = false;
      img.addEventListener("error", () => {
        if (!retried) {
          retried = true;
          let alt = "";
          if (primaryUrl.startsWith("/cover?url=")) {
            alt = book.cover.endsWith(".jpg") ? book.cover.slice(0, -4) + ".webp" : book.cover;
          } else if (primaryUrl.endsWith(".jpg")) {
            alt = primaryUrl.slice(0, -4) + ".webp";
          } else if (primaryUrl.endsWith(".webp")) {
            alt = primaryUrl.slice(0, -5) + ".jpg";
          }
          if (alt && alt !== primaryUrl) {
            img.setAttribute("href", alt);
            img.setAttributeNS(XLINK_NS, "xlink:href", alt);
            return;
          }
        }
        img.style.display = "none";
      });
      inner.appendChild(img);
    }

    // Physical book-spine crease + top skylight sheen (shared <defs> gradients -> zero filter cost!)
    const spineOverlay = document.createElementNS(SVG_NS, "rect");
    spineOverlay.setAttribute("x", x.toFixed(2));
    spineOverlay.setAttribute("y", y.toFixed(2));
    spineOverlay.setAttribute("width", w.toFixed(2));
    spineOverlay.setAttribute("height", h.toFixed(2));
    spineOverlay.setAttribute("fill", isMini ? "url(#bookSpineMiniGrad)" : "url(#bookSpineGrad)");
    spineOverlay.style.pointerEvents = "none";
    inner.appendChild(spineOverlay);

    if (!isMini) {
      const topOverlay = document.createElementNS(SVG_NS, "rect");
      topOverlay.setAttribute("x", x.toFixed(2));
      topOverlay.setAttribute("y", y.toFixed(2));
      topOverlay.setAttribute("width", w.toFixed(2));
      topOverlay.setAttribute("height", h.toFixed(2));
      topOverlay.setAttribute("fill", "url(#bookTopSheen)");
      topOverlay.style.pointerEvents = "none";
      inner.appendChild(topOverlay);
    }

    g.appendChild(inner);
    return g;
  }

  function getItemVisualSignature(item) {
    const isSingle = item.books.length === 1;
    if (isSingle) {
      const b = item.books[0];
      return `1|${item.featured ? 1 : 0}|${item.w.toFixed(1)}|${item.h.toFixed(1)}|${b.id}|${b.cover || ""}|${b.title || ""}`;
    }
    const shown = item.books.slice(0, item.cols * item.rows);
    const ids = shown.map(b => `${b.id}:${b.cover || ""}`).join(",");
    return `N|${item.books.length}|${item.cols}x${item.rows}|${item.w.toFixed(1)}|${item.h.toFixed(1)}|${ids}`;
  }

  function buildCardNode(item) {
    const uiScale = item.singleW / 110;
    const isSingle = item.books.length === 1;

    const root = document.createElementNS(SVG_NS, "g");
    root.setAttribute("class", `card-root ${isSingle ? "book-card-g" : "cluster-card-g"}`);
    root.dataset.key = item.key;

    const motion = document.createElementNS(SVG_NS, "g");
    motion.setAttribute("class", "card-motion");

    const rx = (isSingle ? 2.6 : 4.0) * uiScale;

    if (isSingle) {
      if (!item.featured) {
        // Lightweight dual vector shadow for regular single books (zero Gaussian blur cost!)
        const amb = document.createElementNS(SVG_NS, "rect");
        amb.setAttribute("class", "card-shadow-ambient");
        amb.setAttribute("x", (-1 * uiScale).toFixed(2));
        amb.setAttribute("y", (4.5 * uiScale).toFixed(2));
        amb.setAttribute("width", (item.w + 2 * uiScale).toFixed(2));
        amb.setAttribute("height", item.h.toFixed(2));
        amb.setAttribute("rx", (rx + 1).toFixed(2));
        amb.setAttribute("fill", "#183042");
        amb.setAttribute("opacity", "0.11");
        motion.appendChild(amb);

        const con = document.createElementNS(SVG_NS, "rect");
        con.setAttribute("x", "0");
        con.setAttribute("y", (1.4 * uiScale).toFixed(2));
        con.setAttribute("width", item.w.toFixed(2));
        con.setAttribute("height", item.h.toFixed(2));
        con.setAttribute("rx", rx.toFixed(2));
        con.setAttribute("fill", "#162836");
        con.setAttribute("opacity", "0.18");
        motion.appendChild(con);
      }

      // Ex-Libris Cinnabar Swallowtail Bookmark Ribbon on Featured Hero books!
      if (item.featured) {
        const rw = 11.5 * uiScale;
        const rh = 14.5 * uiScale;
        const rX = item.w - 20 * uiScale;
        const rY = item.h - 2 * uiScale;
        const ribbon = document.createElementNS(SVG_NS, "path");
        ribbon.setAttribute(
          "d",
          `M${rX.toFixed(1)} ${rY.toFixed(1)} L${(rX + rw).toFixed(1)} ${rY.toFixed(1)} L${(rX + rw).toFixed(1)} ${(rY + rh).toFixed(1)} L${(rX + rw / 2).toFixed(1)} ${(rY + rh * 0.72).toFixed(1)} L${rX.toFixed(1)} ${(rY + rh).toFixed(1)} Z`
        );
        ribbon.setAttribute("fill", "#a8544b");
        ribbon.setAttribute("opacity", "0.95");
        motion.appendChild(ribbon);
      }

      // Wafer-thin archival ivory book trim (replaces chunky white polaroid slab & thick burgundy border!)
      const frame = document.createElementNS(SVG_NS, "rect");
      frame.setAttribute("class", "card-frame");
      frame.setAttribute("x", "0");
      frame.setAttribute("y", "0");
      frame.setAttribute("width", item.w.toFixed(2));
      frame.setAttribute("height", item.h.toFixed(2));
      frame.setAttribute("rx", rx.toFixed(2));
      frame.setAttribute("fill", item.featured ? "#faf6ee" : "#faf7f1");
      frame.setAttribute("stroke", item.featured ? "rgba(56, 48, 40, 0.24)" : "rgba(42, 58, 72, 0.17)");
      frame.setAttribute("stroke-width", ((item.featured ? 1.05 : 0.9) * uiScale).toFixed(2));
      if (item.featured) {
        frame.setAttribute("filter", "url(#bookShadowHero)");
      }
      motion.appendChild(frame);

      const pad = (item.featured ? 2.2 : 2.0) * uiScale;
      const coverG = buildSvgBookCover(
        item.books[0],
        pad,
        pad,
        Math.max(4, item.w - pad * 2),
        Math.max(4, item.h - pad * 2),
        Math.max(1, rx - 0.8),
        false
      );
      motion.appendChild(coverG);

      // Prussian-Ink Selection Halo (smooth CSS scale/opacity when selected)
      const selGroup = document.createElementNS(SVG_NS, "g");
      selGroup.setAttribute("class", "card-sel-ring");
      const outerHalo = document.createElementNS(SVG_NS, "rect");
      outerHalo.setAttribute("x", (-3.5 * uiScale).toFixed(2));
      outerHalo.setAttribute("y", (-3.5 * uiScale).toFixed(2));
      outerHalo.setAttribute("width", (item.w + 7 * uiScale).toFixed(2));
      outerHalo.setAttribute("height", (item.h + 7 * uiScale).toFixed(2));
      outerHalo.setAttribute("rx", (rx + 2.8 * uiScale).toFixed(2));
      outerHalo.setAttribute("fill", "none");
      outerHalo.setAttribute("stroke", "rgba(30, 73, 104, 0.24)");
      outerHalo.setAttribute("stroke-width", (4.5 * uiScale).toFixed(2));
      selGroup.appendChild(outerHalo);

      const innerRing = document.createElementNS(SVG_NS, "rect");
      innerRing.setAttribute("x", (-1 * uiScale).toFixed(2));
      innerRing.setAttribute("y", (-1 * uiScale).toFixed(2));
      innerRing.setAttribute("width", (item.w + 2 * uiScale).toFixed(2));
      innerRing.setAttribute("height", (item.h + 2 * uiScale).toFixed(2));
      innerRing.setAttribute("rx", (rx + 0.8 * uiScale).toFixed(2));
      innerRing.setAttribute("fill", "none");
      innerRing.setAttribute("stroke", "#1e4968");
      innerRing.setAttribute("stroke-width", (2.0 * uiScale).toFixed(2));
      selGroup.appendChild(innerRing);
      motion.appendChild(selGroup);

      // Subtle Shuffle arrival pulse border
      if (item.featured) {
        const pulse = document.createElementNS(SVG_NS, "rect");
        pulse.setAttribute("class", "card-hero-pulse");
        pulse.setAttribute("x", (-2 * uiScale).toFixed(2));
        pulse.setAttribute("y", (-2 * uiScale).toFixed(2));
        pulse.setAttribute("width", (item.w + 4 * uiScale).toFixed(2));
        pulse.setAttribute("height", (item.h + 4 * uiScale).toFixed(2));
        pulse.setAttribute("rx", (rx + 1.5 * uiScale).toFixed(2));
        pulse.setAttribute("fill", "none");
        pulse.setAttribute("stroke", "#a8544b");
        pulse.setAttribute("stroke-width", (2.6 * uiScale).toFixed(2));
        pulse.setAttribute("opacity", "0");
        pulse.style.pointerEvents = "none";
        motion.appendChild(pulse);
      }
    } else {
      // Multi-Book Translucent Archival Vellum Tray (lightweight vector dual shadow)
      const amb = document.createElementNS(SVG_NS, "rect");
      amb.setAttribute("class", "card-shadow-ambient");
      amb.setAttribute("x", (-1 * uiScale).toFixed(2));
      amb.setAttribute("y", (5.0 * uiScale).toFixed(2));
      amb.setAttribute("width", (item.w + 2 * uiScale).toFixed(2));
      amb.setAttribute("height", item.h.toFixed(2));
      amb.setAttribute("rx", (rx + 1.2).toFixed(2));
      amb.setAttribute("fill", "#183042");
      amb.setAttribute("opacity", "0.10");
      motion.appendChild(amb);

      const con = document.createElementNS(SVG_NS, "rect");
      con.setAttribute("x", "0");
      con.setAttribute("y", (1.5 * uiScale).toFixed(2));
      con.setAttribute("width", item.w.toFixed(2));
      con.setAttribute("height", item.h.toFixed(2));
      con.setAttribute("rx", rx.toFixed(2));
      con.setAttribute("fill", "#162836");
      con.setAttribute("opacity", "0.15");
      motion.appendChild(con);

      const frame = document.createElementNS(SVG_NS, "rect");
      frame.setAttribute("class", "card-frame");
      frame.setAttribute("x", "0");
      frame.setAttribute("y", "0");
      frame.setAttribute("width", item.w.toFixed(2));
      frame.setAttribute("height", item.h.toFixed(2));
      frame.setAttribute("rx", rx.toFixed(2));
      frame.setAttribute("fill", "rgba(252, 249, 243, 0.78)");
      frame.setAttribute("stroke", "rgba(36, 58, 76, 0.16)");
      frame.setAttribute("stroke-width", (0.95 * uiScale).toFixed(2));
      motion.appendChild(frame);

      const pad = Math.max(3.2, 4.2 * uiScale);
      const gap = Math.max(2.2, 3.2 * uiScale);
      const innerW = Math.max(4, item.w - pad * 2);
      const innerH = Math.max(4, item.h - pad * 2);
      const tw = (innerW - gap * (item.cols - 1)) / item.cols;
      const th = (innerH - gap * (item.rows - 1)) / item.rows;
      const shown = item.books.slice(0, item.cols * item.rows);
      const tileRects = [];

      shown.forEach((b, idx) => {
        const col = idx % item.cols;
        const row = Math.floor(idx / item.cols);
        const tx = pad + col * (tw + gap);
        const ty = pad + row * (th + gap);
        tileRects.push({ x: tx, y: ty, w: tw, h: th, book: b });

        const tg = document.createElementNS(SVG_NS, "g");
        tg.setAttribute("class", "cluster-tile-g");
        tg.dataset.tileIdx = String(idx);

        // Crisp mini contact shadow behind each miniature book
        const tSh = document.createElementNS(SVG_NS, "rect");
        tSh.setAttribute("x", tx.toFixed(2));
        tSh.setAttribute("y", (ty + 1.0 * uiScale).toFixed(2));
        tSh.setAttribute("width", tw.toFixed(2));
        tSh.setAttribute("height", th.toFixed(2));
        tSh.setAttribute("rx", (1.4 * uiScale).toFixed(2));
        tSh.setAttribute("fill", "#142432");
        tSh.setAttribute("opacity", "0.22");
        tg.appendChild(tSh);

        tg.appendChild(buildSvgBookCover(b, tx, ty, tw, th, 1.4 * uiScale, true));
        motion.appendChild(tg);
      });

      // Moving per-tile focus highlight box inside multi-book cluster!
      const hoverBox = document.createElementNS(SVG_NS, "rect");
      hoverBox.setAttribute("class", "tile-hover-box");
      hoverBox.setAttribute("x", "0");
      hoverBox.setAttribute("y", "0");
      hoverBox.setAttribute("width", tw.toFixed(2));
      hoverBox.setAttribute("height", th.toFixed(2));
      hoverBox.setAttribute("rx", (1.6 * uiScale).toFixed(2));
      hoverBox.setAttribute("fill", "none");
      hoverBox.setAttribute("stroke", "#1e4968");
      hoverBox.setAttribute("stroke-width", (2.0 * uiScale).toFixed(2));
      motion.appendChild(hoverBox);

      root._tileRects = tileRects;
      root._hoverBox = hoverBox;

      // Proportional Prussian-Ink Serif Count centered ABOVE cluster
      const fz = getCountFontSize(item.books.length, uiScale);
      const txt = document.createElementNS(SVG_NS, "text");
      txt.setAttribute("class", "cluster-count-text");
      txt.setAttribute("x", (item.w / 2).toFixed(1));
      txt.setAttribute("y", (-13 * uiScale).toFixed(1));
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("dominant-baseline", "auto");
      txt.setAttribute("font-size", fz.toFixed(1));
      txt.textContent = String(item.books.length);
      motion.appendChild(txt);
    }

    root.appendChild(motion);
    return root;
  }

  // Persistent Keyed Card Pool: key -> { node, item, sig, exitTimer }
  const cardNodePool = new Map();
  let prevBookCenters = new Map();

  function snapshotBookCenters() {
    const map = new Map();
    for (const entry of cardNodePool.values()) {
      if (entry.exitTimer) continue;
      const it = entry.item;
      const cx = it.x + it.w / 2;
      const cy = it.y + it.h / 2;
      for (const b of it.books) {
        map.set(b.id, { cx, cy });
      }
    }
    return map;
  }

  function syncSelectionVisuals() {
    const hasSel = Boolean(state.selectedBookId);
    el.layerCards.classList.toggle("has-selection", hasSel);
    for (const entry of cardNodePool.values()) {
      if (entry.exitTimer) continue;
      const isSelected = entry.item.books.length === 1 && entry.item.books[0].id === state.selectedBookId;
      entry.node.classList.toggle("selected", isSelected);
      if (isSelected && entry.node.parentNode === el.layerCards) {
        el.layerCards.appendChild(entry.node); // Raise selected card above neighbors
      }
    }
  }

  function updateViewportCulling() {
    if (state.zoom <= 2.0 || cardNodePool.size <= 80) {
      for (const entry of cardNodePool.values()) {
        if (entry.node.style.visibility === "hidden") {
          entry.node.style.visibility = "";
        }
      }
      return;
    }
    const visW = ATLAS.W / state.zoom;
    const visH = ATLAS.H / state.zoom;
    const vx0 = -state.tx / state.zoom - visW * 0.22;
    const vy0 = -state.ty / state.zoom - visH * 0.22;
    const vx1 = vx0 + visW * 1.44;
    const vy1 = vy0 + visH * 1.44;

    for (const entry of cardNodePool.values()) {
      const it = entry.item;
      const inside = !(it.x + it.w < vx0 || it.x > vx1 || it.y + it.h < vy0 || it.y > vy1);
      entry.node.style.visibility = inside ? "" : "hidden";
    }
  }

  function renderCards(opts = {}) {
    const reason = opts.reason || "default";
    prevBookCenters = snapshotBookCenters();

    renderYearTimeline();
    updateCaption(reason === "year" || reason === "default");
    hideBookTooltip();

    const items = computeLayout();
    renderLitCountries(items);

    const nextKeys = new Set();
    const enterQueue = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      nextKeys.add(item.key);
      const sig = getItemVisualSignature(item);
      const existing = cardNodePool.get(item.key);

      if (existing && existing.sig === sig) {
        // Reuse existing DOM node (zero cover reload flicker!)
        if (existing.exitTimer) {
          clearTimeout(existing.exitTimer);
          existing.exitTimer = null;
          existing.node.classList.remove("is-exiting");
        }
        existing.item = item;
        existing.node.style.transform = `translate(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px)`;
        // Keep featured hero books layered cleanly on top
        if (item.featured && existing.node.parentNode === el.layerCards) {
          el.layerCards.appendChild(existing.node);
        }
        continue;
      }

      // If key exists with changed signature (e.g., featured toggle or resized cluster), replace seamlessly
      let startX = item.x;
      let startY = item.y;
      if (existing) {
        startX = existing.item.x;
        startY = existing.item.y;
        clearTimeout(existing.exitTimer);
        existing.node.remove();
        cardNodePool.delete(item.key);
      } else if (reason === "expand" && item.books.length === 1) {
        // FLIP expansion: start smoothly from parent cluster center!
        const origin = prevBookCenters.get(item.books[0].id);
        if (origin) {
          startX = origin.cx - item.w / 2;
          startY = origin.cy - item.h / 2;
        }
      }

      const node = buildCardNode(item);
      node.classList.add("no-move-trans", "is-entering");
      node.style.transform = `translate(${startX.toFixed(1)}px, ${startY.toFixed(1)}px)`;
      el.layerCards.appendChild(node);

      const entry = { node, item, sig, exitTimer: null };
      cardNodePool.set(item.key, entry);

      // Gentle west-to-east stagger (capped tightly so 250 books feel snappy!)
      const lonNorm = Math.max(0, Math.min(1, item.x / ATLAS.W));
      const delayMs = reason === "shuffle" && item.featured
        ? Math.round(lonNorm * 160)
        : reason === "expand"
          ? Math.min(120, i * 8)
          : Math.round(lonNorm * 140);

      enterQueue.push({
        node,
        item,
        delayMs,
        flash: reason === "shuffle" && item.featured
      });
    }

    // Smooth exit for removed keys
    for (const [key, entry] of cardNodePool.entries()) {
      if (nextKeys.has(key) || entry.exitTimer) continue;
      entry.node.classList.add("is-exiting");
      entry.exitTimer = setTimeout(() => {
        entry.node.remove();
        cardNodePool.delete(key);
      }, 190);
    }

    // Trigger smooth enter/FLIP glide on next paint frame
    if (enterQueue.length > 0) {
      requestAnimationFrame(() => {
        for (const q of enterQueue) {
          q.node.classList.remove("no-move-trans");
          const run = () => {
            q.node.classList.remove("is-entering");
            q.node.style.transform = `translate(${q.item.x.toFixed(1)}px, ${q.item.y.toFixed(1)}px)`;
            if (q.flash) {
              q.node.classList.add("hero-flash");
              setTimeout(() => q.node.classList.remove("hero-flash"), 560);
            }
          };
          if (q.delayMs > 0) setTimeout(run, q.delayMs);
          else run();
        }
      });
    }

    syncSelectionVisuals();
    updateViewportCulling();
  }

  // =========================================================
  // Warmup-Cooldown GPU Book Review Tooltip (Full Untruncated Reviews!)
  // =========================================================
  let hoverTimer = null;
  let hoveredBookId = null;
  let tooltipVisible = false;
  let lastTooltipHideTs = 0;
  let tooltipCurX = 0;
  let tooltipCurY = 0;
  let tooltipTargetX = 0;
  let tooltipTargetY = 0;
  let tooltipFollowRaf = null;
  let tooltipFlipX = false;
  let tooltipFlipY = false;

  function renderTooltipStars(rating) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      const diff = rating - (i - 1);
      const gid = `tsg-${i}-${Math.random().toString(36).slice(2, 6)}`;
      let fill = "#dde5ec";
      if (diff >= 1) fill = "#c48b3b";
      else if (diff >= 0.5) fill = `url(#${gid})`;
      html += `<svg viewBox="0 0 24 24">${diff >= 0.5 && diff < 1 ? `<defs><linearGradient id="${gid}" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="#c48b3b"/><stop offset="50%" stop-color="#dde5ec"/></linearGradient></defs>` : ""}<path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" fill="${fill}"/></svg>`;
    }
    return html;
  }

  function computeTooltipCoords(clientX, clientY) {
    const tw = el.bookTooltip.offsetWidth || 332;
    const th = el.bookTooltip.offsetHeight || 130;
    const pad = 16;
    const hyst = 24;

    if (!tooltipFlipX && clientX + 18 + tw + pad > window.innerWidth) tooltipFlipX = true;
    else if (tooltipFlipX && clientX + 18 + tw + pad + hyst < window.innerWidth) tooltipFlipX = false;

    if (!tooltipFlipY && clientY + 14 + th + pad > window.innerHeight) tooltipFlipY = true;
    else if (tooltipFlipY && clientY + 14 + th + pad + hyst < window.innerHeight) tooltipFlipY = false;

    const x = tooltipFlipX ? Math.max(pad, clientX - tw - 18) : Math.min(window.innerWidth - tw - pad, clientX + 18);
    const y = tooltipFlipY ? Math.max(pad, clientY - th - 14) : Math.min(window.innerHeight - th - pad, clientY + 14);
    return { x, y };
  }

  function startTooltipFollow() {
    if (tooltipFollowRaf) return;
    let last = performance.now();
    const tick = (now) => {
      tooltipFollowRaf = null;
      if (!tooltipVisible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const k = 1 - Math.exp(-24 * dt);
      tooltipCurX += (tooltipTargetX - tooltipCurX) * k;
      tooltipCurY += (tooltipTargetY - tooltipCurY) * k;
      el.bookTooltip.style.setProperty("--tx", `${tooltipCurX.toFixed(1)}px`);
      el.bookTooltip.style.setProperty("--ty", `${tooltipCurY.toFixed(1)}px`);
      if (Math.abs(tooltipTargetX - tooltipCurX) > 0.5 || Math.abs(tooltipTargetY - tooltipCurY) > 0.5) {
        tooltipFollowRaf = requestAnimationFrame(tick);
      }
    };
    tooltipFollowRaf = requestAnimationFrame(tick);
  }

  function showBookTooltip(book, clientX, clientY) {
    if (!book || !el.bookTooltip) return;
    const year = getBookYear(book);
    const eyebrowParts = [];
    if (book.countryZh) eyebrowParts.push(book.countryZh);
    if (year) eyebrowParts.push(year);
    const hasRating = book.rating && book.rating > 0;
    const hasComment = book.comment && book.comment.trim().length > 0;

    el.bookTooltip.innerHTML = `
      ${eyebrowParts.length ? `<div class="bt-eyebrow">${escapeHtml(eyebrowParts.join(" · "))}</div>` : ""}
      <div class="bt-title">${escapeHtml(book.title)}</div>
      ${book.author ? `<div class="bt-author">${escapeHtml(book.author)}</div>` : ""}
      ${hasRating ? `<div class="bt-stars" aria-label="评分 ${book.rating}">${renderTooltipStars(book.rating)}</div>` : ""}
      ${hasComment ? `<div class="bt-comment">${escapeHtml(book.comment.trim())}</div>` : ""}
    `;

    const pos = computeTooltipCoords(clientX, clientY);
    if (!tooltipVisible) {
      tooltipCurX = pos.x;
      tooltipCurY = pos.y;
      tooltipTargetX = pos.x;
      tooltipTargetY = pos.y;
      el.bookTooltip.style.setProperty("--tx", `${pos.x.toFixed(1)}px`);
      el.bookTooltip.style.setProperty("--ty", `${pos.y.toFixed(1)}px`);
      el.bookTooltip.setAttribute("aria-hidden", "false");
      el.bookTooltip.classList.add("is-visible");
      tooltipVisible = true;
    } else {
      tooltipTargetX = pos.x;
      tooltipTargetY = pos.y;
      startTooltipFollow();
    }
  }

  function hideBookTooltip() {
    clearTimeout(hoverTimer);
    hoverTimer = null;
    hoveredBookId = null;
    if (tooltipVisible && el.bookTooltip) {
      tooltipVisible = false;
      lastTooltipHideTs = performance.now();
      el.bookTooltip.classList.remove("is-visible");
      el.bookTooltip.setAttribute("aria-hidden", "true");
    }
  }

  function getHitTileInCluster(item, clientX, clientY) {
    if (item.books.length === 1) return { idx: 0, book: item.books[0] };
    const svgPt = clientToSvg(clientX, clientY);
    const wx = (svgPt.x - state.tx) / state.zoom;
    const wy = (svgPt.y - state.ty) / state.zoom;
    const lx = wx - item.x;
    const ly = wy - item.y;
    const col = Math.max(0, Math.min(item.cols - 1, Math.floor((lx / item.w) * item.cols)));
    const row = Math.max(0, Math.min(item.rows - 1, Math.floor((ly / item.h) * item.rows)));
    const idx = Math.min(item.books.length - 1, row * item.cols + col);
    return { idx, book: item.books[idx] || item.books[0] };
  }

  // =========================================================
  // Single-Parent Delegated Card Interactions & Smooth Map Pan/Zoom
  // =========================================================
  let activeDrag = null;
  let activeHoverCardNode = null;
  let activeHoverTileIdx = -1;

  function clearClusterTileHighlight(node) {
    if (!node) return;
    node.classList.remove("has-tile-hover");
    node.querySelectorAll(".cluster-tile-g.is-tile-active").forEach(t => t.classList.remove("is-tile-active"));
    activeHoverTileIdx = -1;
  }

  function updateClusterTileHighlight(node, idx) {
    if (!node || !node._tileRects || !node._hoverBox) return;
    const tr = node._tileRects[idx];
    if (!tr) return;
    if (activeHoverTileIdx === idx && node.classList.contains("has-tile-hover")) return;
    activeHoverTileIdx = idx;
    node.classList.add("has-tile-hover");
    node.querySelectorAll(".cluster-tile-g").forEach(tg => {
      tg.classList.toggle("is-tile-active", Number(tg.dataset.tileIdx) === idx);
    });
    node._hoverBox.setAttribute("x", tr.x.toFixed(2));
    node._hoverBox.setAttribute("y", tr.y.toFixed(2));
    node._hoverBox.setAttribute("width", tr.w.toFixed(2));
    node._hoverBox.setAttribute("height", tr.h.toFixed(2));
  }

  function initMapInteractions() {
    // 1. Delegated card hover/click/drag/dblclick on #layerCards
    el.layerCards.addEventListener("pointerover", (e) => {
      if (activeDrag || camera.isMoving) return;
      const root = e.target.closest(".card-root");
      if (!root || root === activeHoverCardNode) return;

      if (activeHoverCardNode) clearClusterTileHighlight(activeHoverCardNode);
      activeHoverCardNode = root;

      const entry = cardNodePool.get(root.dataset.key);
      if (!entry) return;
      setHoveredCountry(entry.item.primaryIso);

      const hit = getHitTileInCluster(entry.item, e.clientX, e.clientY);
      if (entry.item.books.length > 1) updateClusterTileHighlight(root, hit.idx);

      const book = hit.book;
      hoveredBookId = book ? book.id : null;
      clearTimeout(hoverTimer);

      const isWarm = tooltipVisible || (performance.now() - lastTooltipHideTs < 320);
      if (isWarm && book) {
        showBookTooltip(book, e.clientX, e.clientY);
      } else {
        hoverTimer = setTimeout(() => {
          if (!activeDrag && !camera.isMoving && hoveredBookId === book.id) {
            showBookTooltip(book, e.clientX, e.clientY);
          }
        }, 220);
      }
    });

    el.layerCards.addEventListener("pointermove", (e) => {
      if (activeDrag || camera.isMoving) return;
      const root = e.target.closest(".card-root");
      if (!root) return;
      const entry = cardNodePool.get(root.dataset.key);
      if (!entry) return;

      const hit = getHitTileInCluster(entry.item, e.clientX, e.clientY);
      if (entry.item.books.length > 1) updateClusterTileHighlight(root, hit.idx);

      const book = hit.book;
      if (book && book.id !== hoveredBookId) {
        hoveredBookId = book.id;
        clearTimeout(hoverTimer);
        if (tooltipVisible) {
          showBookTooltip(book, e.clientX, e.clientY);
        } else {
          hoverTimer = setTimeout(() => {
            if (!activeDrag && hoveredBookId === book.id) {
              showBookTooltip(book, e.clientX, e.clientY);
            }
          }, 220);
        }
      } else if (tooltipVisible) {
        const pos = computeTooltipCoords(e.clientX, e.clientY);
        tooltipTargetX = pos.x;
        tooltipTargetY = pos.y;
        startTooltipFollow();
      }
    });

    el.layerCards.addEventListener("pointerout", (e) => {
      const root = e.target.closest(".card-root");
      if (!root) return;
      if (e.relatedTarget && root.contains(e.relatedTarget)) return;
      clearClusterTileHighlight(root);
      if (activeHoverCardNode === root) activeHoverCardNode = null;
      setHoveredCountry(null);
      hideBookTooltip();
    });

    el.layerCards.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const root = e.target.closest(".card-root");
      if (!root) return;
      const entry = cardNodePool.get(root.dataset.key);
      if (!entry) return;

      e.stopPropagation();
      camera.cancelFly();
      hideBookTooltip();

      const startSvg = clientToSvg(e.clientX, e.clientY);
      const startWorldX = (startSvg.x - state.tx) / state.zoom;
      const startWorldY = (startSvg.y - state.ty) / state.zoom;
      const hit = getHitTileInCluster(entry.item, e.clientX, e.clientY);

      activeDrag = {
        type: "card",
        node: root,
        item: entry.item,
        clickedBookId: hit.book ? hit.book.id : null,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX,
        startWorldY,
        origX: entry.item.x,
        origY: entry.item.y,
        moved: false
      };
      root.classList.add("is-pressing");
      el.layerCards.appendChild(root);
    });

    el.layerCards.addEventListener("dblclick", (e) => {
      const root = e.target.closest(".card-root");
      if (!root) return;
      const entry = cardNodePool.get(root.dataset.key);
      if (!entry || entry.item.books.length <= 1) return;
      e.stopPropagation();
      closeDrawer();
      camera.flyTo(entry.item.ax, entry.item.ay, 3.0, 520);
    });

    // 2. Map Stage Pan (with rubber-band edges & inertial coasting) + Double-click smooth zoom
    el.stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || activeDrag) return;
      // Ignore clicks on UI overlays inside stage
      if (e.target.closest(".map-controls, .year-timeline, .map-caption, .map-attribution, .book-tooltip")) return;
      camera.cancelFly();
      hideBookTooltip();

      const startSvg = clientToSvg(e.clientX, e.clientY);
      activeDrag = {
        type: "pan",
        startSvgX: startSvg.x,
        startSvgY: startSvg.y,
        origTx: state.tx,
        origTy: state.ty,
        lastSvgX: startSvg.x,
        lastSvgY: startSvg.y,
        lastTime: performance.now(),
        vx: 0,
        vy: 0
      };
      el.stage.classList.add("panning");
    });

    el.stage.addEventListener("dblclick", (e) => {
      if (e.target.closest(".card-root, .map-controls, .year-timeline, .map-caption, .map-attribution")) return;
      const svgPt = clientToSvg(e.clientX, e.clientY);
      const wx = (svgPt.x - state.tx) / state.zoom;
      const wy = (svgPt.y - state.ty) / state.zoom;
      const nextZ = state.zoom < 2.2 ? 2.8 : Math.min(6.0, state.zoom * 1.65);
      camera.flyTo(wx, wy, nextZ, 380);
    });

    window.addEventListener("pointermove", (e) => {
      if (!activeDrag) return;

      if (activeDrag.type === "card") {
        const distPx = Math.hypot(e.clientX - activeDrag.startClientX, e.clientY - activeDrag.startClientY);
        if (distPx > 4 && !activeDrag.moved) {
          activeDrag.moved = true;
          activeDrag.node.classList.remove("is-pressing");
          activeDrag.node.classList.add("dragging");
        }
        if (!activeDrag.moved) return;

        const curSvg = clientToSvg(e.clientX, e.clientY);
        const curWorldX = (curSvg.x - state.tx) / state.zoom;
        const curWorldY = (curSvg.y - state.ty) / state.zoom;
        const nx = activeDrag.origX + (curWorldX - activeDrag.startWorldX);
        const ny = activeDrag.origY + (curWorldY - activeDrag.startWorldY);
        activeDrag.item.x = nx;
        activeDrag.item.y = ny;
        activeDrag.node.style.transform = `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`;
        return;
      }

      if (activeDrag.type === "pan") {
        const now = performance.now();
        const curSvg = clientToSvg(e.clientX, e.clientY);
        const dtMs = Math.max(4, now - activeDrag.lastTime);
        const stepDx = curSvg.x - activeDrag.lastSvgX;
        const stepDy = curSvg.y - activeDrag.lastSvgY;

        // Exponential moving average velocity for buttery coasting
        activeDrag.vx = activeDrag.vx * 0.55 + (stepDx / dtMs) * 0.45;
        activeDrag.vy = activeDrag.vy * 0.55 + (stepDy / dtMs) * 0.45;
        activeDrag.lastSvgX = curSvg.x;
        activeDrag.lastSvgY = curSvg.y;
        activeDrag.lastTime = now;

        const rawTx = activeDrag.origTx + (curSvg.x - activeDrag.startSvgX);
        const rawTy = activeDrag.origTy + (curSvg.y - activeDrag.startSvgY);
        const bounds = getClampBounds(state.zoom);

        // Rubber-band resistance when stretching beyond bounds
        const applyRubber = (val, min, max) => {
          if (val < min) return min + (val - min) * 0.26;
          if (val > max) return max + (val - max) * 0.26;
          return val;
        };

        state.tx = applyRubber(rawTx, bounds.minTx, bounds.maxTx);
        state.ty = applyRubber(rawTy, bounds.minTy, bounds.maxTy);
        camera.syncTargetsToCurrent();
        camera.applyNow();
      }
    });

    window.addEventListener("pointerup", () => {
      if (!activeDrag) return;
      const drag = activeDrag;
      activeDrag = null;

      if (drag.type === "card") {
        drag.node.classList.remove("is-pressing", "dragging");
        if (drag.moved) {
          const cx = drag.item.x + drag.item.w / 2;
          const cy = drag.item.y + drag.item.h / 2;
          if (drag.item.books.length === 1) {
            drag.item.books[0].manualX = cx;
            drag.item.books[0].manualY = cy;
            saveState();
          } else {
            state.clusterOffsets[drag.item.key] = { cx, cy };
          }
          // Zero flicker: card stays exactly where dropped, just refresh uncovered country counts
          renderLitCountries(state.layoutItems);
        } else {
          if (drag.item.books.length === 1) {
            openBookDetail(drag.item.books[0].id);
          } else {
            openClusterDrawer(drag.item, drag.clickedBookId);
          }
        }
        return;
      }

      if (drag.type === "pan") {
        el.stage.classList.remove("panning");
        const stale = performance.now() - drag.lastTime > 90;
        camera.startInertia(stale ? 0 : drag.vx, stale ? 0 : drag.vy);
      }
    });

    // 3. Adaptive Wheel & Trackpad Pinch-to-Zoom
    el.stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      const pt = clientToSvg(e.clientX, e.clientY);
      let factor;
      if (e.ctrlKey) {
        factor = Math.exp(-e.deltaY * 0.0085);
      } else if (e.deltaMode === 0 && Math.abs(e.deltaY) < 48) {
        factor = Math.exp(-e.deltaY * 0.0034);
      } else {
        factor = e.deltaY < 0 ? 1.24 : 1 / 1.24;
      }
      camera.zoomAt(pt.x, pt.y, factor);
    }, { passive: false });
  }

  // =========================================================
  // Right Slide-over Drawer (Smooth .is-open + Zero Full Re-render!)
  // =========================================================
  let drawerIsOpen = false;
  let lastClusterContext = null;

  function openDrawer(title, htmlContent) {
    const alreadyOpen = drawerIsOpen;
    el.drawerTitle.textContent = title;
    el.drawerBody.innerHTML = htmlContent;
    el.drawerBody.scrollTop = 0;

    if (alreadyOpen) {
      el.drawerBody.classList.remove("is-swapping");
      void el.drawerBody.offsetWidth;
      el.drawerBody.classList.add("is-swapping");
    } else {
      drawerIsOpen = true;
      el.drawer.setAttribute("aria-hidden", "false");
      el.drawer.classList.add("is-open");
      if (el.yearTimeline) el.yearTimeline.classList.add("is-receded");
    }
  }

  function closeDrawer() {
    if (!drawerIsOpen) return;
    drawerIsOpen = false;
    lastClusterContext = null;
    el.drawer.classList.remove("is-open");
    el.drawer.setAttribute("aria-hidden", "true");
    if (el.yearTimeline) el.yearTimeline.classList.remove("is-receded");
    state.selectedBookId = null;
    syncSelectionVisuals(); // < 0.2ms, zero map redraw!
  }

  function renderStarsSvg(rating) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      const diff = rating - (i - 1);
      const gradId = `sg-${i}-${Math.random().toString(36).slice(2, 6)}`;
      let fill = "#e2ddd5";
      if (diff >= 1) fill = "#c48b3b";
      else if (diff >= 0.5) fill = `url(#${gradId})`;
      html += `<span class="star-slot" data-star="${i}">
        <svg viewBox="0 0 24 24">
          ${diff >= 0.5 && diff < 1 ? `<defs><linearGradient id="${gradId}" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="#c48b3b"/><stop offset="50%" stop-color="#e2ddd5"/></linearGradient></defs>` : ""}
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" fill="${fill}" />
        </svg>
      </span>`;
    }
    return html;
  }

  function bindHalfStarPicker(pickerEl, labelEl, initialVal, onChange) {
    let cur = initialVal || 0;
    pickerEl.innerHTML = renderStarsSvg(cur);
    labelEl.textContent = cur ? cur.toFixed(1) : "未评分";

    pickerEl.addEventListener("click", (e) => {
      const slot = e.target.closest(".star-slot");
      if (!slot) return;
      const starIdx = parseInt(slot.dataset.star, 10);
      const rect = slot.getBoundingClientRect();
      const isLeft = (e.clientX - rect.left) < rect.width / 2;
      const newVal = isLeft ? starIdx - 0.5 : starIdx;
      cur = cur === newVal ? 0 : newVal;
      pickerEl.innerHTML = renderStarsSvg(cur);
      labelEl.textContent = cur ? cur.toFixed(1) : "未评分";
      const clickedSlot = pickerEl.querySelector(`.star-slot[data-star="${starIdx}"]`);
      if (clickedSlot) {
        clickedSlot.classList.add("pop");
        setTimeout(() => clickedSlot.classList.remove("pop"), 220);
      }
      onChange(cur);
    });
  }

  function countryOptionsHtml(selectedIso) {
    const sorted = [...ATLAS.countries].sort((a, b) => a.zh.localeCompare(b.zh, "zh-CN"));
    return `<option value="">— 未定位 —</option>` + sorted
      .map(c => `<option value="${c.iso}" ${c.iso === selectedIso ? "selected" : ""}>${escapeHtml(c.zh)} (${c.en})</option>`)
      .join("");
  }

  function openBookDetail(bookId, fromCluster = null) {
    const book = state.books.find(b => b.id === bookId);
    if (!book) return;
    if (fromCluster) lastClusterContext = fromCluster;

    state.selectedBookId = bookId;
    syncSelectionVisuals();

    const [bg, fg] = hashColor(book.title || "book");
    const retryJs = "if(!this.dataset.r){this.dataset.r='1';if(this.src.endsWith('.jpg')){this.src=this.src.slice(0,-4)+'.webp';return;}if(this.src.endsWith('.webp')){this.src=this.src.slice(0,-5)+'.jpg';return;}}this.style.display='none';this.nextElementSibling.style.display='flex';";
    const coverHtml = book.cover
      ? `<img class="detail-cover-img" src="${escapeHtml(resolveCoverUrl(book.cover))}" referrerpolicy="no-referrer" alt="${escapeHtml(book.title)}" onerror="${retryJs}" />
         <div class="detail-cover-fallback" style="display:none;background:${bg};color:${fg};"><span>${escapeHtml(book.title)}</span></div>`
      : `<div class="detail-cover-fallback" style="background:${bg};color:${fg};"><span>${escapeHtml(book.title)}</span><span style="font-size:10px;opacity:0.8;">${escapeHtml(book.author)}</span></div>`;

    const backBarHtml = lastClusterContext
      ? `<div class="drawer-back-bar"><button id="btnBackToCluster" class="drawer-back-btn" type="button">← 返回区域书单（${lastClusterContext.books.length}）</button></div>`
      : "";

    const html = `
      ${backBarHtml}
      <div class="detail-hero">
        <div class="detail-cover-wrap">
          ${coverHtml}
          <button id="btnReplaceCover" class="cover-upload-btn" type="button">换图</button>
        </div>
        <div class="detail-meta">
          <div class="detail-book-title">${escapeHtml(book.title)}</div>
          <div class="detail-author">${escapeHtml(book.author || "未知作者")}</div>
          <div class="star-rating-row">
            <div id="starPicker" class="stars-interactive" title="点击左半星/右半星调整评分"></div>
            <span id="starValText" class="star-val-text"></span>
          </div>
          ${book.url ? `<a class="detail-douban-link" href="${escapeHtml(book.url)}" target="_blank" rel="noopener noreferrer">豆瓣条目 ↗</a>` : ""}
        </div>
      </div>

      <div class="toggle-row">
        <span>设为焦点封面（地图放大展示）</span>
        <input id="chkFeatured" type="checkbox" ${book.featured ? "checked" : ""} />
      </div>

      <div class="field">
        <label>书名</label>
        <input id="inpTitle" type="text" value="${escapeHtml(book.title)}" />
      </div>

      <div class="field">
        <label>作者</label>
        <input id="inpAuthor" type="text" value="${escapeHtml(book.author)}" />
      </div>

      <div class="field">
        <label>国家 / 地区</label>
        <select id="selCountry">${countryOptionsHtml(book.iso)}</select>
      </div>

      <details class="coord-details">
        <summary>高级：微调经纬度坐标</summary>
        <div class="field-row-2">
          <div class="field" style="margin-bottom:0;">
            <label>纬度 (Lat)</label>
            <input id="inpLat" type="number" step="0.1" value="${book.lat != null ? book.lat : ""}" placeholder="如 48.8" />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label>经度 (Lon)</label>
            <input id="inpLon" type="number" step="0.1" value="${book.lon != null ? book.lon : ""}" placeholder="如 2.3" />
          </div>
        </div>
      </details>

      <div class="field">
        <label>阅读日期</label>
        <input id="inpDate" type="date" value="${escapeHtml(book.date || "")}" />
      </div>

      <div class="field">
        <label>我的短评</label>
        <textarea id="inpComment" placeholder="记录一点读后感...">${escapeHtml(book.comment || "")}</textarea>
      </div>

      <div class="drawer-actions">
        <button id="btnResetPos" class="pill-btn" type="button" title="恢复自动排布位置">重置位置</button>
        <button id="btnDeleteBook" class="pill-btn danger-btn" type="button">删除</button>
      </div>
    `;

    openDrawer("书籍详情", html);

    const btnBack = document.getElementById("btnBackToCluster");
    if (btnBack && lastClusterContext) {
      btnBack.addEventListener("click", () => {
        const ctx = lastClusterContext;
        lastClusterContext = null;
        openClusterDrawer(ctx, book.id);
      });
    }

    bindHalfStarPicker(
      document.getElementById("starPicker"),
      document.getElementById("starValText"),
      book.rating || 0,
      (val) => {
        book.rating = val;
        saveState();
      }
    );

    document.getElementById("btnReplaceCover").addEventListener("click", () => {
      el.coverFileInput.dataset.bookId = book.id;
      el.coverFileInput.value = "";
      el.coverFileInput.click();
    });

    document.getElementById("chkFeatured").addEventListener("change", (e) => {
      book.featured = e.target.checked;
      saveState();
      renderCards({ reason: "shuffle" });
    });

    document.getElementById("inpTitle").addEventListener("input", (e) => {
      book.title = e.target.value;
      saveState();
      scheduleRenderCards();
    });

    document.getElementById("inpAuthor").addEventListener("input", (e) => {
      book.author = e.target.value;
      saveState();
    });

    document.getElementById("selCountry").addEventListener("change", (e) => {
      const c = COUNTRY_BY_ISO.get(e.target.value);
      if (c) {
        book.iso = c.iso;
        book.countryZh = c.zh;
        book.lat = c.lat;
        book.lon = c.lon;
        book.manualX = null;
        book.manualY = null;
        document.getElementById("inpLat").value = c.lat;
        document.getElementById("inpLon").value = c.lon;
      } else {
        book.iso = null;
        book.countryZh = "";
        book.lat = null;
        book.lon = null;
      }
      invalidateExportBasemapCache();
      saveState();
      updateUnmatchedBadge();
      renderCards();
    });

    const onCoordChange = () => {
      const lat = parseFloat(document.getElementById("inpLat").value);
      const lon = parseFloat(document.getElementById("inpLon").value);
      if (!isNaN(lat) && !isNaN(lon)) {
        book.lat = Math.max(-58, Math.min(84, lat));
        book.lon = Math.max(-180, Math.min(180, lon));
        book.manualX = null;
        book.manualY = null;
        saveState();
        updateUnmatchedBadge();
        renderCards();
      }
    };
    document.getElementById("inpLat").addEventListener("change", onCoordChange);
    document.getElementById("inpLon").addEventListener("change", onCoordChange);

    document.getElementById("inpDate").addEventListener("change", (e) => {
      book.date = e.target.value;
      saveState();
      renderYearTimeline();
    });

    document.getElementById("inpComment").addEventListener("input", (e) => {
      book.comment = e.target.value;
      saveState();
    });

    document.getElementById("btnResetPos").addEventListener("click", () => {
      book.manualX = null;
      book.manualY = null;
      saveState();
      renderCards();
      showToast("已恢复自动排布");
    });

    document.getElementById("btnDeleteBook").addEventListener("click", () => {
      state.books = state.books.filter(b => b.id !== book.id);
      invalidateExportBasemapCache();
      saveState();
      updateUnmatchedBadge();
      closeDrawer();
      renderCards();
      showToast("已删除书籍");
    });
  }

  function renderBookRowHtml(b, highlightedId = null) {
    const [bg, fg] = hashColor(b.title || "book");
    const retryThumbJs = "if(!this.dataset.r){this.dataset.r='1';if(this.src.endsWith('.jpg')){this.src=this.src.slice(0,-4)+'.webp';return;}if(this.src.endsWith('.webp')){this.src=this.src.slice(0,-5)+'.jpg';return;}}this.style.display='none';";
    const thumb = b.cover
      ? `<img src="${escapeHtml(resolveCoverUrl(b.cover))}" referrerpolicy="no-referrer" alt="" onerror="${retryThumbJs}" />`
      : `<span style="color:${fg};">${escapeHtml(b.title.slice(0, 4))}</span>`;
    const ratingStr = b.rating ? ` · ★ ${b.rating.toFixed(1)}` : "";
    const hl = highlightedId && b.id === highlightedId ? " is-highlighted" : "";
    return `<div class="book-row${hl}" data-book-id="${b.id}">
      <div class="book-row-thumb" style="background:${bg};">${thumb}</div>
      <div class="book-row-info">
        <div class="book-row-title">${escapeHtml(b.title)}</div>
        <div class="book-row-sub">${escapeHtml(b.author || "未知作者")}${b.countryZh ? ` · ${escapeHtml(b.countryZh)}` : ""}${ratingStr}</div>
      </div>
    </div>`;
  }

  function openClusterDrawer(item, highlightBookId = null) {
    lastClusterContext = null;
    // If user clicked a specific mini-tile, place it gently at top or highlight it in place
    const ordered = highlightBookId
      ? [
          ...item.books.filter(b => b.id === highlightBookId),
          ...item.books.filter(b => b.id !== highlightBookId)
        ]
      : item.books;

    const rowsHtml = ordered.map(b => renderBookRowHtml(b, highlightBookId)).join("");
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:13px;color:var(--ink-muted);font-weight:600;font-variant-numeric:tabular-nums;">共 ${item.books.length}</span>
        <button id="btnZoomCluster" class="pill-btn primary-btn" type="button">放大展开书架</button>
      </div>
      <div>${rowsHtml}</div>
    `;
    openDrawer("区域书单", html);

    document.getElementById("btnZoomCluster").addEventListener("click", () => {
      closeDrawer();
      camera.flyTo(item.ax, item.ay, 3.0, 520);
    });

    el.drawerBody.querySelectorAll(".book-row").forEach(row => {
      row.addEventListener("click", () => openBookDetail(row.dataset.bookId, item));
    });
  }

  function openBookListDrawer() {
    lastClusterContext = null;
    const unmatchedCount = state.books.filter(b => b.lat == null || b.lon == null).length;

    const renderList = (query = "") => {
      const q = query.trim().toLowerCase();
      const filtered = state.books.filter(b =>
        !q ||
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.author && b.author.toLowerCase().includes(q)) ||
        (b.countryZh && b.countryZh.toLowerCase().includes(q))
      );
      const container = document.getElementById("listItemsContainer");
      if (!container) return;
      container.innerHTML = filtered.length
        ? filtered.map(b => renderBookRowHtml(b)).join("")
        : `<p class="hint-text" style="text-align:center;margin-top:24px;">没有匹配的书籍</p>`;
      container.querySelectorAll(".book-row").forEach(row => {
        row.addEventListener("click", () => {
          const b = state.books.find(x => x.id === row.dataset.bookId);
          if (b && b.lat != null && b.lon != null) {
            const pt = lonLatToXY(b.lon, b.lat);
            camera.flyTo(pt.x, pt.y, Math.max(state.zoom, 2.0), 480);
          }
          openBookDetail(row.dataset.bookId);
        });
      });
    };

    const unmatchedBanner = unmatchedCount > 0
      ? `<div class="unmatched-banner">
           <span>有 ${unmatchedCount} 本书待手动定位国家</span>
           <button id="btnGoUnmatched" class="link-mini-btn" type="button" style="color:var(--warn);font-weight:600;">去定位 →</button>
         </div>`
      : "";

    openDrawer(`全部书单（${state.books.length}）`, `
      <div class="drawer-toolbar">
        <input id="bookListSearch" class="list-search" type="text" placeholder="搜索书名、作者或国家..." />
        <button id="btnDrawerAddBook" class="pill-btn primary-btn" type="button" title="手动添加一本书">
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 4.5v11M4.5 10h11" /></svg>
          <span>添加</span>
        </button>
      </div>
      ${unmatchedBanner}
      <div id="listItemsContainer"></div>
    `);

    renderList();
    document.getElementById("bookListSearch").addEventListener("input", (e) => renderList(e.target.value));
    document.getElementById("btnDrawerAddBook").addEventListener("click", openAddBookDrawer);
    const btnGoUnmatched = document.getElementById("btnGoUnmatched");
    if (btnGoUnmatched) btnGoUnmatched.addEventListener("click", openUnmatchedDrawer);
  }

  function openUnmatchedDrawer() {
    const unmatched = state.books.filter(b => b.lat == null || b.lon == null);
    if (unmatched.length === 0) {
      showToast("所有书籍都已定位到地图上");
      openBookListDrawer();
      return;
    }

    const opts = countryOptionsHtml("");
    const rowsHtml = unmatched.map(b => `
      <div class="unmatched-row" data-book-id="${b.id}">
        <div class="book-row-title">${escapeHtml(b.title)}</div>
        <div class="book-row-sub">${escapeHtml(b.author || "无作者信息")}</div>
        <div class="unmatched-assign">
          <select class="assign-select">${opts}</select>
          <button class="pill-btn primary-btn btn-assign-ok" type="button" style="padding:4px 10px;font-size:12px;">定位</button>
        </div>
      </div>
    `).join("");

    openDrawer(`待定位（${unmatched.length}）`, `
      <div class="drawer-back-bar"><button id="btnBackToList" class="drawer-back-btn" type="button">← 返回全部书单</button></div>
      <p class="hint-text">以下书籍未从作者字段自动识别出国籍，选择国家后将立即点亮在地图上：</p>
      <div>${rowsHtml}</div>
    `);

    document.getElementById("btnBackToList").addEventListener("click", openBookListDrawer);

    el.drawerBody.querySelectorAll(".unmatched-row").forEach(row => {
      const sel = row.querySelector(".assign-select");
      const btn = row.querySelector(".btn-assign-ok");
      btn.addEventListener("click", () => {
        const c = COUNTRY_BY_ISO.get(sel.value);
        if (!c) {
          showToast("请先选择一个国家");
          return;
        }
        const b = state.books.find(x => x.id === row.dataset.bookId);
        if (b) {
          b.iso = c.iso;
          b.countryZh = c.zh;
          b.lat = c.lat;
          b.lon = c.lon;
          invalidateExportBasemapCache();
          saveState();
          updateUnmatchedBadge();
          renderCards();
          row.remove();
          showToast(`已定位《${b.title}》到 ${c.zh}`);
          if (el.drawerBody.querySelectorAll(".unmatched-row").length === 0) {
            closeDrawer();
          }
        }
      });
    });
  }

  function compressImageFileToDataUrl(file, maxW = 360) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const cw = Math.max(1, Math.round(img.width * scale));
          const ch = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = cw;
          canvas.height = ch;
          canvas.getContext("2d").drawImage(img, 0, 0, cw, ch);
          resolve(canvas.toDataURL("image/jpeg", 0.86));
        };
        img.onerror = () => resolve(String(reader.result || ""));
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function openAddBookDrawer() {
    let uploadedCoverDataUrl = "";
    let selectedRating = 4.5;

    const html = `
      <div class="drawer-back-bar"><button id="btnAddBackToList" class="drawer-back-btn" type="button">← 返回全部书单</button></div>
      <div class="field">
        <label>书名 *</label>
        <input id="addTitle" type="text" placeholder="如：红与黑" />
      </div>
      <div class="field">
        <label>作者（支持 [法] 等前缀自动识别国家）</label>
        <input id="addAuthor" type="text" placeholder="如：[法] 司汤达" />
      </div>
      <div class="field">
        <label>国家 / 地区</label>
        <select id="addCountry">${countryOptionsHtml("")}</select>
      </div>
      <div class="field">
        <label>个人评分（点击半星调整）</label>
        <div class="star-rating-row">
          <div id="addStarPicker" class="stars-interactive"></div>
          <span id="addStarValText" class="star-val-text"></span>
        </div>
      </div>
      <div class="field">
        <label>上传本地封面（可选，支持 JPG / PNG / WebP）</label>
        <div id="addCoverDrop" class="add-cover-upload">
          <div id="addCoverPreview" class="add-cover-preview">+</div>
          <div>
            <div class="add-cover-hint">点击选择本地封面图片</div>
            <div class="add-cover-sub">自动压缩保存，导出高清 PNG 时原样呈现</div>
          </div>
        </div>
        <input id="addCoverFile" type="file" accept="image/*" class="hidden" />
      </div>
      <div class="field">
        <label>短评</label>
        <textarea id="addComment" placeholder="写一句阅读印象..."></textarea>
      </div>
      <div class="drawer-actions">
        <span></span>
        <button id="btnConfirmAdd" class="pill-btn solid-primary" type="button">添加到地图</button>
      </div>
    `;
    openDrawer("手动添加书籍", html);

    document.getElementById("btnAddBackToList").addEventListener("click", openBookListDrawer);

    bindHalfStarPicker(
      document.getElementById("addStarPicker"),
      document.getElementById("addStarValText"),
      selectedRating,
      (val) => { selectedRating = val; }
    );

    const addAuthor = document.getElementById("addAuthor");
    const addCountry = document.getElementById("addCountry");
    addAuthor.addEventListener("blur", () => {
      if (!addCountry.value) {
        const c = matchCountryFromAuthor(addAuthor.value);
        if (c) addCountry.value = c.iso;
      }
    });

    const addCoverDrop = document.getElementById("addCoverDrop");
    const addCoverFile = document.getElementById("addCoverFile");
    const addCoverPreview = document.getElementById("addCoverPreview");
    addCoverDrop.addEventListener("click", () => {
      addCoverFile.value = "";
      addCoverFile.click();
    });
    addCoverFile.addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      uploadedCoverDataUrl = await compressImageFileToDataUrl(f, 360);
      addCoverPreview.innerHTML = `<img src="${uploadedCoverDataUrl}" alt="cover preview" />`;
    });

    document.getElementById("btnConfirmAdd").addEventListener("click", () => {
      const title = document.getElementById("addTitle").value.trim();
      if (!title) {
        showToast("请输入书名");
        return;
      }
      const author = addAuthor.value.trim();
      const c = COUNTRY_BY_ISO.get(addCountry.value) || matchCountryFromAuthor(author);
      const comment = document.getElementById("addComment").value.trim();

      const book = {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        author,
        iso: c ? c.iso : null,
        countryZh: c ? c.zh : "",
        lat: c ? c.lat : null,
        lon: c ? c.lon : null,
        rating: selectedRating,
        date: new Date().toISOString().slice(0, 10),
        comment,
        cover: uploadedCoverDataUrl,
        url: "",
        featured: false
      };

      // If still in demo state, replace demo books cleanly with user's first personal book!
      if (state.isDemo) {
        state.books = [book];
        state.isDemo = false;
        syncDemoAndPrimaryUI();
      } else {
        state.books.unshift(book);
      }

      invalidateExportBasemapCache();
      saveState();
      updateUnmatchedBadge();
      renderCards();
      openBookDetail(book.id);
      showToast(`已添加《${title}》`);
    });
  }

  function updateUnmatchedBadge() {
    const count = state.books.filter(b => b.lat == null || b.lon == null).length;
    if (el.unmatchedBadge) {
      el.unmatchedBadge.textContent = String(count);
      el.unmatchedBadge.classList.toggle("hidden", count === 0);
    }
  }

  // =========================================================
  // Export Poster Darkroom (60fps Offscreen Basemap Cache + 1:1 Art Direction Parity)
  // =========================================================
  function buildCleanBasemapSvgString(viewBox, showGrid, includeOceanBg = true) {
    let gridSvg = "";
    if (showGrid) {
      for (let lon = -150; lon <= 150; lon += 30) {
        const x = (lon + 180) * 10;
        gridSvg += `<line x1="${x}" y1="-600" x2="${x}" y2="${ATLAS.H + 800}" stroke="#99bdd0" stroke-width="0.78" opacity="0.48"/>`;
      }
      for (let lat = -30; lat <= 60; lat += 30) {
        const y = (84 - lat) * 10;
        gridSvg += `<line x1="-600" y1="${y}" x2="${ATLAS.W + 600}" y2="${y}" stroke="#99bdd0" stroke-width="0.78" opacity="0.48"/>`;
      }
    }

    // Ocean labels always present (decoupled from graticule!)
    let oceanLabelsSvg = "";
    for (const oc of OCEAN_LABELS) {
      const pt = lonLatToXY(oc.lon, oc.lat);
      const tspans = oc.lines
        .map((l, idx) => `<tspan x="${pt.x.toFixed(1)}" dy="${idx === 0 ? 0 : Math.round(oc.size * 1.24)}">${l}</tspan>`)
        .join("");
      oceanLabelsSvg += `<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" text-anchor="middle" fill="#47748f" font-size="${oc.size}" font-style="italic" font-weight="500" letter-spacing="4.6" font-family="'Cormorant Garamond', 'Baskerville', Georgia, serif" opacity="0.66">${tspans}</text>`;
    }

    const readIsoCounts = getReadIsoCounts();
    let litPathsSvg = "";
    if (ATLAS.countryPaths) {
      for (const [iso, d] of Object.entries(ATLAS.countryPaths)) {
        if (readIsoCounts.has(iso)) {
          const [fill, stroke] = getCountryLitColor(iso);
          litPathsSvg += `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.0" stroke-linejoin="round"/>`;
        }
      }
    }

    const cnCol = readIsoCounts.has("CHN") ? getCountryLitColor("CHN") : null;
    const cnFillColor = cnCol ? cnCol[0] : UNREAD_LAND_FILL;
    const cnStrokeColor = cnCol ? cnCol[1] : UNREAD_LAND_STROKE;

    const contBordersSvg = CONTINENT_BORDERS
      .map(c => `<path d="${buildContinentBorderPathD(c)}" fill="none" stroke="#8e7d6b" stroke-width="1.35" stroke-dasharray="4 5" stroke-linecap="round" stroke-linejoin="round" opacity="0.56"/>`)
      .join("");

    const bgSvg = includeOceanBg
      ? `<defs>
           <radialGradient id="expOceanGrad" cx="50%" cy="46%" r="66%">
             <stop offset="0%" stop-color="#dceaf0"/>
             <stop offset="56%" stop-color="#cfe1ea"/>
             <stop offset="100%" stop-color="#c1d7e3"/>
           </radialGradient>
         </defs>
         <rect x="${viewBox.x}" y="${viewBox.y}" width="${viewBox.w}" height="${viewBox.h}" fill="url(#expOceanGrad)"/>`
      : "";

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}" width="${viewBox.outW}" height="${viewBox.outH}">
      ${bgSvg}
      ${gridSvg}
      ${oceanLabelsSvg}
      <path d="${ATLAS.landD}" fill="none" stroke="#9ec4d6" stroke-width="15" stroke-linejoin="round" opacity="0.16"/>
      <path d="${ATLAS.cnOutD}" fill="none" stroke="#9ec4d6" stroke-width="15" stroke-linejoin="round" opacity="0.16"/>
      <path d="${ATLAS.landD}" fill="none" stroke="#8eb8cd" stroke-width="7.2" stroke-linejoin="round" opacity="0.22"/>
      <path d="${ATLAS.cnOutD}" fill="none" stroke="#8eb8cd" stroke-width="7.2" stroke-linejoin="round" opacity="0.22"/>
      <path d="${ATLAS.landD}" fill="none" stroke="#7faac1" stroke-width="2.6" stroke-linejoin="round" opacity="0.30"/>
      <path d="${ATLAS.cnOutD}" fill="none" stroke="#7faac1" stroke-width="2.6" stroke-linejoin="round" opacity="0.30"/>
      <path d="${ATLAS.landD}" fill="${UNREAD_LAND_FILL}" stroke="${UNREAD_LAND_STROKE}" stroke-width="0.85" stroke-linejoin="round"/>
      ${litPathsSvg}
      <path d="${ATLAS.cnD}" fill="${cnFillColor}" stroke="none"/>
      <path d="${ATLAS.cnOutD}" fill="none" stroke="${cnStrokeColor}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="${ATLAS.landD}" fill="none" stroke="#b5a48c" stroke-width="1.2" stroke-linejoin="round" opacity="0.9"/>
      <path d="${ATLAS.cnOutD}" fill="none" stroke="#b5a48c" stroke-width="1.2" stroke-linejoin="round" opacity="0.9"/>
      <path d="${ATLAS.lineD}" fill="none" stroke="#a8544b" stroke-width="1.42" stroke-linecap="round" stroke-linejoin="round" opacity="0.78"/>
      ${contBordersSvg}
    </svg>`;
  }

  function loadImageCORS(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const tryLoad = (src, useCors, nextFallback) => {
        const img = new Image();
        if (useCors) {
          img.crossOrigin = "anonymous";
          img.referrerPolicy = "no-referrer";
        }
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (nextFallback) nextFallback();
          else resolve(null);
        };
        img.src = src;
      };

      if (url.startsWith("data:") || url.startsWith("blob:")) {
        tryLoad(url, false, null);
        return;
      }

      const resolved = resolveCoverUrl(url);
      const isDouban = /^https?:\/\/[^/]*doubanio\.com\//.test(url);
      if (resolved.startsWith("/cover?url=")) {
        const directWebp = url.endsWith(".jpg") ? url.slice(0, -4) + ".webp" : url;
        tryLoad(resolved, false, () => tryLoad(directWebp, true, null));
        return;
      }
      if (isDouban && url.endsWith(".jpg")) {
        tryLoad(url.slice(0, -4) + ".webp", true, () => tryLoad(url, true, null));
        return;
      }
      if (isDouban && url.endsWith(".webp")) {
        tryLoad(url.slice(0, -5) + ".jpg", true, () => tryLoad(url, true, null));
        return;
      }
      tryLoad(url, true, null);
    });
  }

  // Offscreen basemap raster cache -> 60fps (<3ms) live darkroom drag/zoom!
  async function getOffscreenBasemapCanvas() {
    const cacheKey = `${state.showGrid ? 1 : 0}|${state.selectedYear || ""}|${state.replayUpToYear || ""}|${state.books.length}`;
    if (exportBasemapCache && exportBasemapCache.key === cacheKey) {
      return exportBasemapCache;
    }
    const worldBox = { x: -450, y: -450, w: ATLAS.W + 900, h: ATLAS.H + 900, outW: 2400, outH: Math.round(2400 * ((ATLAS.H + 900) / (ATLAS.W + 900))) };
    const svgStr = buildCleanBasemapSvgString(worldBox, state.showGrid, false);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = await loadImageCORS(url);
    URL.revokeObjectURL(url);

    const c = document.createElement("canvas");
    c.width = worldBox.outW;
    c.height = worldBox.outH;
    if (img) c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);

    exportBasemapCache = { key: cacheKey, canvas: c, box: worldBox };
    return exportBasemapCache;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const cr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + cr, y);
    ctx.arcTo(x + w, y, x + w, y + h, cr);
    ctx.arcTo(x + w, y + h, x, y + h, cr);
    ctx.arcTo(x, y + h, x, y, cr);
    ctx.arcTo(x, y, x + w, y, cr);
    ctx.closePath();
  }

  function drawBookSheenCanvas(ctx, x, y, w, h, isMini = false) {
    const gSpine = ctx.createLinearGradient(x, y, x + w, y);
    const mult = isMini ? 0.72 : 1.0;
    gSpine.addColorStop(0, `rgba(18,14,10,${(0.24 * mult).toFixed(3)})`);
    gSpine.addColorStop(0.03, `rgba(255,255,255,${(0.30 * mult).toFixed(3)})`);
    gSpine.addColorStop(0.055, `rgba(18,14,10,${(0.16 * mult).toFixed(3)})`);
    gSpine.addColorStop(0.085, `rgba(255,255,255,${(0.09 * mult).toFixed(3)})`);
    gSpine.addColorStop(0.17, "rgba(255,255,255,0)");
    gSpine.addColorStop(1, `rgba(18,14,10,${(0.05 * mult).toFixed(3)})`);
    ctx.fillStyle = gSpine;
    ctx.fillRect(x, y, w, h);

    if (!isMini) {
      const gTop = ctx.createLinearGradient(x, y, x, y + h);
      gTop.addColorStop(0, "rgba(255,255,255,0.11)");
      gTop.addColorStop(0.28, "rgba(255,255,255,0)");
      gTop.addColorStop(1, "rgba(18,14,10,0.08)");
      ctx.fillStyle = gTop;
      ctx.fillRect(x, y, w, h);
    }
  }

  function drawTypoCoverCanvas(ctx, book, x, y, w, h, isMini) {
    const [bg, fg] = hashColor(book.title || "book");
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(x, y, Math.max(2, w * 0.06), h);

    ctx.fillStyle = fg;
    const fz = Math.max(7, Math.min(isMini ? 12 : 17, w * (isMini ? 0.21 : 0.18)));
    ctx.font = `600 ${fz}px "Noto Serif SC", "Songti SC", Georgia, serif`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    const pad = Math.max(3, w * 0.1);
    const maxW = w - pad * 2;
    const chars = Array.from(book.title || "");
    let line = "";
    let ly = y + pad;
    const maxLines = isMini ? 3 : 4;
    let lineCount = 0;

    for (const ch of chars) {
      if (ctx.measureText(line + ch).width > maxW && line.length > 0) {
        ctx.fillText(line, x + pad, ly);
        ly += fz * 1.26;
        lineCount++;
        if (lineCount >= maxLines) break;
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line && lineCount < maxLines) ctx.fillText(line, x + pad, ly);
  }

  function resetExportCamera() {
    state.exportZoom = 1.0;
    state.exportPanX = 0;
    state.exportPanY = 0;
  }

  function getBaseExportViewport(ratio) {
    if (ratio === "4:3") {
      const outW = 2400, outH = 1800;
      const worldW = ATLAS.W;
      const worldH = worldW * (3 / 4);
      return { x: 0, y: (ATLAS.H - worldH) / 2, w: worldW, h: worldH, outW, outH };
    }
    if (ratio === "3:4") {
      const outW = 1800, outH = 2400;
      const worldH = ATLAS.H * 1.15;
      const worldW = worldH * (3 / 4);
      const cx = (ATLAS.W / 2 - state.tx) / state.zoom;
      const cy = (ATLAS.H / 2 - state.ty) / state.zoom;
      return { x: cx - worldW / 2, y: cy - worldH / 2, w: worldW, h: worldH, outW, outH };
    }
    const outW = 2400;
    const extraTop = 90 / state.zoom;
    const extraBottom = el.expShowTitle.checked ? 260 / state.zoom : 70 / state.zoom;
    const worldW = ATLAS.W / state.zoom;
    const worldH = ATLAS.H / state.zoom + extraTop + extraBottom;
    const outH = Math.round(outW * (worldH / worldW));
    return {
      x: state.zoom <= 1.001 ? 0 : -state.tx / state.zoom,
      y: -state.ty / state.zoom - extraTop,
      w: worldW,
      h: worldH,
      outW,
      outH
    };
  }

  function getExportViewport(ratio) {
    const base = getBaseExportViewport(ratio);
    const z = Math.max(0.85, Math.min(6.0, state.exportZoom || 1.0));
    const w = base.w / z;
    const h = base.h / z;
    const cx = base.x + base.w / 2 + state.exportPanX;
    const cy = base.y + base.h / 2 + state.exportPanY;
    const minCx = -ATLAS.W * 0.15 + w / 2;
    const maxCx = ATLAS.W * 1.15 - w / 2;
    const minCy = -ATLAS.H * 0.25 + h / 2;
    const maxCy = ATLAS.H * 1.25 - h / 2;
    const clampedCx = minCx <= maxCx ? Math.max(minCx, Math.min(maxCx, cx)) : base.x + base.w / 2;
    const clampedCy = minCy <= maxCy ? Math.max(minCy, Math.min(maxCy, cy)) : base.y + base.h / 2;
    state.exportPanX = clampedCx - (base.x + base.w / 2);
    state.exportPanY = clampedCy - (base.y + base.h / 2);
    return { x: clampedCx - w / 2, y: clampedCy - h / 2, w, h, outW: base.outW, outH: base.outH };
  }

  const exportImgCache = new Map();

  async function preloadExportCovers() {
    const urls = new Set();
    for (const item of state.layoutItems) {
      const limit = item.books.length === 1 ? 1 : item.cols * item.rows;
      for (const b of item.books.slice(0, limit)) {
        if (b.cover && !exportImgCache.has(b.cover)) urls.add(b.cover);
      }
    }
    if (urls.size > 0) {
      await Promise.all(Array.from(urls).map(async (u) => {
        const img = await loadImageCORS(u);
        if (img) exportImgCache.set(u, img);
      }));
    }
  }

  async function renderExportCanvas(canvas, scaleFactor = 1.0, useFastOffscreen = false) {
    const vpFull = getExportViewport(state.exportRatio);
    const outW = Math.max(320, Math.round(vpFull.outW * scaleFactor));
    const outH = Math.max(240, Math.round(vpFull.outH * scaleFactor));
    const vp = { ...vpFull, outW, outH };

    if (canvas.width !== vp.outW || canvas.height !== vp.outH) {
      canvas.width = vp.outW;
      canvas.height = vp.outH;
    }
    const ctx = canvas.getContext("2d");

    // 1. Mineral Glacier radial ocean sky gradient
    const skyGrad = ctx.createRadialGradient(
      vp.outW * 0.5, vp.outH * 0.46, vp.outW * 0.05,
      vp.outW * 0.5, vp.outH * 0.46, Math.max(vp.outW, vp.outH) * 0.68
    );
    skyGrad.addColorStop(0, "#dceaf0");
    skyGrad.addColorStop(0.56, "#cfe1ea");
    skyGrad.addColorStop(1, "#c1d7e3");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, vp.outW, vp.outH);

    // 2. Vector basemap (fast offscreen cache during interactive preview; crisp direct SVG for final download)
    if (useFastOffscreen) {
      const cached = await getOffscreenBasemapCanvas();
      const b = cached.box;
      const sxB = cached.canvas.width / b.w;
      const syB = cached.canvas.height / b.h;
      const srcX = (vp.x - b.x) * sxB;
      const srcY = (vp.y - b.y) * syB;
      const srcW = vp.w * sxB;
      const srcH = vp.h * syB;
      ctx.drawImage(cached.canvas, srcX, srcY, srcW, srcH, 0, 0, vp.outW, vp.outH);
    } else {
      const baseSvg = buildCleanBasemapSvgString(vp, state.showGrid, false);
      const svgBlob = new Blob([baseSvg], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);
      const baseImg = await loadImageCORS(svgUrl);
      URL.revokeObjectURL(svgUrl);
      if (baseImg) ctx.drawImage(baseImg, 0, 0, vp.outW, vp.outH);
    }

    // 3. Seamless Archival Cotton Paper Grain
    const grainPat = ctx.createPattern(getPaperGrainCanvas(), "repeat");
    if (grainPat) {
      ctx.save();
      ctx.fillStyle = grainPat;
      ctx.fillRect(0, 0, vp.outW, vp.outH);
      ctx.restore();
    }

    await preloadExportCovers();

    const sx = vp.outW / vp.w;
    const sy = vp.outH / vp.h;
    const mapX = (wx) => (wx - vp.x) * sx;
    const mapY = (wy) => (wy - vp.y) * sy;

    // 4. Draw 0° Upright Books with Dual Shadow, Spine Sheen, Bookmark Ribbon & Translucent Vellum Tray
    for (const item of state.layoutItems) {
      const uiScale = (item.singleW || 110) / 110;
      const x = mapX(item.x);
      const y = mapY(item.y);
      const w = item.w * sx;
      const h = item.h * sy;
      if (x + w < -20 || x > vp.outW + 20 || y + h < -60 || y > vp.outH + 20) continue;

      const isSingle = item.books.length === 1;
      const r = (isSingle ? 2.6 : 4.0) * uiScale * sx;

      // Featured Cinnabar Swallowtail Bookmark Ribbon
      if (isSingle && item.featured) {
        const rw = 11.5 * uiScale * sx;
        const rh = 14.5 * uiScale * sy;
        const rxB = x + w - 20 * uiScale * sx;
        const ryB = y + h - 2 * uiScale * sy;
        ctx.save();
        ctx.fillStyle = "#a8544b";
        ctx.beginPath();
        ctx.moveTo(rxB, ryB);
        ctx.lineTo(rxB + rw, ryB);
        ctx.lineTo(rxB + rw, ryB + rh);
        ctx.lineTo(rxB + rw / 2, ryB + rh * 0.72);
        ctx.lineTo(rxB, ryB + rh);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Dual Prussian-ink museum shadows (soft ambient + crisp contact)
      ctx.save();
      ctx.shadowColor = item.featured ? "rgba(24,48,66,0.22)" : "rgba(24,48,66,0.14)";
      ctx.shadowBlur = (item.featured ? 22 : 12) * scaleFactor;
      ctx.shadowOffsetY = (item.featured ? 11 : 5) * scaleFactor;
      drawRoundedRect(ctx, x, y, w, h, r);
      ctx.fillStyle = isSingle
        ? (item.featured ? "#faf6ee" : "#faf7f1")
        : "rgba(252, 249, 243, 0.80)";
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = "rgba(22,40,54,0.20)";
      ctx.shadowBlur = 3 * scaleFactor;
      ctx.shadowOffsetY = 1.6 * scaleFactor;
      drawRoundedRect(ctx, x, y, w, h, r);
      ctx.fillStyle = isSingle
        ? (item.featured ? "#faf6ee" : "#faf7f1")
        : "rgba(252, 249, 243, 0.80)";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = isSingle
        ? (item.featured ? "rgba(56,48,40,0.24)" : "rgba(42,58,72,0.17)")
        : "rgba(36,58,76,0.16)";
      ctx.lineWidth = Math.max(0.7, (isSingle && item.featured ? 1.05 : 0.95) * uiScale * sx);
      ctx.stroke();
      ctx.restore();

      const pad = (isSingle ? (item.featured ? 2.2 : 2.0) : Math.max(3.2, 4.2)) * uiScale * sx;
      const ix = x + pad;
      const iy = y + pad;
      const iw = Math.max(4, w - pad * 2);
      const ih = Math.max(4, h - pad * 2);

      if (isSingle) {
        const b = item.books[0];
        const img = b.cover ? exportImgCache.get(b.cover) : null;
        ctx.save();
        drawRoundedRect(ctx, ix, iy, iw, ih, Math.max(0.8, r - 0.8 * scaleFactor));
        ctx.clip();
        if (img) ctx.drawImage(img, ix, iy, iw, ih);
        else drawTypoCoverCanvas(ctx, b, ix, iy, iw, ih, false);
        drawBookSheenCanvas(ctx, ix, iy, iw, ih, false);
        ctx.restore();
      } else {
        const gap = Math.max(1.2, 3.2 * uiScale * sx);
        const tw = (iw - gap * (item.cols - 1)) / item.cols;
        const th = (ih - gap * (item.rows - 1)) / item.rows;
        const shown = item.books.slice(0, item.cols * item.rows);
        const tr = Math.max(0.8, 1.4 * uiScale * sx);

        shown.forEach((b, idx) => {
          const col = idx % item.cols;
          const row = Math.floor(idx / item.cols);
          const tx = ix + col * (tw + gap);
          const ty = iy + row * (th + gap);

          // Crisp mini shadow
          ctx.fillStyle = "rgba(20, 36, 50, 0.22)";
          drawRoundedRect(ctx, tx, ty + 1.0 * uiScale * sy, tw, th, tr);
          ctx.fill();

          const img = b.cover ? exportImgCache.get(b.cover) : null;
          ctx.save();
          drawRoundedRect(ctx, tx, ty, tw, th, tr);
          ctx.clip();
          if (img) ctx.drawImage(img, tx, ty, tw, th);
          else drawTypoCoverCanvas(ctx, b, tx, ty, tw, th, true);
          drawBookSheenCanvas(ctx, tx, ty, tw, th, true);
          ctx.restore();
        });

        // Proportional Prussian-Ink serif count ABOVE cluster with subtle optical halo
        const count = item.books.length;
        const fz = Math.max(9, getCountFontSize(count, uiScale) * sx);
        const cyText = y - 13 * uiScale * sy;
        ctx.save();
        ctx.font = `600 ${fz}px "Cormorant Garamond", "Baskerville", Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(218, 234, 242, 0.82)";
        ctx.lineWidth = Math.max(2, 3.6 * sx);
        ctx.strokeText(String(count), x + w / 2, cyText);
        ctx.fillStyle = "#1d4b6d";
        ctx.fillText(String(count), x + w / 2, cyText);
        ctx.restore();
      }
    }

    // 5. Gallery Bottom Lockup (ReadMap + 28px decorative rule + poetic summary + italic signature)
    if (el.expShowTitle.checked) {
      const cap = getActiveCaptionTexts();
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      ctx.fillStyle = "#193e5a";
      ctx.font = `500 ${Math.round(58 * scaleFactor)}px "Cormorant Garamond", "Iowan Old Style", "Noto Serif SC", Georgia, serif`;
      ctx.fillText(cap.title, vp.outW / 2, vp.outH - 114 * scaleFactor);

      // Centered fine decorative rule (matching live UI!)
      const ruleW = 74 * scaleFactor;
      ctx.fillStyle = "rgba(30, 73, 104, 0.28)";
      ctx.fillRect(vp.outW / 2 - ruleW / 2, vp.outH - 94 * scaleFactor, ruleW, Math.max(1, 2.2 * scaleFactor));

      ctx.fillStyle = "#2d5570";
      ctx.font = `500 ${Math.round(30 * scaleFactor)}px "Noto Serif SC", "Songti SC", Georgia, serif`;
      ctx.fillText(cap.summaryPlain, vp.outW / 2, vp.outH - 50 * scaleFactor);
      ctx.restore();
    }

    const sigText = (state.signature || "").trim();
    if (sigText) {
      ctx.save();
      ctx.font = `italic 400 ${Math.round(25 * scaleFactor)}px "Cormorant Garamond", "Noto Serif SC", Georgia, serif`;
      ctx.fillStyle = "rgba(25, 62, 90, 0.48)";
      ctx.textAlign = "right";
      ctx.fillText(sigText, vp.outW - 44 * scaleFactor, vp.outH - 34 * scaleFactor);
      ctx.restore();
    }

    return vpFull;
  }

  let previewSeq = 0;
  let previewRaf = null;
  function scheduleExportPreview() {
    if (previewRaf) return;
    previewRaf = requestAnimationFrame(() => {
      previewRaf = null;
      updateExportPreview(false);
    });
  }

  async function updateExportPreview(showLoading = false) {
    if (!el.exportPreviewCanvas || !el.exportModal.classList.contains("is-open")) return;
    const seq = ++previewSeq;
    if (showLoading && el.exportPreviewLoading) el.exportPreviewLoading.classList.add("is-loading");
    const vpFull = await renderExportCanvas(el.exportPreviewCanvas, 0.38, true);
    if (seq !== previewSeq) return;
    if (el.exportPreviewLoading) el.exportPreviewLoading.classList.remove("is-loading");
    if (el.exportPreviewMeta) {
      const ratioLabel = state.exportRatio === "current" ? "当前视图" : state.exportRatio;
      const zoomTxt = state.exportZoom !== 1 ? ` · ${state.exportZoom.toFixed(1)}×` : "";
      el.exportPreviewMeta.textContent = `拖拽取景 · 滚轮缩放 · ${vpFull.outW} × ${vpFull.outH} px（${ratioLabel}${zoomTxt}）`;
    }
  }

  async function exportPNG() {
    showToast("正在渲染 2400px 收藏级 PNG...");
    const canvas = document.createElement("canvas");
    await renderExportCanvas(canvas, 1.0, false);
    const link = document.createElement("a");
    link.download = `ReadMap-${state.exportRatio.replace(":", "x")}-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("高清海报 PNG 已保存");
  }

  async function copyExportPNG() {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
      showToast("当前浏览器不支持直接复制图片，请点击「下载高清 PNG」");
      return;
    }
    showToast("正在生成高清图并写入剪贴板...");
    try {
      const canvas = document.createElement("canvas");
      await renderExportCanvas(canvas, 1.0, false);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Empty PNG blob");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("已复制到剪贴板，可直接粘贴发送");
    } catch (err) {
      console.warn("Clipboard image copy failed:", err);
      showToast("剪贴板写入受限，请直接点击「下载高清 PNG」");
    }
  }

  function exportSVG() {
    const vp = getExportViewport(state.exportRatio);
    const svgText = buildCleanBasemapSvgString(vp, state.showGrid, true);
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ReadMap-basemap-${new Date().toISOString().slice(0, 10)}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("纯矢量底图 SVG 已下载");
  }

  // =========================================================
  // Wire UI Events
  // =========================================================
  function syncExportCaptionUI() {
    if (el.expCaptionFields) {
      el.expCaptionFields.classList.toggle("hidden", !el.expShowTitle.checked);
    }
    if (el.expTitleInput && document.activeElement !== el.expTitleInput) {
      el.expTitleInput.value = state.title || "";
    }
    if (el.expTitleCount) {
      el.expTitleCount.textContent = `${Array.from(state.title || "").length} / 28`;
    }
    if (el.expSummaryInput && document.activeElement !== el.expSummaryInput) {
      el.expSummaryInput.value = state.customSummary || "";
    }
    if (el.expSummaryCount) {
      el.expSummaryCount.textContent = `${Array.from(state.customSummary || "").length} / 42`;
    }
    if (el.btnResetSummary) {
      el.btnResetSummary.classList.toggle("hidden", !(state.customSummary || "").trim());
    }
    if (el.expSignatureInput && document.activeElement !== el.expSignatureInput) {
      el.expSignatureInput.value = state.signature || "";
    }
    if (el.expSigCount) {
      el.expSigCount.textContent = `${Array.from(state.signature || "").length} / 24`;
    }
    if (el.expShowGrid) {
      el.expShowGrid.checked = state.showGrid;
    }
  }

  function syncRatioThumb() {
    if (!el.exportRatioGroup || !el.exportRatioThumb) return;
    const btns = Array.from(el.exportRatioGroup.querySelectorAll(".seg-btn"));
    const idx = Math.max(0, btns.findIndex(b => b.dataset.ratio === state.exportRatio));
    btns.forEach((b, i) => b.classList.toggle("active", i === idx));
    el.exportRatioThumb.style.transform = `translateX(${idx * 100}%)`;
  }

  function initUI() {
    syncDemoAndPrimaryUI();
    syncSignatureDisplay();
    el.layerGraticule.classList.toggle("is-hidden", !state.showGrid);

    // Inline editing on bottom lockup & bottom-right signature
    if (el.captionTitle) {
      el.captionTitle.addEventListener("click", () => startInlineEdit("title"));
      el.captionTitle.addEventListener("keydown", (e) => { if (e.key === "Enter") startInlineEdit("title"); });
    }
    if (el.captionSummary) {
      el.captionSummary.addEventListener("click", () => startInlineEdit("summary"));
      el.captionSummary.addEventListener("keydown", (e) => { if (e.key === "Enter") startInlineEdit("summary"); });
    }
    if (el.mapSignature) {
      el.mapSignature.addEventListener("click", () => startInlineEdit("signature"));
      el.mapSignature.addEventListener("keydown", (e) => { if (e.key === "Enter") startInlineEdit("signature"); });
    }

    // Topbar actions
    if (el.btnShuffleHighlight) {
      el.btnShuffleHighlight.addEventListener("click", () => shuffleHighlightBooks(false));
    }
    if (el.btnList) {
      el.btnList.addEventListener("click", openBookListDrawer);
    }

    // Smooth Zoom Controls
    el.btnZoomIn.addEventListener("click", () => {
      const cx = (ATLAS.W / 2 - state.tx) / state.zoom;
      const cy = (ATLAS.H / 2 - state.ty) / state.zoom;
      camera.flyTo(cx, cy, Math.min(7.5, state.zoom * 1.42), 240);
    });
    el.btnZoomOut.addEventListener("click", () => {
      const cx = (ATLAS.W / 2 - state.tx) / state.zoom;
      const cy = (ATLAS.H / 2 - state.ty) / state.zoom;
      camera.flyTo(cx, cy, Math.max(1.0, state.zoom / 1.42), 240);
    });
    el.btnResetView.addEventListener("click", () => camera.resetAnimated());

    el.btnCloseDrawer.addEventListener("click", closeDrawer);

    // Smooth Modal Open/Close (No display:none!)
    const openModal = (m) => {
      hideBookTooltip();
      m.setAttribute("aria-hidden", "false");
      m.classList.add("is-open");
    };
    const closeModals = () => {
      [el.importModal, el.exportModal].forEach(m => {
        if (!m) return;
        m.classList.remove("is-open");
        m.setAttribute("aria-hidden", "true");
      });
      resetClearConfirm();
    };

    el.btnImport.addEventListener("click", () => {
      syncDemoAndPrimaryUI();
      openModal(el.importModal);
    });
    if (el.btnDemoBanner) {
      el.btnDemoBanner.addEventListener("click", () => {
        syncDemoAndPrimaryUI();
        openModal(el.importModal);
      });
    }
    el.btnExport.addEventListener("click", () => {
      stopTimelineReplay();
      resetExportCamera();
      syncExportCaptionUI();
      syncRatioThumb();
      openModal(el.exportModal);
      updateExportPreview(true);
    });

    document.querySelectorAll(".modal-close, .modal-backdrop").forEach(node => {
      node.addEventListener("click", closeModals);
    });

    // CSV Import
    el.importDropZone.addEventListener("click", () => {
      el.csvFileInput.value = "";
      el.csvFileInput.click();
    });

    const handleCSVFile = (file) => {
      if (!file) return;
      const modeEl = document.querySelector('input[name="importMode"]:checked');
      const mode = modeEl ? modeEl.value : "append";
      const reader = new FileReader();
      reader.onload = () => {
        closeModals();
        importCSVText(String(reader.result || ""), mode);
      };
      reader.readAsText(file, "utf-8");
    };
    el.csvFileInput.addEventListener("change", (e) => handleCSVFile(e.target.files[0]));

    // Local cover replacement
    el.coverFileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      const bookId = el.coverFileInput.dataset.bookId;
      if (!file || !bookId) return;
      const dataUrl = await compressImageFileToDataUrl(file, 400);
      const b = state.books.find(x => x.id === bookId);
      if (b) {
        b.cover = dataUrl;
        saveState();
        renderCards();
        openBookDetail(bookId);
        showToast("已更新本地封面");
      }
    });

    // Global Drag & Drop CSV Overlay
    let dragCounter = 0;
    window.addEventListener("dragenter", (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) {
        dragCounter++;
        el.dropOverlay.setAttribute("aria-hidden", "false");
        el.dropOverlay.classList.add("is-open");
      }
    });
    window.addEventListener("dragleave", () => {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) {
        el.dropOverlay.classList.remove("is-open");
        el.dropOverlay.setAttribute("aria-hidden", "true");
      }
    });
    window.addEventListener("dragover", (e) => e.preventDefault());
    window.addEventListener("drop", (e) => {
      e.preventDefault();
      dragCounter = 0;
      el.dropOverlay.classList.remove("is-open");
      el.dropOverlay.setAttribute("aria-hidden", "true");
      const file = e.dataTransfer && e.dataTransfer.files[0];
      if (file && (file.name.toLowerCase().endsWith(".csv") || file.type.includes("csv"))) {
        handleCSVFile(file);
      }
    });

    // Demo Reset & Two-Click Inline Clear All Confirmation (prevents accidental wipe!)
    el.btnLoadDemo.addEventListener("click", () => {
      stopTimelineReplay();
      state.books = DEFAULT_BOOKS.map(b => ({ ...b }));
      state.isDemo = true;
      state.selectedYear = null;
      state.clusterOffsets = {};
      invalidateExportBasemapCache();
      saveState();
      syncDemoAndPrimaryUI();
      updateUnmatchedBadge();
      closeModals();
      resetViewImmediate();
      showToast("已恢复示例书单");
    });

    let clearConfirmTimer = null;
    let awaitingClearConfirm = false;
    function resetClearConfirm() {
      clearTimeout(clearConfirmTimer);
      awaitingClearConfirm = false;
      if (el.btnClearAll) {
        el.btnClearAll.textContent = "清空全部";
        el.btnClearAll.classList.remove("danger-confirm");
      }
    }

    el.btnClearAll.addEventListener("click", () => {
      if (!awaitingClearConfirm) {
        awaitingClearConfirm = true;
        el.btnClearAll.textContent = "再点一次确认清空";
        el.btnClearAll.classList.add("danger-confirm");
        clearConfirmTimer = setTimeout(resetClearConfirm, 3600);
        return;
      }
      resetClearConfirm();
      stopTimelineReplay();
      state.books = [];
      state.isDemo = false;
      state.selectedYear = null;
      state.clusterOffsets = {};
      invalidateExportBasemapCache();
      saveState();
      syncDemoAndPrimaryUI();
      updateUnmatchedBadge();
      closeModals();
      closeDrawer();
      renderCards();
      showToast("已清空全部书单");
    });

    // Export Darkroom Controls
    el.exportRatioGroup.querySelectorAll(".seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.exportRatio = btn.dataset.ratio;
        syncRatioThumb();
        resetExportCamera();
        updateExportPreview(false);
      });
    });

    el.expShowTitle.addEventListener("change", () => {
      syncExportCaptionUI();
      updateExportPreview(false);
    });

    if (el.expShowGrid) {
      el.expShowGrid.addEventListener("change", () => {
        state.showGrid = el.expShowGrid.checked;
        el.layerGraticule.classList.toggle("is-hidden", !state.showGrid);
        invalidateExportBasemapCache();
        saveState();
        updateExportPreview(false);
      });
    }

    el.expTitleInput.addEventListener("input", (e) => {
      state.title = e.target.value.slice(0, 28);
      syncExportCaptionUI();
      updateCaption(false);
      saveState();
      scheduleExportPreview();
    });

    el.expSummaryInput.addEventListener("input", (e) => {
      state.customSummary = e.target.value.slice(0, 42);
      syncExportCaptionUI();
      updateCaption(false);
      saveState();
      scheduleExportPreview();
    });

    el.btnResetSummary.addEventListener("click", () => {
      state.customSummary = "";
      syncExportCaptionUI();
      updateCaption(false);
      saveState();
      updateExportPreview(false);
    });

    el.expSignatureInput.addEventListener("input", (e) => {
      state.signature = e.target.value.slice(0, 24);
      syncExportCaptionUI();
      syncSignatureDisplay();
      saveState();
      scheduleExportPreview();
    });

    el.btnExpZoomIn.addEventListener("click", () => {
      state.exportZoom = Math.min(6.0, state.exportZoom * 1.25);
      scheduleExportPreview();
    });
    el.btnExpZoomOut.addEventListener("click", () => {
      state.exportZoom = Math.max(0.85, state.exportZoom / 1.25);
      scheduleExportPreview();
    });
    el.btnExpReset.addEventListener("click", () => {
      resetExportCamera();
      scheduleExportPreview();
    });

    // Interactive 60fps Drag + Wheel Zoom + Rule-of-Thirds Guides inside Export Darkroom
    if (el.exportPreviewCanvas) {
      let expDrag = null;
      el.exportPreviewCanvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const rect = el.exportPreviewCanvas.getBoundingClientRect();
        const vp = getExportViewport(state.exportRatio);
        expDrag = {
          startX: e.clientX,
          startY: e.clientY,
          origPanX: state.exportPanX,
          origPanY: state.exportPanY,
          worldPerPxX: vp.w / Math.max(1, rect.width),
          worldPerPxY: vp.h / Math.max(1, rect.height)
        };
        el.exportPreviewCanvas.classList.add("dragging");
        if (el.exportThirdsGrid) el.exportThirdsGrid.classList.add("is-active");
        el.exportPreviewCanvas.setPointerCapture(e.pointerId);
      });

      el.exportPreviewCanvas.addEventListener("pointermove", (e) => {
        if (!expDrag) return;
        const dx = (e.clientX - expDrag.startX) * expDrag.worldPerPxX;
        const dy = (e.clientY - expDrag.startY) * expDrag.worldPerPxY;
        state.exportPanX = expDrag.origPanX - dx;
        state.exportPanY = expDrag.origPanY - dy;
        scheduleExportPreview();
      });

      const endExpDrag = () => {
        if (!expDrag) return;
        expDrag = null;
        el.exportPreviewCanvas.classList.remove("dragging");
        if (el.exportThirdsGrid) el.exportThirdsGrid.classList.remove("is-active");
      };
      el.exportPreviewCanvas.addEventListener("pointerup", endExpDrag);
      el.exportPreviewCanvas.addEventListener("pointercancel", endExpDrag);

      el.exportPreviewCanvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        state.exportZoom = Math.max(0.85, Math.min(6.0, state.exportZoom * factor));
        scheduleExportPreview();
      }, { passive: false });
    }

    el.btnDoExportPng.addEventListener("click", () => {
      closeModals();
      exportPNG();
    });
    if (el.btnCopyExportPng) {
      el.btnCopyExportPng.addEventListener("click", copyExportPNG);
    }
    el.btnDoExportSvg.addEventListener("click", () => {
      closeModals();
      exportSVG();
    });

    // Companion Browser Extension Two-Way Handshake & Sync Receiver (Read List v1.1+)
    let extConnected = false;
    const extStatusEl = document.getElementById("extSyncStatus");
    const extDirectActions = document.getElementById("extDirectActions");
    const extInstallGuide = document.getElementById("extInstallGuide");
    const btnSyncDoubanDirect = document.getElementById("btnSyncDoubanDirect");
    const btnSyncWeReadDirect = document.getElementById("btnSyncWeReadDirect");
    const chkDirectWeReadFinished = document.getElementById("chkDirectWeReadFinished");

    const markExtensionReady = () => {
      if (extConnected) return;
      extConnected = true;
      if (extStatusEl) {
        extStatusEl.classList.add("is-connected");
        extStatusEl.innerHTML = `<span class="sync-dot" aria-hidden="true"></span><span>已连接 Read List 插件 · 点下方按钮一键同步</span>`;
      }
      if (extDirectActions) extDirectActions.classList.remove("hidden");
      if (extInstallGuide) extInstallGuide.classList.add("hidden");
    };

    if (document.documentElement.dataset.readlistExt) {
      markExtensionReady();
    } else {
      window.postMessage({ type: "READLIST_PING" }, "*");
    }

    el.btnImport.addEventListener("click", () => {
      if (!extConnected) window.postMessage({ type: "READLIST_PING" }, "*");
    });
    if (el.btnDemoBanner) {
      el.btnDemoBanner.addEventListener("click", () => {
        if (!extConnected) window.postMessage({ type: "READLIST_PING" }, "*");
      });
    }

    if (btnSyncDoubanDirect) {
      btnSyncDoubanDirect.addEventListener("click", () => {
        window.postMessage({ type: "READLIST_START_SYNC", platform: "douban" }, "*");
        showToast("正在打开豆瓣「读过」，登录后将自动同步回本页…", 3600);
      });
    }
    if (btnSyncWeReadDirect) {
      btnSyncWeReadDirect.addEventListener("click", () => {
        window.postMessage({
          type: "READLIST_START_SYNC",
          platform: "weread",
          onlyFinished: Boolean(chkDirectWeReadFinished && chkDirectWeReadFinished.checked)
        }, "*");
        showToast("正在打开微信读书，扫码登录后将自动同步回本页…", 3600);
      });
    }

    window.addEventListener("message", (event) => {
      const data = event && event.data;
      if (!data) return;

      if (data.type === "READLIST_EXT_READY") {
        markExtensionReady();
        return;
      }

      if (data.type !== "RTT_SYNC_BOOKS" || !Array.isArray(data.books)) return;
      const normalized = data.books
        .filter(b => b && b.title && b.title !== "被封禁的图书" && b.title !== "未知图书")
        .map((b, i) => {
          const country = matchCountryFromAuthor(b.author || "", b.country || "");
          const rNum = parseFloat(b.rating);
          const rating = !isNaN(rNum) && rNum > 0 ? Math.min(5, Math.round(rNum * 2) / 2) : 0;
          return {
            id: `sync-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            title: String(b.title).trim(),
            author: String(b.author || "").trim(),
            iso: country ? country.iso : null,
            countryZh: country ? country.zh : "",
            lat: country ? country.lat : null,
            lon: country ? country.lon : null,
            rating,
            date: normalizeDate(b.date || ""),
            comment: String(b.comment || "").trim(),
            cover: String(b.cover || "").trim(),
            url: String(b.url || "").trim(),
            featured: false
          };
        });
      if (normalized.length === 0) return;
      closeModals();
      closeDrawer();
      const { added, merged } = mergeBooksSmart(normalized, "append");
      const srcName = data.source || "插件";
      if (extStatusEl) {
        extStatusEl.classList.add("is-connected");
        extStatusEl.innerHTML = `<span class="sync-dot" aria-hidden="true"></span><span>已从${escapeHtml(srcName)}同步 · 新增 ${added} 本${merged > 0 ? `，合并 ${merged} 本` : ""}</span>`;
      }
      showToast(`已从${srcName}同步：新增 ${added} 本${merged > 0 ? `，智能去重合并 ${merged} 本` : ""}`, 4200);
    });

    // Keyboard Shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (inlineEditingField) return;
        closeModals();
        closeDrawer();
      }
    });
  }

  // Boot Sequence
  initPaperGrain();
  loadState();
  initBasemap();
  initMapInteractions();
  initTimelineInteractions();
  initUI();
  updateUnmatchedBadge();
  camera.applyNow();
  renderCards({ reason: "boot" });
})();
