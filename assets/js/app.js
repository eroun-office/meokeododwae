/* ============================================================
   먹어도돼? — app.js
   Everything runs in the browser. No network, no storage of
   search input. Species and language choices are kept in
   localStorage only.

   URL: ?lang=en / ?lang=ko를 지원합니다.
   ============================================================ */
(function () {
  "use strict";

  var DATA = window.MEOK_DATA;
  var ITEMS = DATA.items;

  var LEVELS = {
    danger: {
      dot: "🔴",
      label: { ko: "절대금지", en: "Toxic" },
      short: { ko: "절대금지", en: "Toxic" },
      chip: { ko: "🔴 절대금지", en: "🔴 Toxic" }
    },
    caution: {
      dot: "🟡",
      label: { ko: "주의·소량만", en: "Caution - small amounts only" },
      short: { ko: "주의", en: "Caution" },
      chip: { ko: "🟡 주의", en: "🟡 Caution" }
    },
    safe: {
      dot: "🟢",
      label: { ko: "안전", en: "Safe" },
      short: { ko: "안전", en: "Safe" },
      chip: { ko: "🟢 안전", en: "🟢 Safe" }
    }
  };
  var LEVEL_ORDER = { danger: 0, caution: 1, safe: 2 };
  var SPECIES_LABEL = { dog: { ko: "강아지", en: "Dogs" }, cat: { ko: "고양이", en: "Cats" } };
  var SPECIES_ONE = { dog: { ko: "강아지", en: "dog" }, cat: { ko: "고양이", en: "cat" } };
  var SPECIES_EMOJI = { dog: "🐶", cat: "🐱" };

  var STRINGS = {
    ko: {
      title: "먹어도돼? — 강아지·고양이 음식 판독기",
      metaDesc: "우리 강아지·고양이가 이거 먹어도 될까? 포도, 초콜릿, 양파, 백합까지 191종을 3초 만에 확인하세요. 로그인 없이, 서버 전송 없이, 광고 없이. EROUN 무료 공익 도구.",
      skip: "결과로 바로가기",
      brandSub: "반려동물 음식 판독기",
      emergencyBtn: "이미 먹었다면?",
      eyebrow: "EROUN · 무료 공익 도구",
      h1: "우리 애가 이거,<br><em>먹어도 돼?</em>",
      lead: "포도, 초콜릿, 양파, 백합… 191종을 검색 한 번으로 확인하세요. 로그인도, 광고도, 서버 전송도 없어요.",
      dog: "강아지",
      cat: "고양이",
      searchLabel: "음식 이름 검색",
      searchPlaceholder: "음식 이름을 검색하세요",
      searchPlaceholderEn: "Try \"grape\", \"chocolate\", \"lily\"",
      searchClear: "검색어 지우기",
      searchHelp: "초성으로도 찾을 수 있어요 · <b>ㅊㅋ</b> → 초콜릿, <b>ㅍㄷ</b> → 포도 · English OK (<b>grape</b>, <b>xylitol</b>)",
      bandTitle: "이미 먹었다면?",
      bandSub: "먹은 시간·양 기록부터, 억지로 토하게 하면 안 되는 이유까지",
      resultNote: "위험한 순서로 보여드려요",
      emptyTitle: "찾는 항목이 없어요",
      emptyBody: "다른 이름으로 검색해 보세요. 데이터에 없는 음식은 <b>일단 주지 말고</b> 수의사에게 확인하는 게 안전해요.",
      emptyReset: "검색 초기화",
      notListedTitle: "목록에 없는 음식이라면?",
      notListedBody: "양파·마늘·포도·초콜릿 같은 대표 독성 식품에 속하지 않더라도, 기름진 음식·가공식품·사람용 양념은 반려동물에게 부담이에요. 확신이 없으면 소량도 주지 말고 수의사에게 물어보세요.",
      notListedTip: "응급 상황은 시간이 생명이에요. 가까운 24시간 동물병원을 미리 저장해 두세요.",
      noscriptTitle: "먹어도돼?는 JavaScript가 필요합니다.",
      noscriptBody: "이 도구는 모든 검색과 판독을 브라우저 안에서만 처리해요. JavaScript를 켜면 191종을 바로 확인할 수 있습니다.",
      footerDesc: "강아지·고양이 보호자가 3초 만에 위험 여부를 확인하는 무료 도구예요. 검색 기록은 어디에도 저장되지 않고 브라우저 안에서만 처리됩니다.",
      footerOther: "이로운사무소의 다른 무료 도구",
      footerOtherLink: "증상 정리",
      footerEmergency: "응급 대처 가이드",
      refsTitle: "참고 자료",
      refsIntro: "191종 판정과 상세 안내는 아래 공식 기관 자료를 근거로 정리했습니다. 항목을 열면 그 항목에 해당하는 근거를 바로 확인할 수 있고, 링크는 모두 새 탭에서 열립니다.",
      ref1: "사람 음식 가이드",
      ref2: "독성·비독성 식물 DB",
      ref3: "자일리톨 경고",
      ref4: "Veterinary Manual 중독 개요",
      ref5: "중독 물질 목록",
      ref6: "과일·채소 급여 가이드",
      ref7: "영양 가이드라인",
      photoCredit: "음식·식물 사진 191종: Wikimedia Commons (CC0 · Public Domain · CC BY / CC BY-SA)",
      photoCreditLink: "사진 출처 전체 보기",
      disclaimerTitle: "수의학 면책 고지",
      disclaimerBody: "본 정보는 일반적인 참고용이며 수의학적 진단이나 처방을 대신하지 않습니다. 응급 상황이거나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요. 개와 고양이는 체중·나이·건강 상태에 따라 반응이 다를 수 있습니다.",
      footerBottom: "무료 · 로그인 없음 · 광고 없음 · 서버 전송 없음",
      all: "전체",
      countAll: "{species} 기준 전체 <b>{n}</b>종",
      countFiltered: "{species} 기준 <b>{n}</b>개 · {filters}",
      searchFilter: "\"{q}\" 검색",
      more: "더 보기 · 남은 {n}개",
      cardAria: "{name} {level} 자세히 보기",
      otherTag: "{emoji} {level}",
      close: "닫기",
      speciesSelect: "종 선택",
      whyTitle: "왜 위험한가요",
      tipTitle: "이렇게 주세요",
      symptomsTitle: "먹었을 때 주요 증상",
      sourcesTitle: "참고 근거",
      sourcesFoot: "공식 기관 안내와 수의학 자료를 종합한 근거예요. 개체의 체중·나이·건강 상태에 따라 판단이 달라질 수 있습니다.",
      newTab: "새 탭에서 열림",
      emergencyAction: "🚨 응급 대처 보기",
      otherSpecies: "{emoji} {species}에게는",
      modalDisclaimer: "<b>수의학 면책 고지</b> · 본 정보는 일반 참고용이며 수의학적 진단을 대신하지 않습니다. 응급 상황이나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요.",
      toastSpecies: "{emoji} {species} 기준으로 볼게요",
      emCat: "응급 대처 가이드",
      emTitle: "이미 먹었다면?",
      emHero: "당황해도 괜찮아요. <b>아래 순서대로</b> 확인하고, 위험한 음식이면 지체하지 말고 동물병원에 전화하세요. 시간이 가장 중요합니다.",
      emSteps: [
        ["먹은 시간·양·종류를 기록", "언제, 얼마나 먹었는지 적고 포장지나 남은 음식을 보관하세요. 사진을 찍어 두면 병원에서 빠르게 판단할 수 있어요."],
        ["상태를 관찰", "구토, 침 흘림, 떨림, 설사, 무기력, 잇몸 색, 호흡을 확인하세요. 증상이 없어도 독성 음식은 바로 연락하세요."],
        ["억지로 토하게 하지 않기", "날카로운 뼈, 세제, 기름, 알코올은 토하게 하면 오히려 식도와 폐를 다칠 수 있어요. <b>수의사 지시 없이 절대 금지</b>입니다."],
        ["동물병원에 전화", "가까운 24시간 동물병원에 체중, 먹은 음식과 양, 시간, 현재 증상을 알리세요. 필요하면 바로 방문하세요."],
        ["물이나 우유를 억지로 먹이지 않기", "우유나 물을 억지로 먹이면 구토를 유발하고, 사람 약을 먹이면 더 위험해요. 기다리지 말고 진료를 받으세요."],
        ["병원에 가져갈 것", "먹은 음식 포장지, 구토물 사진, 복용 중인 약, 평소 앓는 질환과 체중을 챙기세요."]
      ],
      emWarnTitle: "이런 증상은 즉시 응급",
      emWarnBody: "호흡 곤란, 발작, 의식 저하, 잇몸이 하얗게 변함, 심한 구토나 혈변, 배가 단단하게 부풀어 오름, 소변을 보지 못함",
      emPrepTitle: "미리 준비해 두면 좋아요",
      emPrep: ["집 근처 24시간 동물병원 번호를 휴대폰에 저장", "우리 아이 체중과 평소 복용 약을 메모", "독성 음식 목록을 냉장고에 붙여 두기"],
      footerData: "데이터 191종 · {species} 기준 🔴 {danger} / 🟡 {caution} / 🟢 {safe}<br>2026.12 기준 일반 수의학 자료 정리",
      photoShort: "사진: Wikimedia Commons",
      photoLink: "사진 출처"
    },
    en: {
      title: "Can My Pet Eat This? — Dog & Cat Food Checker",
      metaDesc: "Can your dog or cat eat this? Check 191 foods and plants - grapes, chocolate, onions, lilies and more - in three seconds. Free, no sign-up, nothing sent to a server.",
      skip: "Skip to results",
      brandSub: "Pet food checker",
      emergencyBtn: "Ate something?",
      eyebrow: "EROUN · FREE PUBLIC TOOL",
      h1: "Can my pet<br><em>eat this?</em>",
      lead: "Grapes, chocolate, onions, lilies… check all 191 items with one search. No sign-up, no ads, nothing sent to a server.",
      dog: "Dogs",
      cat: "Cats",
      searchLabel: "Search a food",
      searchPlaceholder: "Search a food name",
      searchPlaceholderEn: "Try \"grape\", \"chocolate\", \"lily\"",
      searchClear: "Clear search",
      searchHelp: "Search in English or Korean · <b>grape</b>, <b>xylitol</b>, <b>chicken bone</b> · 초성 검색도 됩니다",
      bandTitle: "Already ate it?",
      bandSub: "Log the time and amount first - and why you must not force vomiting",
      resultNote: "Sorted by risk",
      emptyTitle: "Nothing matched",
      emptyBody: "Try another name. If a food is not in the list, <b>do not feed it</b> - check with your vet first.",
      emptyReset: "Reset search",
      notListedTitle: "What if it is not on the list?",
      notListedBody: "Even foods that are not in the classic toxic group (onion, garlic, grapes, chocolate) can be a burden - fatty food, processed food, and human seasoning all count. When in doubt, feed nothing and ask your vet.",
      notListedTip: "In an emergency, time matters. Save the number of a nearby 24-hour animal hospital in advance.",
      noscriptTitle: "This tool needs JavaScript.",
      noscriptBody: "All searching and checking happens inside your browser. Turn on JavaScript to browse all 191 items.",
      footerDesc: "A free tool that helps dog and cat owners check danger in three seconds. Your search is never stored - everything runs in your browser.",
      footerOther: "More free tools from EROUN",
      footerOtherLink: "Symptom organizer",
      footerEmergency: "Emergency guide",
      refsTitle: "References",
      refsIntro: "All 191 verdicts and details are based on the official sources below. Open any item to see the exact references behind it; every link opens in a new tab.",
      ref1: "People foods to avoid",
      ref2: "Toxic and non-toxic plants",
      ref3: "Xylitol warning",
      ref4: "Veterinary Manual: food hazards",
      ref5: "Poison list",
      ref6: "Fruits and vegetables guide",
      ref7: "Global nutrition guidelines",
      photoCredit: "Photos for all 191 items: Wikimedia Commons (CC0 · Public Domain · CC BY / CC BY-SA)",
      photoCreditLink: "See all photo credits",
      disclaimerTitle: "Veterinary disclaimer",
      disclaimerBody: "This information is general guidance only and does not replace veterinary diagnosis or treatment. In an emergency or if you see unusual signs, see a veterinarian immediately. Responses differ by weight, age, and health status.",
      footerBottom: "Free · No sign-up · No ads · Nothing sent to a server",
      all: "All",
      countAll: "All <b>{n}</b> {item} for {species}",
      countFiltered: "<b>{n}</b> {item} for {species} · {filters}",
      searchFilter: "search \"{q}\"",
      more: "Show more · {n} left",
      cardAria: "{name} - {level}. Open details",
      otherTag: "{emoji} {level}",
      close: "Close",
      speciesSelect: "Choose species",
      whyTitle: "Why it is risky",
      tipTitle: "How to feed it",
      symptomsTitle: "Signs after eating",
      sourcesTitle: "Sources",
      sourcesFoot: "Based on official guidance and veterinary literature. Judgement can differ with weight, age, and health status.",
      newTab: "opens in a new tab",
      emergencyAction: "🚨 What to do now",
      otherSpecies: "For {species}:",
      modalDisclaimer: "<b>Veterinary disclaimer</b> · General guidance only; it does not replace veterinary diagnosis. In an emergency, see a veterinarian immediately.",
      toastSpecies: "Showing results for {species} {emoji}",
      emCat: "Emergency guide",
      emTitle: "Already ate it?",
      emHero: "It is okay to be worried. Work through the steps <b>in order</b>, and if it was a dangerous food, call your vet without delay. Time matters most.",
      emSteps: [
        ["Note the time, amount, and food", "Write down when and how much was eaten, and keep the packaging or leftovers. A photo helps the clinic decide quickly."],
        ["Watch for signs", "Check for vomiting, drooling, tremors, diarrhea, lethargy, gum color, and breathing. Even without signs, call right away for a toxic food."],
        ["Do not force vomiting", "With sharp bones, detergent, oil, or alcohol, forcing vomiting can damage the esophagus and lungs. <b>Never do it without a vet's instruction.</b>"],
        ["Call an animal hospital", "Tell the nearest 24-hour clinic the weight, food and amount, time, and current signs. Go in right away if needed."],
        ["Do not force water or milk", "Forcing milk or water can trigger vomiting, and human medicine makes things worse. Do not wait - get treatment."],
        ["What to bring", "The food packaging, a photo of the vomit, current medications, known conditions, and your pet's weight."]
      ],
      emWarnTitle: "These signs are an emergency",
      emWarnBody: "Difficulty breathing, seizures, reduced consciousness, white gums, severe vomiting or bloody stool, a hard distended abdomen, inability to urinate",
      emPrepTitle: "Worth preparing ahead",
      emPrep: ["Save a nearby 24-hour animal hospital in your phone", "Note your pet's weight and current medications", "Keep a list of toxic foods on the fridge"],
      footerData: "191 items · {species}: 🔴 {danger} / 🟡 {caution} / 🟢 {safe}<br>Compiled from general veterinary sources, Dec 2026",
      photoShort: "Photo: Wikimedia Commons",
      photoLink: "Photo credit"
    }
  };

  var state = {
    species: "dog",
    query: "",
    risk: "all",
    category: "all",
    visible: 30,
    lang: "ko"
  };
  var PAGE_SIZE = 30;

  function t(key) {
    var s = STRINGS[state.lang][key];
    return s === undefined ? key : s;
  }
  function fmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] === undefined ? m : vars[k];
    });
  }
  function lv(level, kind) { return LEVELS[level][kind][state.lang]; }
  function itemName(it) { return state.lang === "en" ? (it.name_en || it.name) : it.name; }
  function itemText(it, sp, key) {
    return state.lang === "en" ? (it[sp][key + "_en"] || it[sp][key]) : it[sp][key];
  }
  function categoryLabel(id) {
    var list = state.lang === "en" ? (DATA.categories_en || DATA.categories) : DATA.categories;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { label: id, emoji: "" };
  }
  function categories() { return state.lang === "en" ? (DATA.categories_en || DATA.categories) : DATA.categories; }
  function popularList() { return state.lang === "en" ? (DATA.popular_en || DATA.popular) : DATA.popular; }

  var CAT_MAP = {};
  DATA.categories.forEach(function (c) { CAT_MAP[c.id] = c; });

  /* ---------------- DOM ---------------- */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var searchInput = $("#search");
  var searchClear = $("#search-clear");
  var grid = $("#grid");
  var emptyBox = $("#empty");
  var loadMoreBtn = $("#load-more");
  var resultCount = $("#result-count");
  var speciesSwitch = $(".species-switch");
  var speciesBtns = Array.prototype.slice.call(document.querySelectorAll(".species-btn"));
  var modalRoot = $("#modal-root");
  var toastHost = $("#toast-host");
  var lastFocused = null;
  var lastFocusedId = null;

  /* ---------------- Helpers ---------------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }
  function normalize(str) {
    return String(str).toLowerCase().replace(/[\s\u00a0·・\-_/()[\]]+/g, "");
  }
  var CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  function toChosung(str) {
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xac00 && code <= 0xd7a3) {
        out += CHO[Math.floor((code - 0xac00) / 588)];
      } else {
        out += str.charAt(i);
      }
    }
    return out;
  }
  function isChosungQuery(str) {
    return /^[ㄱ-ㅎ]+$/.test(str);
  }

  var ITEM_INDEX = ITEMS.map(function (it) {
    var koNames = [it.name].concat(it.aliases || []);
    var enNames = [it.name_en || ""].concat(it.aliases_en || []);
    return {
      item: it,
      names: koNames.map(normalize),
      namesEn: enNames.filter(Boolean).map(normalize),
      keywords: (it.keywords || []).concat(it.keywords_en || []).map(normalize),
      choName: toChosung(normalize(it.name)),
      choAliases: (it.aliases || []).map(function (a) { return toChosung(normalize(a)); })
    };
  });

  function scoreToken(rec, q) {
    var n = normalize(q);
    if (!n) return 0;
    var best = 0;
    for (var i = 0; i < rec.names.length; i++) {
      var name = rec.names[i];
      if (name === n) best = Math.max(best, 100);
      else if (name.indexOf(n) === 0) best = Math.max(best, 85);
      else if (name.indexOf(n) > -1) best = Math.max(best, 70);
    }
    for (var e = 0; e < rec.namesEn.length; e++) {
      var en = rec.namesEn[e];
      if (en === n) best = Math.max(best, 98);
      else if (en.indexOf(n) === 0) best = Math.max(best, 83);
      else if (en.indexOf(n) > -1) best = Math.max(best, 68);
    }
    for (var k = 0; k < rec.keywords.length; k++) {
      if (rec.keywords[k].indexOf(n) > -1) { best = Math.max(best, 48); break; }
    }
    if (isChosungQuery(n)) {
      if (rec.choName === n) best = Math.max(best, 95);
      else if (rec.choName.indexOf(n) === 0) best = Math.max(best, 82);
      else if (rec.choName.indexOf(n) > -1) best = Math.max(best, 66);
      for (var j = 0; j < rec.choAliases.length; j++) {
        if (rec.choAliases[j].indexOf(n) > -1) { best = Math.max(best, 58); break; }
      }
    }
    return best;
  }

  function searchScore(rec, tokens) {
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var s = scoreToken(rec, tokens[i]);
      if (!s) return 0;
      total += s;
    }
    return total;
  }

  function currentLevel(item) { return item[state.species].level; }
  function inCategory(item) { return state.category === "all" || item.category === state.category; }
  function inRisk(item) { return state.risk === "all" || currentLevel(item) === state.risk; }

  /* ---------------- Photos ---------------- */
  function photoMarkup(item, cls) {
    var src = "assets/img/foods/" + item.id + ".webp";
    return '<span class="' + (cls || "photo-box") + '">' +
      '<img src="' + src + '" alt="" width="400" height="300" loading="lazy" decoding="async"' +
      ' onerror="this.parentNode.classList.add(\'is-fallback\');this.remove();">' +
      '<span class="photo-fallback" aria-hidden="true">' + item.emoji + "</span>" +
      "</span>";
  }

  /* ---------------- Filter chips ---------------- */
  function buildRiskChips() {
    var host = $("#risk-chips");
    var rows = [{ key: "all", label: t("all") }].concat(["danger", "caution", "safe"].map(function (k) {
      return { key: k, label: lv(k, "chip"), level: k };
    }));
    host.innerHTML = rows.map(function (row) {
      var count = ITEMS.filter(function (it) {
        if (!inCategory(it)) return false;
        if (row.key !== "all" && currentLevel(it) !== row.key) return false;
        return true;
      }).length;
      return '<button type="button" class="chip' + (state.risk === row.key ? " is-active" : "") + '"' +
        (row.level ? ' data-level="' + row.level + '"' : "") +
        ' data-risk="' + row.key + '" aria-pressed="' + (state.risk === row.key) + '">' +
        escapeHtml(row.label) + ' <span class="chip-count">' + count + "</span></button>";
    }).join("");
  }

  function buildCategoryChips() {
    var host = $("#cat-chips");
    var rows = [{ id: "all", label: t("all"), emoji: "🐾" }].concat(categories());
    host.innerHTML = rows.map(function (row) {
      var count = ITEMS.filter(function (it) {
        if (!inRisk(it)) return false;
        return row.id === "all" || it.category === row.id;
      }).length;
      return '<button type="button" class="chip' + (state.category === row.id ? " is-active" : "") +
        '" data-cat="' + row.id + '" aria-pressed="' + (state.category === row.id) + '">' +
        (row.emoji ? '<span aria-hidden="true">' + row.emoji + "</span> " : "") +
        escapeHtml(row.label) + ' <span class="chip-count">' + count + "</span></button>";
    }).join("");
  }

  function buildPopularChips() {
    var host = $("#popular-chips");
    host.innerHTML = popularList().map(function (p) {
      return '<button type="button" class="popular-chip" data-query="' + escapeHtml(p.query) + '">' +
        '<span aria-hidden="true">' + p.emoji + "</span> " + escapeHtml(p.label) + "</button>";
    }).join("");
  }

  /* ---------------- Card ---------------- */
  function highlightName(name, query) {
    var q = query.trim();
    if (!q || /\s/.test(q)) return escapeHtml(name);
    var idx = name.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return escapeHtml(name);
    return escapeHtml(name.slice(0, idx)) +
      "<mark>" + escapeHtml(name.slice(idx, idx + q.length)) + "</mark>" +
      escapeHtml(name.slice(idx + q.length));
  }

  function levelBadge(level) {
    return '<span class="badge"><span class="dot" aria-hidden="true"></span>' + lv(level, "short") + "</span>";
  }

  function cardHtml(item) {
    var level = currentLevel(item);
    var other = state.species === "dog" ? "cat" : "dog";
    var otherLv = item[other].level;
    var q = state.query.trim();
    var name = itemName(item);
    var isEn = state.lang === "en";
    var otherTag = otherLv !== level
      ? '<span class="card-other" data-level="' + otherLv + '">' + SPECIES_EMOJI[other] + " " + lv(otherLv, "short") + "</span>"
      : "";
    return '<button type="button" class="food-card" data-id="' + item.id + '" data-level="' + level + '"' +
      ' aria-label="' + escapeHtml(fmt(t("cardAria"), { name: name, level: lv(level, "label") })) + '">' +
      '<span class="card-photo-wrap">' + photoMarkup(item, "card-photo") + "</span>" +
      '<span class="card-body">' +
        '<span class="card-top">' +
          '<span class="card-name">' + highlightName(name, q) + "</span>" +
          levelBadge(level) +
        "</span>" +
        '<span class="card-verdict">' + escapeHtml(itemText(item, state.species, "verdict")) + "</span>" +
        '<span class="card-foot">' +
          '<span class="card-cat">' + categoryLabel(item.category).emoji + " " + escapeHtml(categoryLabel(item.category).label) + "</span>" +
          otherTag +
        "</span>" +
        (isEn ? "" : "") +
      "</span>" +
    "</button>";
  }

  /* ---------------- Render ---------------- */
  function getTokens() {
    return state.query.trim().split(/\s+/).filter(Boolean);
  }

  function render() {
    var tokens = getTokens();
    var list = ITEM_INDEX.filter(function (rec) {
      var it = rec.item;
      if (!inCategory(it) || !inRisk(it)) return false;
      if (!tokens.length) return true;
      return searchScore(rec, tokens) > 0;
    }).map(function (rec) {
      return rec.item;
    });

    if (tokens.length) {
      var scored = ITEM_INDEX.filter(function (rec) {
        return list.indexOf(rec.item) > -1;
      }).map(function (rec) {
        return { item: rec.item, score: searchScore(rec, tokens) };
      });
      scored.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        if (a.item.name.length !== b.item.name.length) return a.item.name.length - b.item.name.length;
        var d = LEVEL_ORDER[currentLevel(a.item)] - LEVEL_ORDER[currentLevel(b.item)];
        if (d) return d;
        return itemName(a.item).localeCompare(itemName(b.item), state.lang);
      });
      list = scored.map(function (s) { return s.item; });
    } else {
      list.sort(function (a, b) {
        var d = LEVEL_ORDER[currentLevel(a)] - LEVEL_ORDER[currentLevel(b)];
        if (d) return d;
        return ITEMS.indexOf(a) - ITEMS.indexOf(b);
      });
    }

    grid.innerHTML = list.slice(0, state.visible).map(cardHtml).join("");
    emptyBox.hidden = list.length > 0;

    var remaining = list.length - Math.min(state.visible, list.length);
    loadMoreBtn.hidden = remaining <= 0;
    if (remaining > 0) loadMoreBtn.textContent = fmt(t("more"), { n: remaining });

    var filterBits = [];
    if (state.category !== "all") filterBits.push(categoryLabel(state.category).label);
    if (state.risk !== "all") filterBits.push(lv(state.risk, "chip"));
    if (tokens.length) filterBits.push(fmt(t("searchFilter"), { q: state.query.trim() }));
    var spName = SPECIES_LABEL[state.species][state.lang];
    var countVars = {
      species: state.lang === "en" ? spName.toLowerCase() : spName,
      n: list.length,
      item: list.length === 1 ? "item" : "items",
      filters: escapeHtml(filterBits.join(" · "))
    };
    resultCount.innerHTML = filterBits.length ? fmt(t("countFiltered"), countVars) : fmt(t("countAll"), countVars);

    buildRiskChips();
    buildCategoryChips();
    searchClear.hidden = !state.query;
    updateFooterData();
  }

  function updateFooterData() {
    var footData = document.querySelector(".footer-data");
    if (!footData) return;
    var stats = { danger: 0, caution: 0, safe: 0 };
    ITEMS.forEach(function (it) { stats[it[state.species].level]++; });
    footData.innerHTML = fmt(t("footerData"), {
      species: SPECIES_LABEL[state.species][state.lang],
      danger: stats.danger, caution: stats.caution, safe: stats.safe
    });
  }

  /* ---------------- Events: search & filters ---------------- */
  var searchTimer = null;
  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    state.visible = PAGE_SIZE;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(render, 40);
  });

  searchClear.addEventListener("click", function () {
    searchInput.value = "";
    state.query = "";
    state.visible = PAGE_SIZE;
    searchInput.focus();
    render();
  });

  loadMoreBtn.addEventListener("click", function () {
    state.visible += PAGE_SIZE;
    render();
  });

  $("#empty-reset").addEventListener("click", function () {
    searchInput.value = "";
    state.query = "";
    state.risk = "all";
    state.category = "all";
    state.visible = PAGE_SIZE;
    render();
    searchInput.focus();
  });

  $("#risk-chips").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-risk]");
    if (!btn) return;
    state.risk = btn.getAttribute("data-risk");
    state.visible = PAGE_SIZE;
    render();
  });

  $("#cat-chips").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.category = btn.getAttribute("data-cat");
    state.visible = PAGE_SIZE;
    render();
  });

  $("#popular-chips").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-query]");
    if (!btn) return;
    state.query = btn.getAttribute("data-query");
    state.risk = "all";
    state.category = "all";
    state.visible = PAGE_SIZE;
    searchInput.value = state.query;
    render();
    var first = grid.querySelector(".food-card");
    if (first) first.focus({ preventScroll: true });
    else searchInput.focus();
  });

  /* ---------------- Species ---------------- */
  function syncSwitchUI() {
    speciesSwitch.classList.toggle("is-cat", state.species === "cat");
    speciesBtns.forEach(function (b) {
      var active = b.getAttribute("data-species") === state.species;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function setSpecies(next, opts) {
    opts = opts || {};
    if (next !== "dog" && next !== "cat") return;
    if (next === state.species && !opts.force) { syncSwitchUI(); return; }
    state.species = next;
    syncSwitchUI();
    state.visible = PAGE_SIZE;
    try { localStorage.setItem("meok-species", next); } catch (err) {}
    if (!opts.keepModal && modalRoot.firstChild) closeModal(true);
    render();
    if (opts.keepModal && modalRoot.firstChild) {
      var ov = modalRoot.firstChild;
      var id = ov.getAttribute("data-item");
      if (id) fillModal(id);
      var activeBtn = modalRoot.querySelector(".ms-btn.is-active");
      if (activeBtn) activeBtn.focus();
    }
    if (opts.toast) toast(fmt(t("toastSpecies"), { emoji: SPECIES_EMOJI[next], species: SPECIES_LABEL[next][state.lang] }));
  }

  speciesBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSpecies(btn.getAttribute("data-species"), { toast: true });
    });
  });

  /* ---------------- Language ---------------- */
  function applyStatic() {
    document.documentElement.lang = state.lang;
    document.title = t("title");
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("metaDesc"));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", t("title"));
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", t("metaDesc"));
    var ogLoc = document.querySelector('meta[property="og:locale"]');
    if (ogLoc) ogLoc.setAttribute("content", state.lang === "en" ? "en_US" : "ko_KR");

    var nodes = document.querySelectorAll("[data-i18n]");
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute("data-i18n");
      var val = STRINGS[state.lang][key];
      if (typeof val === "string") el.innerHTML = val;
    });
    searchInput.setAttribute("placeholder", t("searchPlaceholder"));
    searchClear.setAttribute("aria-label", t("searchClear"));
    var spLabel = document.querySelectorAll(".species-btn .species-label");
    if (spLabel[0]) spLabel[0].textContent = t("dog");
    if (spLabel[1]) spLabel[1].textContent = t("cat");
    var langBtns = document.querySelectorAll(".lang-btn");
    Array.prototype.forEach.call(langBtns, function (b) {
      var active = b.getAttribute("data-lang") === state.lang;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    buildPopularChips();
    buildRiskChips();
    buildCategoryChips();
  }

  function updateUrl() {
    try {
      var url = new URL(window.location.href);
      if (state.lang === "en") url.searchParams.set("lang", "en");
      else url.searchParams.delete("lang");
      window.history.replaceState(null, "", url.pathname + (url.search || "") + url.hash);
    } catch (e) {}
  }

  function setLang(next, opts) {
    opts = opts || {};
    if (next !== "ko" && next !== "en") return;
    state.lang = next;
    try { localStorage.setItem("meok-lang", next); } catch (err) {}
    applyStatic();
    updateUrl();
    render();
    if (modalRoot.firstChild) {
      var ov = modalRoot.firstChild;
      var id = ov.getAttribute("data-item");
      var isEmergency = ov.getAttribute("data-emergency");
      if (isEmergency) openEmergency(true);
      else if (id) fillModal(id);
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".lang-btn");
    if (!btn) return;
    setLang(btn.getAttribute("data-lang"));
  });

  /* ---------------- Modal ---------------- */
  function lockScroll(on) {
    document.body.classList.toggle("modal-open", !!on);
  }

  function openOverlay(html, cls, level) {
    lastFocused = document.activeElement;
    modalRoot.innerHTML = '<div class="modal-overlay" data-overlay>' +
      '<div class="modal ' + (cls || "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' + html + "</div></div>";
    lockScroll(true);
    var overlay = modalRoot.firstChild;
    if (level) overlay.firstChild.setAttribute("data-level", level);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeModal();
    });
    var closeBtn = $(".modal-close", overlay);
    if (closeBtn) closeBtn.focus();
    document.addEventListener("keydown", onModalKeydown);
    return overlay;
  }

  function onModalKeydown(e) {
    if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
    if (e.key !== "Tab") return;
    var modal = modalRoot.querySelector(".modal");
    if (!modal) return;
    var focusables = modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function closeModal(silent) {
    if (!modalRoot.firstChild) return;
    modalRoot.innerHTML = "";
    lockScroll(false);
    document.removeEventListener("keydown", onModalKeydown);
    if (!silent) {
      var target = (lastFocused && document.contains(lastFocused))
        ? lastFocused
        : (lastFocusedId ? document.querySelector('.food-card[data-id="' + lastFocusedId + '"]') : null);
      if (target) target.focus();
    }
    lastFocused = null;
  }

  function sourcesHtml(item) {
    var list = item.sources || [];
    if (!list.length) return "";
    return '<div class="m-section is-sources">' +
      '<h3><span class="ico" aria-hidden="true">📚</span>' + escapeHtml(t("sourcesTitle")) + "</h3>" +
      '<ul class="src-list">' +
      list.map(function (s) {
        var note = state.lang === "en" ? (s.note_en || s.note) : s.note;
        return '<li class="src-item">' +
          '<div class="src-head">' +
            '<span class="src-org">' + escapeHtml(s.org) + "</span>" +
            '<a class="src-link" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer"' +
              ' title="' + escapeHtml(s.orgFull + " — " + s.title + " (" + t("newTab") + ")") + '">' +
              '<span class="src-title">' + escapeHtml(s.title) + "</span>" +
              '<span class="src-ext" aria-hidden="true">↗</span>' +
            "</a>" +
          "</div>" +
          '<p class="src-note">' + escapeHtml(note) + "</p>" +
        "</li>";
      }).join("") +
      "</ul>" +
      '<p class="src-foot">' + escapeHtml(t("sourcesFoot")) + "</p>" +
    "</div>";
  }

  function detailHtml(item, species) {
    var level = item[species].level;
    var other = species === "dog" ? "cat" : "dog";
    var otherLv = item[other].level;
    var cat = categoryLabel(item.category);
    return '<div class="modal-grab" aria-hidden="true"></div>' +
      '<div class="modal-photo-wrap">' +
        photoMarkup(item, "modal-photo") +
        '<button type="button" class="modal-close" aria-label="' + escapeHtml(t("close")) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        "</button>" +
        '<span class="photo-credit-badge"><span aria-hidden="true">📷</span> ' +
          '<a href="' + escapeHtml((item.photo || {}).page || "#") + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(t("photoShort")) + " · " + escapeHtml((item.photo || {}).license || "") + ' <span aria-hidden="true">↗</span></a>' +
        "</span>" +
      "</div>" +
      '<div class="modal-top">' +
        '<div class="modal-titles">' +
          '<div class="modal-cat">' + cat.emoji + " " + escapeHtml(cat.label) + "</div>" +
          '<h2 class="modal-title" id="modal-title">' + escapeHtml(itemName(item)) + "</h2>" +
        "</div>" +
      "</div>" +
      '<div class="modal-species" role="tablist" aria-label="' + escapeHtml(t("speciesSelect")) + '">' +
        '<button type="button" class="ms-btn' + (species === "dog" ? " is-active" : "") + '" data-mspecies="dog" role="tab" aria-selected="' + (species === "dog") + '">🐶 ' + escapeHtml(t("dog")) + "</button>" +
        '<button type="button" class="ms-btn' + (species === "cat" ? " is-active" : "") + '" data-mspecies="cat" role="tab" aria-selected="' + (species === "cat") + '">🐱 ' + escapeHtml(t("cat")) + "</button>" +
      "</div>" +
      '<div class="modal-verdict">' +
        '<span class="mv-level"><span class="dot" aria-hidden="true"></span>' + escapeHtml(lv(level, "label")) + " · " + escapeHtml(SPECIES_LABEL[species][state.lang]) + "</span>" +
        "<p>" + escapeHtml(itemText(item, species, "verdict")) + "</p>" +
      "</div>" +
      '<div class="modal-body">' +
        '<div class="m-section"><h3><span class="ico" aria-hidden="true">⚠️</span>' + escapeHtml(t("whyTitle")) + "</h3><p>" + escapeHtml(itemText(item, species, "why")) + "</p></div>" +
        '<div class="m-section is-tip"><h3><span class="ico" aria-hidden="true">🥣</span>' + escapeHtml(t("tipTitle")) + "</h3><p>" + escapeHtml(itemText(item, species, "tip")) + "</p></div>" +
        '<div class="m-section is-symptom"><h3><span class="ico" aria-hidden="true">🩺</span>' + escapeHtml(t("symptomsTitle")) + "</h3><p>" + escapeHtml(itemText(item, species, "symptoms")) + "</p></div>" +
        (otherLv !== level
          ? '<div class="m-other">' + SPECIES_EMOJI[other] + " " + escapeHtml(fmt(t("otherSpecies"), { species: SPECIES_LABEL[other][state.lang] })) + " " +
            '<span class="chip-mini" data-level="' + otherLv + '">' + LEVELS[otherLv].dot + " " + escapeHtml(lv(otherLv, "short")) + "</span></div>"
          : "") +
        sourcesHtml(item) +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-primary" data-open-emergency>' + escapeHtml(t("emergencyAction")) + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="modal-disclaimer">' + t("modalDisclaimer") + "</div>";
  }

  function openDetail(id) {
    var item = byId(id);
    if (!item) return;
    lastFocusedId = id;
    var overlay = openOverlay(detailHtml(item, state.species), "detail-modal", item[state.species].level);
    overlay.setAttribute("data-item", id);
  }

  function fillModal(id) {
    var item = byId(id);
    var overlay = modalRoot.firstChild;
    if (!item || !overlay) return;
    overlay.innerHTML = '<div class="modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" data-level="' +
      item[state.species].level + '">' + detailHtml(item, state.species) + "</div>";
  }

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  /* ---------------- Emergency guide ---------------- */
  function emergencyHtml() {
    var steps = t("emSteps");
    return '<div class="modal-grab" aria-hidden="true"></div>' +
      '<div class="modal-top">' +
        '<div class="modal-emoji" aria-hidden="true">🚨</div>' +
        '<div class="modal-titles">' +
          '<div class="modal-cat">' + escapeHtml(t("emCat")) + "</div>" +
          '<h2 class="modal-title" id="modal-title">' + escapeHtml(t("emTitle")) + "</h2>" +
        "</div>" +
        '<button type="button" class="modal-close" aria-label="' + escapeHtml(t("close")) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="em-hero">' + t("emHero") + "</div>" +
      '<div class="em-steps">' +
        steps.map(function (s, i) {
          return '<div class="em-step"><span class="em-num">' + (i + 1) + "</span><div><h3>" + escapeHtml(s[0]) + "</h3><p>" + escapeHtml(s[1]) + "</p></div></div>";
        }).join("") +
      "</div>" +
      '<div class="em-warn"><h3>' + escapeHtml(t("emWarnTitle")) + "</h3><p>" + escapeHtml(t("emWarnBody")) + "</p></div>" +
      '<div class="em-now"><h3>' + escapeHtml(t("emPrepTitle")) + "</h3><ul>" +
        t("emPrep").map(function (x) { return "<li>" + escapeHtml(x) + "</li>"; }).join("") +
      "</ul></div>" +
      '<div class="modal-disclaimer">' + t("modalDisclaimer") + "</div>";
  }

  function openEmergency(keepScroll) {
    var overlay = openOverlay(emergencyHtml(), "em-modal", "danger");
    overlay.querySelector(".modal").setAttribute("data-level", "danger");
    overlay.setAttribute("data-emergency", "1");
    if (keepScroll === true) {
      var closeBtn = overlay.querySelector(".modal-close");
      if (closeBtn) closeBtn.focus();
    }
  }

  /* ---------------- Toast ---------------- */
  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastHost.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      el.style.transition = "opacity .25s, transform .25s";
      setTimeout(function () { el.remove(); }, 260);
    }, 1900);
  }

  /* ---------------- Delegated openers ---------------- */
  document.addEventListener("click", function (e) {
    if (e.target.closest(".modal-close")) { closeModal(); return; }
    var msp = e.target.closest("[data-mspecies]");
    if (msp) {
      setSpecies(msp.getAttribute("data-mspecies"), { keepModal: true, force: true });
      return;
    }
    var emergency = e.target.closest("[data-open-emergency]");
    if (emergency) {
      if (modalRoot.firstChild) closeModal(true);
      openEmergency();
      return;
    }
    var card = e.target.closest(".food-card");
    if (card) openDetail(card.getAttribute("data-id"));
  });

  grid.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".food-card"));
    var idx = cards.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    var next = cards[e.key === "ArrowDown" ? idx + 1 : idx - 1];
    if (next) next.focus();
  });

  /* ---------------- Init ---------------- */
  function initialLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      if (q === "en" || q === "ko") return q;
      var saved = localStorage.getItem("meok-lang");
      if (saved === "en" || saved === "ko") return saved;
    } catch (err) {}
    return "ko";
  }

  function init() {
    state.lang = initialLang();
    try {
      var saved = localStorage.getItem("meok-species");
      if (saved === "cat" || saved === "dog") state.species = saved;
    } catch (err) {}
    applyStatic();
    syncSwitchUI();
    updateFooterData();
    render();
    updateUrl();
  }

  init();
})();
