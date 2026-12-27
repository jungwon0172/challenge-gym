// ---------- 쿠키 동의 배너 ----------
// '거부'를 선택하면 다음 페이지부터 맞춤형이 아닌 광고만 요청합니다(각 페이지 <head>의 설정 스크립트가 이 값을 읽음).
(function () {
  var KEY = "cg_cookie_consent";
  var banner = document.getElementById("cookie-banner");
  if (!banner) return;

  function getStored() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function setStored(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (e) {
      /* localStorage unavailable, ignore */
    }
  }

  if (!getStored()) {
    banner.hidden = false;
  }

  var acceptBtn = document.getElementById("cookie-accept");
  var declineBtn = document.getElementById("cookie-decline");

  if (acceptBtn) {
    acceptBtn.addEventListener("click", function () {
      setStored("accepted");
      banner.hidden = true;
    });
  }
  if (declineBtn) {
    declineBtn.addEventListener("click", function () {
      setStored("declined");
      banner.hidden = true;
    });
  }
})();

// ---------- 챌린지 목록 검색 / 필터 / 정렬 ----------
(function () {
  var grid = document.getElementById("challenge-grid");
  if (!grid) return;

  var filterBtns = document.querySelectorAll(".filter-btn");
  var sortSelect = document.getElementById("sort-select");
  var emptyMsg = document.getElementById("filter-empty");
  var searchInput = document.getElementById("challenge-search");
  var searchCount = document.getElementById("search-count");
  var currentGenre = "all";

  function normalize(s) {
    return (s || "").toLowerCase().replace(/[\s'’"·.,!?()\-]/g, "");
  }

  function cardText(card) {
    if (!card._searchText) {
      var diff = card.querySelector(".badge");
      card._searchText = normalize(
        (card.getAttribute("data-search") || card.textContent) + " " + (diff ? diff.textContent : "")
      );
    }
    return card._searchText;
  }

  function applyFilterAndSort() {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".challenge-card"));

    // 정렬 (날짜 기준)
    var sortValue = sortSelect ? sortSelect.value : "newest";
    cards.sort(function (a, b) {
      var da = a.getAttribute("data-date") || "";
      var db = b.getAttribute("data-date") || "";
      if (da === db) return 0;
      if (sortValue === "oldest") {
        return da < db ? -1 : 1;
      }
      return da > db ? -1 : 1;
    });
    cards.forEach(function (card) {
      grid.appendChild(card);
    });

    // 필터 (장르 + 검색어)
    var words = searchInput ? searchInput.value.trim().split(/\s+/).map(normalize).filter(Boolean) : [];
    var visibleCount = 0;
    cards.forEach(function (card) {
      var genre = card.getAttribute("data-genre");
      var show = currentGenre === "all" || genre === currentGenre;
      if (show && words.length) {
        var text = cardText(card);
        show = words.every(function (w) {
          return text.indexOf(w) !== -1;
        });
      }
      card.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleCount !== 0;
    }
    if (searchCount) {
      searchCount.textContent = words.length || currentGenre !== "all" ? visibleCount + "개 챌린지" : "";
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
      currentGenre = btn.getAttribute("data-filter-genre");
      applyFilterAndSort();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", applyFilterAndSort);
  }

  if (searchInput) {
    // 주소에 ?q=검색어 가 있으면 바로 검색
    try {
      var q = new URLSearchParams(window.location.search).get("q");
      if (q) searchInput.value = q;
    } catch (e) {}
    var timer;
    searchInput.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(applyFilterAndSort, 120);
    });
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        searchInput.value = "";
        applyFilterAndSort();
      }
    });
  }

  applyFilterAndSort();
})();

// ================= 2026-12-27 추가 =================
// ---------- 공통 도우미 ----------
var CG_STORE = {
  get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch (e) { return []; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var CG_ROOT = (function () {
  var s = document.querySelector('script[src*="assets/main.js"]');
  return s ? s.getAttribute("src").split("assets/main.js")[0] : "";
})();
function cgCard(c) {
  var diff = { easy: "초급", mid: "중급", hard: "고급" }[c.d];
  var a = document.createElement("a");
  a.className = "challenge-card";
  a.href = CG_ROOT + "challenges/" + c.s + ".html";
  a.innerHTML = '<div class="card-thumb"><img loading="lazy" width="320" height="180" alt=""><span class="play-badge">▶</span><span class="move-icon" aria-hidden="true"></span></div>' +
    '<div class="card-body"><div class="card-top"><span class="badge-row"></span></div><h3 class="card-song"></h3><p class="card-group"></p><p class="card-move"></p></div>';
  a.querySelector("img").src = c.img;
  a.querySelector("img").alt = c.g + " '" + c.t + "' 챌린지 썸네일";
  a.querySelector(".move-icon").textContent = c.i;
  if (diff) a.querySelector(".badge-row").innerHTML = '<span class="badge diff-' + c.d + '">' + diff + "</span>";
  a.querySelector(".card-song").textContent = c.t;
  a.querySelector(".card-group").textContent = c.g;
  a.querySelector(".card-move").textContent = c.m;
  return a;
}

// ---------- 랜덤 챌린지 ----------
document.addEventListener("click", function (ev) {
  var b = ev.target.closest && ev.target.closest("[data-random]");
  if (!b || !window.CG) return;
  var pool = window.CG.filter(function (c) { return c.d !== "none"; });
  var c = pool[Math.floor(Math.random() * pool.length)];
  location.href = CG_ROOT + "challenges/" + c.s + ".html";
});

// ---------- 찜 / 연습 완료 / 공유 ----------
(function () {
  var bar = document.querySelector(".action-bar");
  if (!bar) return;
  var slug = bar.getAttribute("data-slug");
  function sync() {
    [["data-fav", "cg_fav_v1", "♥ 찜했어요", "♡ 찜하기"], ["data-done", "cg_done_v1", "✓ 연습 완료!", "✓ 연습 완료"]].forEach(function (x) {
      var btn = bar.querySelector("[" + x[0] + "]");
      var on = CG_STORE.get(x[1]).indexOf(slug) !== -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? x[2] : x[3];
    });
  }
  function toggle(key) {
    var list = CG_STORE.get(key);
    var i = list.indexOf(slug);
    if (i === -1) list.unshift(slug); else list.splice(i, 1);
    CG_STORE.set(key, list);
    sync();
  }
  bar.querySelector("[data-fav]").addEventListener("click", function () { toggle("cg_fav_v1"); });
  bar.querySelector("[data-done]").addEventListener("click", function () { toggle("cg_done_v1"); });
  var share = bar.querySelector("[data-share]");
  share.addEventListener("click", function () {
    var data = { title: share.getAttribute("data-title") + " | 챌린짐", url: location.href.split("#")[0] };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(data.url).then(function () {
        share.textContent = "링크 복사됨!";
        setTimeout(function () { share.textContent = "공유하기"; }, 1800);
      });
    }
  });
  sync();
})();

// ---------- 영상 연습 도구: 속도 · 구간 반복 · 거울모드 · 3초 카운트다운 ----------
(function () {
  var tools = document.getElementById("practice-tools");
  var frame = document.getElementById("main-video");
  if (!tools || !frame) return;
  var player = null, ready = false, a = null, b = null, loopTimer = null;
  var abText = document.getElementById("pt-ab");
  function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
  function need() {
    if (!ready) { abText.textContent = "영상을 한 번 재생한 뒤 다시 눌러 주세요"; return false; }
    return true;
  }
  function initPlayer() {
    player = new YT.Player(frame, { events: { onReady: function () { ready = true; } } });
  }
  window.onYouTubeIframeAPIReady = initPlayer;
  frame.setAttribute("loading", "eager");
  var tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);

  tools.addEventListener("click", function (ev) {
    var t = ev.target.closest("button");
    if (!t) return;
    if (t.hasAttribute("data-rate")) {
      if (!need()) return;
      player.setPlaybackRate(parseFloat(t.getAttribute("data-rate")));
      tools.querySelectorAll("[data-rate]").forEach(function (x) { x.classList.toggle("on", x === t); });
    } else if (t.hasAttribute("data-ab")) {
      var k = t.getAttribute("data-ab");
      if (k === "clear") { a = b = null; clearInterval(loopTimer); abText.textContent = "구간 반복을 해제했어요"; return; }
      if (!need()) return;
      var now = player.getCurrentTime();
      if (k === "a") { a = now; if (b !== null && b <= a) b = null; }
      if (k === "b") { b = now; }
      if (a !== null && b !== null && b > a) {
        abText.textContent = fmt(a) + " ~ " + fmt(b) + " 반복 중";
        clearInterval(loopTimer);
        loopTimer = setInterval(function () {
          var c = player.getCurrentTime();
          if (c >= b || c < a - 1) player.seekTo(a, true);
        }, 200);
        player.seekTo(a, true);
        player.playVideo();
      } else {
        abText.textContent = (a !== null ? "시작 " + fmt(a) : "") + (b !== null ? " 끝 " + fmt(b) : "") + " · 나머지 지점을 찍어 주세요";
      }
    } else if (t.hasAttribute("data-mirror")) {
      var wrap = frame.closest(".video-wrap");
      wrap.classList.toggle("mirrored");
      t.classList.toggle("on", wrap.classList.contains("mirrored"));
    } else if (t.hasAttribute("data-countdown")) {
      if (!need()) return;
      var wrap2 = frame.closest(".video-wrap");
      var ov = document.createElement("div");
      ov.className = "countdown";
      wrap2.appendChild(ov);
      var n = 3;
      player.pauseVideo();
      (function tick() {
        if (n === 0) { ov.remove(); player.playVideo(); return; }
        ov.textContent = n--;
        setTimeout(tick, 1000);
      })();
    }
  });
})();

// ---------- 나에게 맞는 챌린지 찾기 ----------
(function () {
  var go = document.getElementById("f-go");
  if (!go || !window.CG) return;
  var box = document.getElementById("f-result");
  go.addEventListener("click", function () {
    var d = document.getElementById("f-diff").value, p = document.getElementById("f-people").value, m = document.getElementById("f-mood").value;
    var list = window.CG.filter(function (c) {
      if (c.d === "none") return false;
      if (d && c.d !== d) return false;
      if (p && c.p !== p && !(p === "solo")) return false;
      if (m === "hot" && !c.h) return false;
      if (m === "classic" && !c.c) return false;
      if (m === "viral" && c.n !== "viral") return false;
      return true;
    });
    list.sort(function () { return Math.random() - 0.5; });
    box.innerHTML = "";
    if (!list.length) { box.innerHTML = '<p class="my-empty">딱 맞는 챌린지가 없어요. 조건을 하나 줄여 보세요.</p>'; return; }
    list.slice(0, 3).forEach(function (c) { box.appendChild(cgCard(c)); });
  });
})();

// ---------- 메트로놈 ----------
(function () {
  var btn = document.getElementById("m-toggle");
  if (!btn) return;
  var ctx = null, timer = null, beat = 0, dot = document.getElementById("m-beat");
  function click() {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = beat % 8 === 0 ? 1320 : 880;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.09);
    dot.textContent = (beat % 8) + 1;
    beat++;
  }
  btn.addEventListener("click", function () {
    if (timer) { clearInterval(timer); timer = null; btn.textContent = "메트로놈 켜기"; dot.textContent = "·"; return; }
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    var bpm = Math.min(220, Math.max(40, parseInt(document.getElementById("m-bpm").value, 10) || 100));
    beat = 0; click();
    timer = setInterval(click, 60000 / bpm);
    btn.textContent = "메트로놈 끄기";
  });
})();

// ---------- 내 연습 목록 ----------
(function () {
  var fav = document.getElementById("my-fav");
  if (!fav || !window.CG) return;
  var by = {};
  window.CG.forEach(function (c) { by[c.s] = c; });
  function fill(key, el, empty) {
    var list = CG_STORE.get(key).filter(function (s) { return by[s]; });
    list.forEach(function (s) { el.appendChild(cgCard(by[s])); });
    document.getElementById(empty).hidden = list.length > 0;
    return list.length;
  }
  var nf = fill("cg_fav_v1", fav, "my-fav-empty");
  var nd = fill("cg_done_v1", document.getElementById("my-done"), "my-done-empty");
  document.getElementById("my-stats").textContent = "찜 " + nf + "개 · 연습 완료 " + nd + "개 / 전체 " + window.CG.length + "개";
})();

// ---------- 검색 결과가 없을 때 비슷한 챌린지 추천 ----------
(function () {
  var empty = document.getElementById("filter-empty");
  var box = document.getElementById("filter-suggest");
  if (!empty || !box || !window.CG) return;
  new MutationObserver(function () {
    box.hidden = empty.hidden;
    if (empty.hidden) return;
    box.innerHTML = '<p class="chip-label">이런 챌린지는 어때요?</p><div class="challenge-grid"></div>';
    var g = box.querySelector(".challenge-grid");
    window.CG.filter(function (c) { return c.d === "easy" || c.h; }).sort(function () { return Math.random() - 0.5; }).slice(0, 4).forEach(function (c) { g.appendChild(cgCard(c)); });
  }).observe(empty, { attributes: true, attributeFilter: ["hidden"] });
})();

// ---------- 주소에 ?q= 가 있으면 검색창으로 이동 ----------
(function () {
  try {
    if (new URLSearchParams(location.search).get("q")) {
      var s = document.getElementById("challenge-search");
      if (s) setTimeout(function () { s.scrollIntoView({ block: "start" }); }, 50);
    }
  } catch (e) {}
})();

// ---------- 홈 화면 추가 / 오프라인 ----------
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
}
