/* ============================================================
   먹어도돼? — app.js
   Everything runs in the browser. No network, no storage of
   search input. Species choice is kept in localStorage only.
   ============================================================ */
(function () {
  "use strict";

  var DATA = window.MEOK_DATA;
  var ITEMS = DATA.items;
  var CATEGORIES = DATA.categories;

  var LEVELS = {
    danger: { key: "danger", dot: "🔴", label: "절대금지", short: "절대금지", chip: "🔴 절대금지" },
    caution: { key: "caution", dot: "🟡", label: "주의·소량만", short: "주의", chip: "🟡 주의" },
    safe: { key: "safe", dot: "🟢", label: "안전", short: "안전", chip: "🟢 안전" }
  };
  var LEVEL_ORDER = { danger: 0, caution: 1, safe: 2 };
  var SPECIES_LABEL = { dog: "강아지", cat: "고양이" };
  var SPECIES_EMOJI = { dog: "🐶", cat: "🐱" };

  var CAT_MAP = {};
  CATEGORIES.forEach(function (c) { CAT_MAP[c.id] = c; });

  var state = {
    species: "dog",
    query: "",
    risk: "all",
    category: "all",
    visible: 30
  };
  var PAGE_SIZE = 30;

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
    return {
      item: it,
      name: normalize(it.name),
      aliases: it.aliases.map(normalize),
      keywords: it.keywords.map(normalize),
      choName: toChosung(normalize(it.name)),
      choAliases: it.aliases.map(function (a) { return toChosung(normalize(a)); })
    };
  });

  function scoreToken(rec, q) {
    var n = normalize(q);
    if (!n) return 0;
    var best = 0;
    if (rec.name === n) best = 100;
    else if (rec.name.indexOf(n) === 0) best = 85;
    else if (rec.name.indexOf(n) > -1) best = 70;
    for (var i = 0; i < rec.aliases.length; i++) {
      var a = rec.aliases[i];
      if (a === n) best = Math.max(best, 90);
      else if (a.indexOf(n) === 0) best = Math.max(best, 76);
      else if (a.indexOf(n) > -1) best = Math.max(best, 60);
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

  /* ---------------- Filter chips ---------------- */
  function buildRiskChips() {
    var host = $("#risk-chips");
    var rows = [{ key: "all", label: "전체" }].concat(["danger", "caution", "safe"].map(function (k) {
      return { key: k, label: LEVELS[k].chip, level: k };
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
    var rows = [{ id: "all", label: "전체", emoji: "🐾" }].concat(CATEGORIES);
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
    host.innerHTML = DATA.popular.map(function (p) {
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
    return '<span class="badge"><span class="dot" aria-hidden="true"></span>' + LEVELS[level].short + "</span>";
  }

  function cardHtml(item, tokens) {
    var lv = currentLevel(item);
    var other = state.species === "dog" ? "cat" : "dog";
    var otherLv = item[other].level;
    var q = state.query.trim();
    var otherTag = otherLv !== lv
      ? '<span class="card-other" data-level="' + otherLv + '">' + SPECIES_EMOJI[other] + " " + LEVELS[otherLv].short + "</span>"
      : "";
    return '<button type="button" class="food-card" data-id="' + item.id + '" data-level="' + lv + '"' +
      ' aria-label="' + escapeHtml(item.name + " " + LEVELS[lv].label + " 자세히 보기") + '">' +
      '<span class="card-top">' +
        '<span class="card-emoji" aria-hidden="true">' + item.emoji + "</span>" +
        '<span class="card-name">' + highlightName(item.name, q) + "</span>" +
        levelBadge(lv) +
      "</span>" +
      '<span class="card-verdict">' + escapeHtml(item[state.species].verdict) + "</span>" +
      '<span class="card-foot">' +
        '<span class="card-cat">' + CAT_MAP[item.category].emoji + " " + CAT_MAP[item.category].label + "</span>" +
        otherTag +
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
        return a.item.name.localeCompare(b.item.name, "ko");
      });
      list = scored.map(function (s) { return s.item; });
    } else {
      list.sort(function (a, b) {
        var d = LEVEL_ORDER[currentLevel(a)] - LEVEL_ORDER[currentLevel(b)];
        if (d) return d;
        return ITEMS.indexOf(a) - ITEMS.indexOf(b);
      });
    }

    grid.innerHTML = list.slice(0, state.visible).map(function (it) { return cardHtml(it, tokens); }).join("");
    emptyBox.hidden = list.length > 0;

    var remaining = list.length - Math.min(state.visible, list.length);
    loadMoreBtn.hidden = remaining <= 0;
    if (remaining > 0) loadMoreBtn.textContent = "더 보기 · 남은 " + remaining + "개";

    var speciesName = SPECIES_LABEL[state.species];
    var filterBits = [];
    if (state.category !== "all") filterBits.push(CAT_MAP[state.category].label);
    if (state.risk !== "all") filterBits.push(LEVELS[state.risk].chip);
    if (tokens.length) filterBits.push('"' + state.query.trim() + '" 검색');
    resultCount.innerHTML = filterBits.length
      ? speciesName + " 기준 <b>" + list.length + "</b>개 · " + escapeHtml(filterBits.join(" · "))
      : speciesName + " 기준 전체 <b>" + list.length + "</b>종";

    buildRiskChips();
    buildCategoryChips();
    searchClear.hidden = !state.query;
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
    if (opts.toast) toast(SPECIES_EMOJI[next] + " " + SPECIES_LABEL[next] + " 기준으로 볼게요");
  }

  speciesBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSpecies(btn.getAttribute("data-species"), { toast: true });
    });
  });

  /* ---------------- Modal ---------------- */
  function lockScroll(on) {
    document.body.classList.toggle("modal-open", !!on);
  }

  function openOverlay(html, cls, level) {
    lastFocused = document.activeElement;
    modalRoot.innerHTML = '<div class="modal-overlay" data-overlay>' +
      '<div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' + html + "</div></div>";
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
      '<h3><span class="ico" aria-hidden="true">📚</span>참고 근거</h3>' +
      '<ul class="src-list">' +
      list.map(function (s) {
        return '<li class="src-item">' +
          '<div class="src-head">' +
            '<span class="src-org">' + escapeHtml(s.org) + "</span>" +
            '<a class="src-link" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer"' +
              ' title="' + escapeHtml(s.orgFull + " — " + s.title + " (새 탭에서 열림)") + '">' +
              '<span class="src-title">' + escapeHtml(s.title) + "</span>" +
              '<span class="src-ext" aria-hidden="true">↗</span>' +
            "</a>" +
          "</div>" +
          '<p class="src-note">' + escapeHtml(s.note) + "</p>" +
        "</li>";
      }).join("") +
      "</ul>" +
      '<p class="src-foot">공식 기관 안내와 수의학 자료를 종합한 근거예요. 개체의 체중·나이·건강 상태에 따라 판단이 달라질 수 있습니다.</p>' +
    "</div>";
  }

  function detailHtml(item, species) {
    var lv = item[species].level;
    var other = species === "dog" ? "cat" : "dog";
    var otherLv = item[other].level;
    var d = item[species];
    var cat = CAT_MAP[item.category];
    return '<div class="modal-grab" aria-hidden="true"></div>' +
      '<div class="modal-top">' +
        '<div class="modal-emoji" aria-hidden="true">' + item.emoji + "</div>" +
        '<div class="modal-titles">' +
          '<div class="modal-cat">' + cat.emoji + " " + cat.label + "</div>" +
          '<h2 class="modal-title" id="modal-title">' + escapeHtml(item.name) + "</h2>" +
        "</div>" +
        '<button type="button" class="modal-close" aria-label="닫기">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="modal-species" role="tablist" aria-label="종 선택">' +
        '<button type="button" class="ms-btn' + (species === "dog" ? " is-active" : "") + '" data-mspecies="dog" role="tab" aria-selected="' + (species === "dog") + '">🐶 강아지</button>' +
        '<button type="button" class="ms-btn' + (species === "cat" ? " is-active" : "") + '" data-mspecies="cat" role="tab" aria-selected="' + (species === "cat") + '">🐱 고양이</button>' +
      "</div>" +
      '<div class="modal-verdict">' +
        '<span class="mv-level"><span class="dot" aria-hidden="true"></span>' + LEVELS[lv].label + " · " + SPECIES_LABEL[species] + "</span>" +
        "<p>" + escapeHtml(d.verdict) + "</p>" +
      "</div>" +
      '<div class="modal-body">' +
        '<div class="m-section"><h3><span class="ico" aria-hidden="true">⚠️</span>왜 위험한가요</h3><p>' + escapeHtml(d.why) + "</p></div>" +
        '<div class="m-section is-tip"><h3><span class="ico" aria-hidden="true">🥣</span>이렇게 주세요</h3><p>' + escapeHtml(d.tip) + "</p></div>" +
        '<div class="m-section is-symptom"><h3><span class="ico" aria-hidden="true">🩺</span>먹었을 때 주요 증상</h3><p>' + escapeHtml(d.symptoms) + "</p></div>" +
        (otherLv !== lv
          ? '<div class="m-other">' + SPECIES_EMOJI[other] + " " + SPECIES_LABEL[other] + "에게는 " +
            '<span class="chip-mini" data-level="' + otherLv + '">' + LEVELS[otherLv].dot + " " + LEVELS[otherLv].short + "</span></div>"
          : "") +
        sourcesHtml(item) +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-primary" data-open-emergency>🚨 응급 대처 보기</button>' +
        "</div>" +
      "</div>" +
      '<div class="modal-disclaimer"><b>수의학 면책 고지</b> · 본 정보는 일반 참고용이며 수의학적 진단을 대신하지 않습니다. 응급 상황이나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요.</div>';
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
    return '<div class="modal-grab" aria-hidden="true"></div>' +
      '<div class="modal-top">' +
        '<div class="modal-emoji" aria-hidden="true">🚨</div>' +
        '<div class="modal-titles">' +
          '<div class="modal-cat">응급 대처 가이드</div>' +
          '<h2 class="modal-title" id="modal-title">이미 먹었다면?</h2>' +
        "</div>" +
        '<button type="button" class="modal-close" aria-label="닫기">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="em-hero">당황해도 괜찮아요. <b>아래 순서대로</b> 확인하고, 위험한 음식이면 지체하지 말고 동물병원에 전화하세요. 시간이 가장 중요합니다.</div>' +
      '<div class="em-steps">' +
        '<div class="em-step"><span class="em-num">1</span><div><h3>먹은 시간·양·종류를 기록</h3><p>언제, 얼마나 먹었는지 적고 포장지나 남은 음식을 보관하세요. 사진을 찍어 두면 병원에서 빠르게 판단할 수 있어요.</p></div></div>' +
        '<div class="em-step"><span class="em-num">2</span><div><h3>상태를 관찰</h3><p>구토, 침 흘림, 떨림, 설사, 무기력, 잇몸 색, 호흡을 확인하세요. 증상이 없어도 독성 음식은 바로 연락하세요.</p></div></div>' +
        '<div class="em-step"><span class="em-num">3</span><div><h3>억지로 토하게 하지 않기</h3><p>날카로운 뼈, 세제, 기름, 알코올은 토하게 하면 오히려 식도와 폐를 다칠 수 있어요. <b>수의사 지시 없이 절대 금지</b>입니다.</p></div></div>' +
        '<div class="em-step"><span class="em-num">4</span><div><h3>동물병원에 전화</h3><p>가까운 24시간 동물병원에 체중, 먹은 음식과 양, 시간, 현재 증상을 알리세요. 필요하면 바로 방문하세요.</p></div></div>' +
        '<div class="em-step"><span class="em-num">5</span><div><h3>물이나 우유를 억지로 먹이지 않기</h3><p>우유나 물을 억지로 먹이면 구토를 유발하고, 사람 약을 먹이면 더 위험해요. 기다리지 말고 진료를 받으세요.</p></div></div>' +
        '<div class="em-step"><span class="em-num">6</span><div><h3>병원에 가져갈 것</h3><p>먹은 음식 포장지, 구토물 사진, 복용 중인 약, 평소 앓는 질환과 체중을 챙기세요.</p></div></div>' +
      "</div>" +
      '<div class="em-warn"><h3>이런 증상은 즉시 응급</h3><p>호흡 곤란, 발작, 의식 저하, 잇몸이 하얗게 변함, 심한 구토나 혈변, 배가 단단하게 부풀어 오름, 소변을 보지 못함</p></div>' +
      '<div class="em-now"><h3>미리 준비해 두면 좋아요</h3><ul>' +
        "<li>집 근처 24시간 동물병원 번호를 휴대폰에 저장</li>" +
        "<li>우리 아이 체중과 평소 복용 약을 메모</li>" +
        "<li>독성 음식 목록을 냉장고에 붙여 두기</li>" +
      "</ul></div>" +
      '<div class="modal-disclaimer"><b>수의학 면책 고지</b> · 본 정보는 일반 참고용이며 수의학적 진단을 대신하지 않습니다. 응급 상황이나 이상 증상이 보이면 즉시 수의사의 진료를 받으세요.</div>';
  }

  function openEmergency() {
    var overlay = openOverlay(emergencyHtml(), "em-modal", "danger");
    overlay.querySelector(".modal").setAttribute("data-level", "danger");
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
  function init() {
    buildPopularChips();
    try {
      var saved = localStorage.getItem("meok-species");
      if (saved === "cat" || saved === "dog") state.species = saved;
    } catch (err) {}
    if (state.species === "cat") {
      speciesSwitch.classList.add("is-cat");
      speciesBtns.forEach(function (b) {
        var active = b.getAttribute("data-species") === "cat";
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
    }
    var stats = { danger: 0, caution: 0, safe: 0 };
    ITEMS.forEach(function (it) { stats[it[state.species].level]++; });
    var footData = document.querySelector(".footer-data");
    if (footData) {
      footData.innerHTML = "데이터 " + ITEMS.length + "종 · " + SPECIES_LABEL[state.species] + " 기준 🔴 " +
        stats.danger + " / 🟡 " + stats.caution + " / 🟢 " + stats.safe + "<br>2026.12 기준 일반 수의학 자료 정리";
    }
    render();
  }

  init();
})();
