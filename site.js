/* InRegion 官网交互引擎：影院剧场、单应用对比滑块、四端旋转、语音提纯、断点续传、AI 控制台、分流熔断沙盘、城市对齐与主题切换 */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. 深浅主题切换 */
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("inregion-theme"); } catch (e) {}
  if (savedTheme === "dark" || savedTheme === "light") root.setAttribute("data-theme", savedTheme);
  var themeBtn = document.getElementById("theme-toggle");
  function syncThemeLabel() {
    if (!themeBtn) return;
    var cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    themeBtn.setAttribute("aria-label", cur === "dark" ? "切换为浅色主题" : "切换为深色主题");
    themeBtn.title = cur === "dark" ? "切换为浅色主题" : "切换为深色主题";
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

  /* 2. 顶部吸顶玻璃导航与移动抽屉 */
  var nav = document.getElementById("site-nav");
  var hero = document.getElementById("top");
  var navToggle = document.getElementById("nav-toggle");
  function updateNav() {
    if (!nav) return;
    var y = window.scrollY || 0;
    nav.classList.toggle("scrolled", y > 24);
    if (hero) nav.classList.toggle("over-hero", hero.getBoundingClientRect().bottom > 70 && y <= 24);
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

  /* 3. 智能识别系统：高亮首屏五端直达条 + 下载卡 + 主 CTA */
  function detectPlatform() {
    var ua = navigator.userAgent || "";
    var plat = navigator.platform || "";
    if (/HarmonyOS|OpenHarmony/i.test(ua)) return { id: "harmony", label: "下载鸿蒙版", card: "dl-harmony" };
    if (/Android/i.test(ua)) return { id: "android", label: "下载 Android 版", card: "dl-android" };
    if (/iPhone|iPad|iPod/i.test(ua) || (plat === "MacIntel" && navigator.maxTouchPoints > 1)) {
      return { id: "ios", label: "iPhone / iPad 无线安装", card: "dl-ios" };
    }
    if (/Win/i.test(ua) || /Win/i.test(plat)) return { id: "windows", label: "下载 Windows 版", card: "dl-windows" };
    if (/Mac/i.test(ua) || /Mac/i.test(plat)) return { id: "mac", label: "下载 Mac 版", card: "dl-mac" };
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
    document.querySelectorAll("[data-dock-plat]").forEach(function (p) {
      p.classList.toggle("current", p.getAttribute("data-dock-plat") === detected.id);
    });
  }
  document.querySelectorAll("[data-dock-plat]").forEach(function (pill) {
    pill.addEventListener("click", function () {
      var targetId = pill.getAttribute("href").replace(/^#/, "");
      var target = document.getElementById(targetId);
      if (!target) return;
      document.querySelectorAll(".dl-card.flash").forEach(function (c) { c.classList.remove("flash"); });
      setTimeout(function () {
        target.classList.add("flash");
        setTimeout(function () { target.classList.remove("flash"); }, 1800);
      }, 360);
    });
  });

  /* 4. 首屏主角视频 */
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
    if (!reducedMotion) heroVideo.play().catch(function () {});
    heroVideo.addEventListener("play", function () { syncPlayBtn(heroVideo, heroPlayBtn); });
    heroVideo.addEventListener("pause", function () { syncPlayBtn(heroVideo, heroPlayBtn); });
    if (heroPlayBtn) {
      heroPlayBtn.addEventListener("click", function () {
        if (heroVideo.paused) heroVideo.play().catch(function () {});
        else heroVideo.pause();
      });
    }
  }

  /* 5. 4 幕演示剧场 */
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
    demoTabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === idx ? "true" : "false"); });
    if (theaterScreen) theaterScreen.classList.add("switching");
    if (theaterBar) theaterBar.style.width = "0%";
    if (poster) theaterVideo.poster = poster;
    if (theaterVideo.getAttribute("data-current") !== src) {
      theaterVideo.src = src;
      theaterVideo.setAttribute("data-current", src);
      theaterVideo.load();
    } else theaterVideo.currentTime = 0;
    setTimeout(function () { if (theaterScreen) theaterScreen.classList.remove("switching"); }, 180);
    if (autoplay && !reducedMotion) theaterVideo.play().catch(function () {});
  }
  if (theaterVideo && demoTabs.length) {
    demoTabs.forEach(function (tab, idx) { tab.addEventListener("click", function () { loadDemo(idx, true); }); });
    theaterVideo.addEventListener("timeupdate", function () {
      if (!theaterBar || !theaterVideo.duration) return;
      theaterBar.style.width = Math.min(100, (theaterVideo.currentTime / theaterVideo.duration) * 100).toFixed(1) + "%";
    });
    theaterVideo.addEventListener("ended", function () { loadDemo((activeDemo + 1) % demoTabs.length, true); });
    theaterVideo.addEventListener("play", function () { syncPlayBtn(theaterVideo, theaterToggle); });
    theaterVideo.addEventListener("pause", function () { syncPlayBtn(theaterVideo, theaterToggle); });
    if (theaterToggle) theaterToggle.addEventListener("click", function () {
      if (theaterVideo.paused) theaterVideo.play().catch(function () {});
      else theaterVideo.pause();
    });
    if ("IntersectionObserver" in window) {
      var demoStarted = false;
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            if (!demoStarted) { demoStarted = true; loadDemo(0, true); }
            else if (!reducedMotion) theaterVideo.play().catch(function () {});
          } else theaterVideo.pause();
        });
      }, { threshold: 0.2 });
      vio.observe(theaterVideo);
    } else loadDemo(0, !reducedMotion);
  }

  /* 6. 单应用 Before / After 拖拽对比滑块 & 屏幕比例自适应 */
  var cmpStage = document.getElementById("cmp-stage");
  var cmpRange = document.getElementById("cmp-range");
  function setSplit(pct) {
    if (!cmpStage) return;
    var v = Math.max(8, Math.min(92, Number(pct)));
    cmpStage.style.setProperty("--split", v + "%");
    if (cmpRange) cmpRange.value = String(v);
  }
  if (cmpRange) {
    setSplit(34);
    var cmpUserMoved = false;
    var stopCmpAuto = function () { cmpUserMoved = true; };
    cmpRange.addEventListener("input", function () { stopCmpAuto(); setSplit(cmpRange.value); });
    cmpRange.addEventListener("pointerdown", stopCmpAuto);
    if (!reducedMotion && "IntersectionObserver" in window && cmpStage) {
      var cmpPlayed = false;
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !cmpPlayed) {
            cmpPlayed = true;
            setTimeout(function () { if (!cmpUserMoved) setSplit(66); }, 420);
            setTimeout(function () { if (!cmpUserMoved) setSplit(34); }, 1180);
            cio.disconnect();
          }
        });
      }, { threshold: 0.35 });
      cio.observe(cmpStage);
    }
  }
  document.querySelectorAll("[data-cmp-jump]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSplit(btn.getAttribute("data-cmp-jump"));
    });
  });

  var adaptDev = document.getElementById("adapt-device");
  var adaptTitle = document.getElementById("adapt-title");
  var adaptDesc = document.getElementById("adapt-desc");
  var adaptMap = {
    phone: { title: "iPhone 竖屏", desc: "自动贴合窄长比例，铺满单窗口" },
    fold: { title: "折叠屏展开", desc: "无缝切双栏宽幅，视野立扩两倍" },
    pad: { title: "iPad / 平板横屏", desc: "原比例满屏高清，外接键鼠秒变电脑" }
  };
  document.querySelectorAll("[data-adapt-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mode = btn.getAttribute("data-adapt-mode");
      document.querySelectorAll("[data-adapt-mode]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (adaptDev) adaptDev.setAttribute("data-mode", mode);
      if (adaptTitle && adaptMap[mode]) adaptTitle.textContent = adaptMap[mode].title;
      if (adaptDesc && adaptMap[mode]) adaptDesc.textContent = adaptMap[mode].desc;
    });
  });

  /* 6b. 直接选本机文件或图片当附件（独立大章联动） */
  var attachItems = {
    shot: { icon: "🖼", name: "现场报错截图.png", tag: "本机相册直挂" },
    pdf: { icon: "📄", name: "合同修订稿.pdf", tag: "本机文件直挂" },
    log: { icon: "🧾", name: "运行日志.txt", tag: "本机文件直挂" }
  };
  var attachScenes = {
    single: {
      title: "办公室 Mac · 工作群 / 网页表单",
      msg: "准备发出消息：这是刚拍的现场截图和最新修订稿，麻烦帮忙确认一下。"
    },
    ai: {
      title: "办公室 Mac · Codex / Claude Code",
      msg: "语音指令：「照着我刚选的截图和日志，帮我定位报错原因并把按钮间距调匀一点。」"
    }
  };
  var attachSelected = { shot: true, pdf: true, log: false };
  var attachListEl = document.getElementById("attach-remote-list");
  var attachCountEl = document.getElementById("attach-count");
  var attachTitleEl = document.getElementById("attach-remote-title");
  var attachMsgEl = document.getElementById("attach-remote-msg");
  function renderAttachState() {
    if (!attachListEl) return;
    var keys = Object.keys(attachItems).filter(function (k) { return attachSelected[k]; });
    if (attachCountEl) {
      attachCountEl.textContent = keys.length ? ("已直挂 " + keys.length + " 个附件") : "暂未勾选附件";
    }
    if (!keys.length) {
      attachListEl.innerHTML = '<div class="attach-empty">点击左侧任意图片或文档，体验直挂远端附件</div>';
      return;
    }
    attachListEl.innerHTML = keys.map(function (k) {
      var it = attachItems[k];
      return '<div class="attach-attached-chip"><b>' + it.icon + " " + it.name + '</b><span>' + it.tag + '</span></div>';
    }).join("");
  }
  document.querySelectorAll("[data-attach-item]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-attach-item");
      attachSelected[key] = !attachSelected[key];
      btn.classList.toggle("selected", attachSelected[key]);
      btn.setAttribute("aria-pressed", attachSelected[key] ? "true" : "false");
      renderAttachState();
    });
  });
  document.querySelectorAll("[data-attach-scene]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var scene = btn.getAttribute("data-attach-scene");
      var s = attachScenes[scene] || attachScenes.single;
      document.querySelectorAll("[data-attach-scene]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (attachTitleEl) attachTitleEl.textContent = s.title;
      if (attachMsgEl) attachMsgEl.textContent = s.msg;
    });
  });
  renderAttachState();

  /* 7. 多设备同屏主控大工作台：点击小窗聚焦 + 横竖屏自动跟随 */
  var multiDesk = document.getElementById("multi-desk");
  var rotBtn = document.getElementById("mh-rotate-btn");
  var focusLabel = document.getElementById("md-focus-label");
  if (multiDesk && rotBtn) {
    rotBtn.addEventListener("click", function () {
      var rotated = multiDesk.classList.toggle("rotated");
      rotBtn.textContent = rotated ? "切回竖屏比例" : "模拟横竖屏自动跟随";
      multiDesk.querySelectorAll("img[data-portrait-src][data-landscape-src]").forEach(function (img) {
        img.src = rotated ? img.getAttribute("data-landscape-src") : img.getAttribute("data-portrait-src");
      });
    });
  }
  document.querySelectorAll("[data-md-win]").forEach(function (win) {
    win.addEventListener("click", function () {
      document.querySelectorAll("[data-md-win]").forEach(function (w) { w.classList.remove("active"); });
      win.classList.add("active");
      if (focusLabel) focusLabel.textContent = "当前聚焦：" + win.getAttribute("data-md-win");
    });
  });

  /* 7b. 五端功能对照清单分类筛选 */
  document.querySelectorAll("[data-mx-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var grp = btn.getAttribute("data-mx-filter");
      document.querySelectorAll("[data-mx-filter]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      document.querySelectorAll("#feature-matrix tbody tr").forEach(function (row) {
        row.hidden = grp !== "all" && row.getAttribute("data-mx-group") !== grp;
      });
    });
  });

  /* 7c. 安卓远程桌面多窗口点击切焦 */
  var dexLabel = document.getElementById("dex-active-label");
  var dexTitles = {
    doc: "文档 · 方案草稿.md",
    browser: "浏览器 · 资料检索",
    chat: "工作群 · 即时沟通"
  };
  function selectDexWin(key) {
    document.querySelectorAll("[data-dex-win]").forEach(function (w) {
      w.classList.toggle("active", w.getAttribute("data-dex-win") === key);
    });
    document.querySelectorAll("[data-dex-dock]").forEach(function (d) {
      d.classList.toggle("active", d.getAttribute("data-dex-dock") === key);
    });
    if (dexLabel && dexTitles[key]) {
      dexLabel.textContent = "安卓远程桌面 · " + dexTitles[key];
    }
  }
  document.querySelectorAll("[data-dex-win]").forEach(function (w) {
    w.addEventListener("click", function () { selectDexWin(w.getAttribute("data-dex-win")); });
  });
  document.querySelectorAll("[data-dex-dock]").forEach(function (d) {
    d.addEventListener("click", function () { selectDexWin(d.getAttribute("data-dex-dock")); });
  });

  /* 7d. 广告过滤开启前后实时对比切换 */
  var shieldDemo = document.getElementById("shield-demo");
  var shieldBanner = document.getElementById("shield-banner");
  var shieldCount = document.getElementById("shield-stat-count");
  var shieldLabel = document.getElementById("shield-stat-label");
  document.querySelectorAll("[data-shield-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var off = btn.getAttribute("data-shield-mode") === "off";
      document.querySelectorAll("[data-shield-mode]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (shieldDemo) shieldDemo.classList.toggle("ad-exposed", off);
      if (shieldBanner) {
        shieldBanner.textContent = off
          ? "⚠ 未开启防护：开屏广告、悬浮弹窗与后台追踪正在运行"
          : "✓ 已拦截开屏广告 · 网页弹窗 · 后台追踪器";
      }
      if (shieldCount) shieldCount.textContent = off ? "0 次" : "1,284 次";
      if (shieldLabel) shieldLabel.textContent = off ? "未拦广告" : "今日拦截";
    });
  });

  /* 8. 免费原生语音：动态去口头禅提纯剧场 */
  var voiceScenarios = [
    {
      raw: '<span class="filler">嗯…</span><span class="filler">那个</span>，帮我把登录页的按钮改圆角一点，<span class="filler">呃…</span>顺便<span class="filler">就是说</span>把测试也跑一遍。',
      clean: "帮我把登录页的按钮改圆角一点，顺便把测试也跑一遍。",
      meta: "已自动过滤 4 个口头禅 · 识别耗时 0.18 秒 · 0 元免费"
    },
    {
      raw: '<span class="filler">啊…</span>给家里电脑发个指令，<span class="filler">那个啥</span>，把刚才打包的安装包<span class="filler">嗯</span>传到我手机上。',
      clean: "给家里电脑发个指令，把刚才打包的安装包传到我手机上。",
      meta: "已自动过滤 3 个口头禅 · 端侧本地处理 · 录音零上传"
    },
    {
      raw: '<span class="filler">呃</span>查一下<span class="filler">就是</span> Claude 现在的出口城市是不是日本，<span class="filler">嗯…</span>不是的话帮我切过去。',
      clean: "查一下 Claude 现在的出口城市是不是日本，不是的话帮我切过去。",
      meta: "已自动过滤 3 个口头禅 · 可直接发送给 AI 助手"
    }
  ];
  var vRaw = document.getElementById("voice-raw");
  var vClean = document.getElementById("voice-clean");
  var vMeta = document.getElementById("voice-meta");
  var vCleanBox = vClean && vClean.closest(".voice-box");
  var voiceTimer = null;
  function showVoice(i, animate) {
    var s = voiceScenarios[i] || voiceScenarios[0];
    if (voiceTimer) { clearTimeout(voiceTimer); voiceTimer = null; }
    document.querySelectorAll("[data-voice-idx]").forEach(function (b) {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-voice-idx")) === i ? "true" : "false");
    });
    if (vRaw) vRaw.innerHTML = s.raw;
    if (vClean) vClean.textContent = s.clean;
    if (vMeta) vMeta.textContent = s.meta;
    if (animate && !reducedMotion && vRaw && vCleanBox) {
      var fillers = vRaw.querySelectorAll(".filler");
      fillers.forEach(function (f) { f.classList.remove("purged"); });
      vCleanBox.classList.add("animating");
      fillers.forEach(function (f, idx) {
        setTimeout(function () { f.classList.add("purged"); }, 220 + idx * 160);
      });
      voiceTimer = setTimeout(function () { vCleanBox.classList.remove("animating"); }, 460);
    }
  }
  if (vRaw) {
    showVoice(0, false);
    document.querySelectorAll("[data-voice-idx]").forEach(function (b) {
      b.addEventListener("click", function () { showVoice(Number(b.getAttribute("data-voice-idx")), true); });
    });
  }

  /* 9. 文件断点续传交互演示 */
  var resumeBtn = document.getElementById("resume-sim-btn");
  var resumeFill = document.getElementById("resume-fill");
  var resumeState = document.getElementById("resume-state");
  var resumePhase = 0; // 0: 传输中64%, 1: 已模拟中断, 2: 已断点续传完成
  if (resumeBtn && resumeFill && resumeState) {
    resumeBtn.addEventListener("click", function () {
      resumePhase = (resumePhase + 1) % 3;
      if (resumePhase === 1) {
        resumeFill.style.width = "64%";
        resumeFill.className = "resume-fill paused";
        resumeState.textContent = "网络已中断 · 已安全保留 64% 进度";
        resumeBtn.textContent = "恢复网络 · 接着续传";
      } else if (resumePhase === 2) {
        resumeFill.style.width = "100%";
        resumeFill.className = "resume-fill done";
        resumeState.textContent = "已从 64% 直接续传至 100% 完成";
        resumeBtn.textContent = "重置演示";
      } else {
        resumeFill.style.width = "64%";
        resumeFill.className = "resume-fill";
        resumeState.textContent = "正在直传 · 64%（42 MB/s）";
        resumeBtn.textContent = "模拟断网再恢复";
      }
    });
  }

  /* 10. 随身 AI 模式互动控制台 */
  var aiTitle = document.getElementById("ai-stage-title");
  var aiBadge = document.getElementById("ai-stage-badge");
  var aiBody = document.getElementById("ai-stage-body");
  var aiViews = [
    {
      title: "Codex · 登录页圆角优化",
      badge: "实时改动 · 上下文 42%",
      html: '<div class="ai-diff"><span class="del">- border-radius: 6px; padding: 10px 14px;</span><span class="add">+ border-radius: 999px; padding: 12px 22px;</span><span style="color:#8c95a6">  ✓ 已通过 14 项界面检查 · 剩余额度 78%</span></div><p style="font-size:0.9rem;color:#c2cad8;line-height:1.6;">红删绿增直接看清每一处改动，不用在手机上费劲放大缩小命令行。</p>'
    },
    {
      title: "直选本机文件与图片作附件 · 免费语音",
      badge: "本机附件直传",
      html: '<p style="font-size:0.95rem;color:#eef2f8;line-height:1.6;">“参考我刚选的这张截图和报错日志，帮我把按钮颜色改柔和点。”</p><div class="ai-attach-grid"><div class="ai-attach-item"><b>🖼 UI-界面截图.png</b><span>来自当前手机相册 · 无需中转</span></div><div class="ai-attach-item log"><b>📎 build-error.log</b><span>来自本机文件 · 秒变对话附件</span></div></div><p style="font-size:0.86rem;color:#7ee79b;line-height:1.55;">✓ 在 AI 模式与单应用模式下都可直接选取本机文件与图片，配合免费原生语音自动去口头禅。</p>'
    },
    {
      title: "排队 · 插话 · 开分支 · 接力",
      badge: "多任务编排",
      html: '<div class="ai-diff"><span>1. [运行中] 优化首页首屏加载速度</span><span style="color:#64b5ff">2. [已排队] 完成后顺手跑一遍全量检查</span><span style="color:#ffc45a">↪ 跑偏立刻插话，或从第 2 步分叉试错</span></div><p style="font-size:0.9rem;color:#c2cad8;line-height:1.6;">同一个工作区还能一键交接给另一个 AI 工具接着干，不用重新交代背景。</p>'
    },
    {
      title: "关键操作需要你点头",
      badge: "安全审批",
      html: '<p style="font-size:0.94rem;color:#ffc45a;line-height:1.55;">待确认命令：清理构建缓存目录并重新运行检查</p><div class="ai-approve-bar"><button class="btn btn-accent" type="button" id="ai-sim-approve">批准执行</button><button class="btn btn-ghost" type="button" id="ai-sim-stop" style="color:#f5f5f7;border-color:rgb(255 255 255 / 22%)">先叫停</button><span id="ai-sim-result" style="font-size:0.85rem;color:#9ea6b8;">等待你的手机确认…</span></div>'
    }
  ];
  function selectAiTab(idx) {
    var v = aiViews[idx] || aiViews[0];
    document.querySelectorAll("[data-ai-tab]").forEach(function (b, i) { b.setAttribute("aria-selected", i === idx ? "true" : "false"); });
    if (aiTitle) aiTitle.textContent = v.title;
    if (aiBadge) aiBadge.textContent = v.badge;
    if (aiBody) aiBody.innerHTML = v.html;
    var ok = document.getElementById("ai-sim-approve");
    var stop = document.getElementById("ai-sim-stop");
    var out = document.getElementById("ai-sim-result");
    if (ok && out) ok.addEventListener("click", function () { out.style.color = "#30d158"; out.textContent = "✓ 已批准，电脑正在执行…"; });
    if (stop && out) stop.addEventListener("click", function () { out.style.color = "#ff6961"; out.textContent = "已叫停，未执行任何改动。"; });
  }
  if (aiBody) {
    selectAiTab(0);
    document.querySelectorAll("[data-ai-tab]").forEach(function (b) {
      b.addEventListener("click", function () { selectAiTab(Number(b.getAttribute("data-ai-tab"))); });
    });
  }

  /* 11. 隐私黑屏、远程唤醒与多显示器切换 */
  var boBtn = document.getElementById("blackout-toggle");
  var boBox = document.getElementById("blackout-box");
  var boText = document.getElementById("blackout-text");
  if (boBtn && boBox && boText) {
    boBtn.addEventListener("click", function () {
      var on = boBox.classList.toggle("blackout");
      boText.textContent = on ? "对方实体屏已全黑保护（断开后自动回锁）" : "对方屏幕正常显示";
      boBtn.textContent = on ? "恢复显示" : "试一下黑屏";
    });
  }
  var wolBtn = document.getElementById("wol-toggle");
  var wolBox = document.getElementById("wol-box");
  var wolText = document.getElementById("wol-text");
  if (wolBtn && wolBox && wolText) {
    wolBtn.addEventListener("click", function () {
      var awake = wolBox.classList.toggle("awake");
      wolText.textContent = awake ? "✓ 已唤醒在线，可直接输入密码解锁" : "主机休眠中 · 等待唤醒";
      wolBtn.textContent = awake ? "重置状态" : "试一下唤醒";
    });
  }
  document.querySelectorAll("[data-mon]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-mon]").forEach(function (b) { b.classList.toggle("active", b === btn); });
    });
  });

  /* 12. 应用分流实时熔断沙盘 */
  var sandbox = document.getElementById("routing-sandbox");
  var flucBtn = document.getElementById("fluctuate-btn");
  var claudeStatus = document.getElementById("claude-route-status");
  if (sandbox && flucBtn && claudeStatus) {
    flucBtn.addEventListener("click", function () {
      var bad = sandbox.classList.toggle("fluctuating");
      claudeStatus.textContent = bad ? "已拦截 · 防偷跑" : "固定海外专线";
      flucBtn.textContent = bad ? "恢复海外线路" : "模拟线路波动";
    });
  }

  /* 13. 虚拟定位四城真地图联动 */
  var cities = {
    tokyo: { name: "东京 · 日本", coord: "35.6762, 139.6503", tz: "UTC+9 (Asia/Tokyo)", island: "正在模拟 · 东京站", badge: "东京站 · 35.6762, 139.6503", img: "./assets/screens/loc-tokyo.webp", alt: "InRegion Mac 深色高清虚拟定位地图 — 东京站" },
    sg: { name: "新加坡", coord: "1.2834, 103.8607", tz: "UTC+8 (Asia/Singapore)", island: "正在模拟 · 滨海湾", badge: "新加坡滨海湾 · 1.2834, 103.8607", img: "./assets/screens/loc-sg.webp", alt: "InRegion Mac 深色高清虚拟定位地图 — 新加坡滨海湾" },
    sf: { name: "旧金山 · 美国", coord: "37.7955, -122.3937", tz: "UTC-8 (America/Los_Angeles)", island: "正在模拟 · 渡轮大厦", badge: "旧金山渡轮大厦 · 37.7955, -122.3937", img: "./assets/screens/loc-sf.webp", alt: "InRegion Mac 深色高清虚拟定位地图 — 旧金山渡轮大厦" },
    lon: { name: "伦敦 · 英国", coord: "51.5308, -0.1238", tz: "UTC+0 (Europe/London)", island: "正在模拟 · 国王十字", badge: "伦敦国王十字 · 51.5308, -0.1238", img: "./assets/screens/loc-lon.webp", alt: "InRegion Mac 深色高清虚拟定位地图 — 伦敦国王十字" }
  };
  var locMapImg = document.getElementById("loc-map-img");
  var locMapFrame = locMapImg && locMapImg.closest(".loc-map-frame");
  var locMapBadge = document.getElementById("loc-map-badge");
  document.querySelectorAll("[data-city]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-city");
      var c = cities[key];
      if (!c) return;
      document.querySelectorAll("[data-city]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var cn = document.getElementById("loc-city-name");
      var cc = document.getElementById("loc-city-coord");
      var ct = document.getElementById("loc-city-tz");
      var ci = document.getElementById("loc-island-text");
      if (cn) cn.textContent = c.name;
      if (cc) cc.textContent = c.coord;
      if (ct) ct.textContent = c.tz;
      if (ci) ci.textContent = c.island;
      if (locMapBadge) locMapBadge.textContent = c.badge;
      if (locMapImg && locMapImg.getAttribute("src") !== c.img) {
        if (locMapFrame) locMapFrame.classList.add("switching");
        var loader = new Image();
        loader.onload = function () {
          locMapImg.src = c.img;
          locMapImg.alt = c.alt;
          if (locMapFrame) locMapFrame.classList.remove("switching");
        };
        loader.onerror = function () {
          if (locMapFrame) locMapFrame.classList.remove("switching");
        };
        loader.src = c.img;
      }
    });
  });

  /* 14. 视频原画灯箱 */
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
      var v = document.getElementById(btn.getAttribute("data-expand-video"));
      if (!v) return;
      var src = v.currentSrc || v.getAttribute("src") || (v.querySelector("source") && v.querySelector("source").getAttribute("src"));
      openLightbox(src);
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox(); });

  /* 15. 五端全平台展厅切换 */
  var platTabs = Array.prototype.slice.call(document.querySelectorAll("[data-plat-tab]"));
  var platPanels = Array.prototype.slice.call(document.querySelectorAll("[data-plat-panel]"));
  function selectPlatform(key) {
    platTabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-plat-tab") === key ? "true" : "false"); });
    platPanels.forEach(function (p) { p.hidden = p.getAttribute("data-plat-panel") !== key; });
  }
  platTabs.forEach(function (t) { t.addEventListener("click", function () { selectPlatform(t.getAttribute("data-plat-tab")); }); });
  document.querySelectorAll("[data-plat-jump]").forEach(function (el) {
    el.addEventListener("click", function () { selectPlatform(el.getAttribute("data-plat-jump")); });
  });
  document.querySelectorAll("[data-android-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var mode = btn.getAttribute("data-android-mode");
      document.querySelectorAll("[data-android-mode]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var phoneEl = document.getElementById("android-shot-phone");
      var tabEl = document.getElementById("android-shot-tablet");
      if (phoneEl) phoneEl.hidden = mode !== "phone";
      if (tabEl) tabEl.hidden = mode !== "tablet";
    });
  });

  /* 16. 复制 SKILL.md */
  document.querySelectorAll("[data-copy-skill]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-copy-skill");
      var orig = btn.textContent;
      fetch(url)
        .then(function (r) { if (!r.ok) throw new Error("fetch"); return r.text(); })
        .then(function (text) {
          if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
          var ta = document.createElement("textarea");
          ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        })
        .then(function () {
          btn.classList.add("copied"); btn.textContent = "已复制指令";
          setTimeout(function () { btn.classList.remove("copied"); btn.textContent = orig; }, 2200);
        })
        .catch(function () { window.open(url, "_blank", "noopener"); });
    });
  });

  /* 17. 滚动渐进显现 */
  var reveals = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window && reveals.length) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
