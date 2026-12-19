(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entrada suave das cenas
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  // Timeline: etapa ativa + barra de progresso
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-chapter]"));
  var steps = Array.prototype.slice.call(document.querySelectorAll("#railSteps li"));
  var fill = document.getElementById("railFill");
  var processSection = document.getElementById("processo");

  function setActive(n) {
    steps.forEach(function (li) {
      var s = Number(li.getAttribute("data-step"));
      li.classList.toggle("is-active", s === n);
      li.classList.toggle("is-done", s < n);
    });
  }

  if ("IntersectionObserver" in window) {
    var chapterIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(Number(entry.target.getAttribute("data-chapter")));
        }
      });
    }, { rootMargin: "-42% 0px -42% 0px" });
    chapters.forEach(function (ch) { chapterIO.observe(ch); });
  }
  setActive(1);

  function onScroll() {
    if (!processSection || !fill) return;
    var rect = processSection.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    var pct = total > 0 ? (done / total) * 100 : 0;
    if (window.innerWidth <= 896) {
      fill.style.width = pct + "%";
    } else {
      fill.style.height = pct + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
