/* Урал М-63 — вся интерактивность сайта.
   Без библиотек: меню, подсветка раздела, поиск по вопросам, кнопка «наверх». */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ---------- подсветка текущего раздела ---------- */
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      var section = document.getElementById(id);
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  var ticking = false;

  function updateActiveSection() {
    ticking = false;
    if (!sections.length) return;

    var offset = 140;
    var current = null;

    // пока мы в самом верху (в hero), ничего не подсвечиваем
    if (window.scrollY > 140) {
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].section.getBoundingClientRect().top <= offset) {
          current = sections[i];
        }
      }
    }

    // в самом низу страницы активным считаем последний раздел
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
      current = sections[sections.length - 1];
    }

    sections.forEach(function (item) {
      var active = item === current;
      item.link.classList.toggle("is-active", active);
      if (active) {
        item.link.setAttribute("aria-current", "true");
      } else {
        item.link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateActiveSection);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateActiveSection();

  /* ---------- поиск по вопросам ---------- */
  var search = document.getElementById("faq-search");
  var faqList = document.getElementById("faq-list");
  var empty = document.getElementById("faq-empty");

  if (search && faqList) {
    var items = Array.prototype.slice.call(faqList.querySelectorAll("details"));

    var filter = function () {
      var query = search.value.trim().toLowerCase();
      var visible = 0;

      items.forEach(function (item) {
        var match = !query || item.textContent.toLowerCase().indexOf(query) !== -1;
        item.hidden = !match;
        if (match) visible++;
        if (!match) item.open = false;
      });

      if (empty) empty.hidden = visible !== 0;
    };

    search.addEventListener("input", filter);
    search.addEventListener("search", filter);
  }

  /* ---------- кнопка «наверх» ---------- */
  var toTop = document.getElementById("to-top");

  if (toTop) {
    var toggleTop = function () {
      toTop.hidden = window.scrollY < 700;
    };

    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    window.addEventListener("scroll", toggleTop, { passive: true });
    toggleTop();
  }

  /* ---------- год в подвале ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
