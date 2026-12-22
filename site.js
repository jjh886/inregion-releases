/* InRegion 官网交互逻辑：影院剧场、五端真机画廊、智能系统识别、AI Skill 复制、灯箱与深浅主题切换。 */
(function () {
  var root = document.documentElement;
  root.classList.add("js");

  /* 1. 深浅主题切换（记忆用户偏好；未选时默认跟随系统，但在黑曜石首屏自动保持高对比） */
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("inregion-theme"); } catch (e) {}
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  var themeBtn = document.getElementById("theme-toggle");
  function syncThemeLabel() {
    if (!themeBtn) return;
    var current = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    themeBtn.setAttribute("aria-label", current === "dark" ? "切换为浅色主题" : "切换为深色主题");
    themeBtn.title = current === "dark" ? "切换为浅色主题" : "切换为深色主题";
  }
  if (themeBtn) {
    syncThemeLabel();
    themeBtn.addEventListener("click", function () {
      var cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
      var next = cur === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("inregion-theme", next); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* 2. 顶部导航滚动吸顶 + 覆盖首屏深色切换 + 移动抽屉 */
  var nav = document.getElementById("site-nav");
  var hero = document.getElementById("top");
  var navToggle = document.getElementById("nav-toggle");
  function updateNav() {
    if (!nav) return;
    var y = window.scrollY || 0;
    nav.classList.toggle("scrolled", y > 24);
    if (hero) {
      var rect = hero.getBoundingClientRect();
      nav.classList.toggle("over-hero", rect.bottom > 70 && y <= 24);
    }
  }
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 3. 智能检测访客操作系统：高亮对应平台下载卡 + 定制首屏主 CTA */
  function detectPlatform() {
    var ua = navigator.userAgent || "";
    var plat = navigator.platform || "";
    if (/HarmonyOS|OpenHarmony/i.test(ua)) return { id: "harmony", label: "获取 HarmonyOS 版", card: "dl-harmony" };
    if (/Android/i.test(ua)) return { id: "android", label: "获取 Android 版", card: "dl-android" };
    if (/iPhone|iPad|iPod/i.test(ua) || (plat === "MacIntel" && navigator.maxTouchPoints > 1)) {
      return { id: "ios", label: "iPhone / iPad 无线安装", card: "dl-ios" };
    }
    if (/Win/i.test(ua) || /Win/i.test(plat)) return { id: "windows", label: "获取 Windows 版", card: "dl-windows" };
    if (/Mac/i.test(ua) || /Mac/i.test(plat)) return { id: "mac", label: "下载 macOS 版", card: "dl-mac" };
    return null;
  }
  var detected = detectPlatform();
  if (detected) {
    var heroCta = document.getElementById("hero-primary-cta");
    if (heroCta) {
      var span = heroCta.querySelector("span");
      if (span) span.textContent = detected.label;
      heroCta.href = "#" + detected.card;
    }
    var card = document.getElementById(detected.card);
    if (card) card.classList.add("detected");
  }

  /* 4. 首屏主角视频：懒播、暂停/继续、原画全屏灯箱 */
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var heroVideo = document.getElementById("hero-video");
  var heroPlayBtn = document.getElementById("hero-play-toggle");
  function syncPlayBtn(video, btn) {
    if (!video || !btn) return;
    var paused = video.paused;
    btn.setAttribute("aria-label", paused ? "播放演示" : "暂停演示");
    var txt = btn.querySelector("span");
    if (txt) txt.textContent = paused ? "播放" : "暂停";
  }
  if (heroVideo) {
    if (!reducedMotion) {
      heroVideo.play().catch(function () {});
    }
    heroVideo.addEventListener("play", function () { syncPlayBtn(heroVideo, heroPlayBtn); });
    heroVideo.addEventListener("pause", function () { syncPlayBtn(heroVideo, heroPlayBtn); });
    if (heroPlayBtn) {
      heroPlayBtn.addEventListener("click", function () {
        if (heroVideo.paused) heroVideo.play().catch(function () {});
        else heroVideo.pause();
      });
    }
  }

  /* 5. 交互式 4 幕演示剧场（自动顺播 + 进度条 + 点击切换） */
  var theaterScreen = document.getElementById("theater-screen");
  var theaterVideo = document.getElementById("theater-video");
  var theaterBar = document.getElementById("theater-bar");
  var theaterToggle = document.getElementById("theater-toggle");
  var demoTabs = Array.prototype.slice.call(document.querySelectorAll(".demo-tab"));
  var activeDemo = 0;

  function loadDemo(idx, autoplay) {
    if (!theaterVideo || !demoTabs[idx]) return;
    activeDemo = idx;
    var tab = demoTabs[idx];
    var src = tab.getAttribute("data-src");
    var poster = tab.getAttribute("data-poster");
    demoTabs.forEach(function (t, i) {
      t.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    if (theaterScreen) theaterScreen.classList.add("switching");
    if (theaterBar) theaterBar.style.width = "0%";
    if (poster) theaterVideo.poster = poster;
    if (theaterVideo.getAttribute("data-current") !== src) {
      theaterVideo.src = src;
      theaterVideo.setAttribute("data-current", src);
      theaterVideo.load();
    } else {
      theaterVideo.currentTime = 0;
    }
    setTimeout(function () {
      if (theaterScreen) theaterScreen.classList.remove("switching");
    }, 180);
    if (autoplay && !reducedMotion) {
      theaterVideo.play().catch(function () {});
    }
  }

  if (theaterVideo && demoTabs.length) {
    demoTabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () { loadDemo(idx, true); });
    });
    theaterVideo.addEventListener("timeupdate", function () {
      if (!theaterBar || !theaterVideo.duration) return;
      var pct = Math.min(100, (theaterVideo.currentTime / theaterVideo.duration) * 100);
      theaterBar.style.width = pct.toFixed(1) + "%";
    });
    theaterVideo.addEventListener("ended", function () {
      loadDemo((activeDemo + 1) % demoTabs.length, true);
    });
    theaterVideo.addEventListener("play", function () { syncPlayBtn(theaterVideo, theaterToggle); });
    theaterVideo.addEventListener("pause", function () { syncPlayBtn(theaterVideo, theaterToggle); });
    if (theaterToggle) {
      theaterToggle.addEventListener("click", function () {
        if (theaterVideo.paused) theaterVideo.play().catch(function () {});
        else theaterVideo.pause();
      });
    }
    if ("IntersectionObserver" in window) {
      var demoStarted = false;
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            if (!demoStarted) {
              demoStarted = true;
              loadDemo(0, true);
            } else if (!reducedMotion) {
              theaterVideo.play().catch(function () {});
            }
          } else {
            theaterVideo.pause();
          }
        });
      }, { threshold: 0.25 });
      vio.observe(theaterVideo);
    } else {
      loadDemo(0, !reducedMotion);
    }
  }

  /* 6. 视频原画灯箱 */
  var lightbox = document.getElementById("video-lightbox");
  var lightboxVideo = document.getElementById("lightbox-video");
  var lightboxClose = document.getElementById("lightbox-close");
  function openLightbox(src) {
    if (!lightbox || !lightboxVideo || !src) return;
    lightboxVideo.src = src;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxVideo.play().catch(function () {});
    if (lightboxClose) lightboxClose.focus();
  }
  function closeLightbox() {
    if (!lightbox || !lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-expand-video]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-expand-video");
      var v = document.getElementById(targetId);
      if (!v) return;
      var src = v.currentSrc || v.getAttribute("src") || (v.querySelector("source") && v.querySelector("source").getAttribute("src"));
      openLightbox(src);
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  /* 7. 五端全原生画廊切换 */
  var platTabs = Array.prototype.slice.call(document.querySelectorAll("[data-plat-tab]"));
  var platPanels = Array.prototype.slice.call(document.querySelectorAll("[data-plat-panel]"));
  var miniPlats = Array.prototype.slice.call(document.querySelectorAll("[data-plat-jump]"));
  function selectPlatform(key) {
    platTabs.forEach(function (t) {
      t.setAttribute("aria-selected", t.getAttribute("data-plat-tab") === key ? "true" : "false");
    });
    platPanels.forEach(function (p) {
      p.hidden = p.getAttribute("data-plat-panel") !== key;
    });
    miniPlats.forEach(function (m) {
      m.classList.toggle("active", m.getAttribute("data-plat-jump") === key);
    });
  }
  platTabs.forEach(function (t) {
    t.addEventListener("click", function () { selectPlatform(t.getAttribute("data-plat-tab")); });
  });
  miniPlats.forEach(function (m) {
    m.addEventListener("click", function () { selectPlatform(m.getAttribute("data-plat-jump")); });
  });
  document.querySelectorAll("[data-android-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mode = btn.getAttribute("data-android-mode");
      document.querySelectorAll("[data-android-mode]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      var phoneEl = document.getElementById("android-shot-phone");
      var tabEl = document.getElementById("android-shot-tablet");
      if (phoneEl) phoneEl.hidden = mode !== "phone";
      if (tabEl) tabEl.hidden = mode !== "tablet";
    });
  });

  /* 8. 一键复制 SKILL.md 内容到剪贴板 */
  document.querySelectorAll("[data-copy-skill]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-copy-skill");
      var orig = btn.textContent;
      fetch(url)
        .then(function (r) { if (!r.ok) throw new Error("fetch"); return r.text(); })
        .then(function (text) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
          }
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        })
        .then(function () {
          btn.classList.add("copied");
          btn.textContent = "已复制指令";
          setTimeout(function () {
            btn.classList.remove("copied");
            btn.textContent = orig;
          }, 2200);
        })
        .catch(function () {
          window.open(url, "_blank", "noopener");
        });
    });
  });

  /* 9. 滚动优雅显现 */
  var reveals = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window && reveals.length) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          rio.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
