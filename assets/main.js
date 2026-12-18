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
