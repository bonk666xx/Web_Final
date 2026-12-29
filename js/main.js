/**
 * 敦煌之美 · 全站交互脚本
 * 功能：导航高亮、Banner 轮播、滚动渐入、数字递增、表单校验、回到顶部
 */

(function () {
  "use strict";

  /* ---------- 工具：DOM 就绪 ---------- */
  function onReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* ---------- 导航当前页高亮 ---------- */
  function highlightNav() {
    const path = window.location.pathname.split("/").pop() || "index.html";
    const links = document.querySelectorAll(".nav-menu a");
    links.forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href) return;
      const file = href.split("/").pop();
      if (file === path || (path === "" && file === "index.html")) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ---------- Banner 轮播：自动切换 + 左右按钮 + 指示点 + 悬停暂停 ---------- */
  function initHeroCarousel() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const slides = hero.querySelectorAll(".hero-slide");
    const dotsWrap = hero.querySelector(".hero-dots");
    const btnPrev = hero.querySelector(".hero-btn.prev");
    const btnNext = hero.querySelector(".hero-btn.next");
    if (!slides.length) return;

    let index = 0;
    let timer = null;
    const INTERVAL = 4500;

    // 生成指示点
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach(function (_, i) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "切换到第 " + (i + 1) + " 张");
        if (i === 0) dot.classList.add("active");
        dot.addEventListener("click", function () {
          goTo(i);
          restart();
        });
        dotsWrap.appendChild(dot);
      });
    }

    function render() {
      slides.forEach(function (slide, i) {
        slide.classList.toggle("active", i === index);
      });
      if (dotsWrap) {
        const dots = dotsWrap.querySelectorAll("button");
        dots.forEach(function (dot, i) {
          dot.classList.toggle("active", i === index);
        });
      }
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      render();
    }

    function next() {
      goTo(index + 1);
    }

    function prev() {
      goTo(index - 1);
    }

    function start() {
      stop();
      timer = window.setInterval(next, INTERVAL);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function restart() {
      start();
    }

    if (btnNext) btnNext.addEventListener("click", function () { next(); restart(); });
    if (btnPrev) btnPrev.addEventListener("click", function () { prev(); restart(); });

    // 悬停暂停，移出继续
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);

    render();
    start();
  }

  /* ---------- 滚动渐入：IntersectionObserver ---------- */
  function initScrollReveal() {
    const nodes = document.querySelectorAll(".fade-up");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 数字递增动画（首页数据亮点） ---------- */
  function initCounters() {
    const nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    function animate(el) {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      const duration = 1600;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(target * eased).toLocaleString("zh-CN");
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target.toLocaleString("zh-CN");
        }
      }

      requestAnimationFrame(tick);
    }

    if (!("IntersectionObserver" in window)) {
      nums.forEach(animate);
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    nums.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 留言表单校验（仅前端，无后端） ---------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const msgBox = document.getElementById("formMessage");

    function showMessage(type, text) {
      if (!msgBox) return;
      msgBox.className = "form-message " + type;
      msgBox.textContent = text;
    }

    function isValidEmail(email) {
      // 简易邮箱格式校验
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = (form.elements.namedItem("name") || {}).value || "";
      const email = (form.elements.namedItem("email") || {}).value || "";
      const phone = (form.elements.namedItem("phone") || {}).value || "";
      const message = (form.elements.namedItem("message") || {}).value || "";
      const interest = form.querySelector('input[name="interest"]:checked');
      const agrees = form.querySelectorAll('input[name="agree"]:checked');

      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      const trimmedMessage = message.trim();

      if (!trimmedName) {
        showMessage("error", "请填写姓名后再提交。");
        form.elements.namedItem("name").focus();
        return;
      }

      if (!trimmedEmail) {
        showMessage("error", "请填写邮箱地址。");
        form.elements.namedItem("email").focus();
        return;
      }

      if (!isValidEmail(trimmedEmail)) {
        showMessage("error", "邮箱格式不正确，请检查后重试（例如 name@example.com）。");
        form.elements.namedItem("email").focus();
        return;
      }

      if (!interest) {
        showMessage("error", "请选择一项您最感兴趣的敦煌主题。");
        return;
      }

      if (!trimmedMessage || trimmedMessage.length < 5) {
        showMessage("error", "留言内容请至少填写 5 个字。");
        form.elements.namedItem("message").focus();
        return;
      }

      if (!agrees.length) {
        showMessage("error", "请至少勾选一项了解渠道（或勾选「同意展示留言」）。");
        return;
      }

      // 模拟提交成功（不接入真实后端）
      const phoneTip = phone.trim() ? "，我们也会留意您留下的联系电话" : "";
      showMessage(
        "success",
        "感谢 " + trimmedName + " 的留言！内容已在本地校验通过（演示模式，未发送至服务器）" + phoneTip + "。愿飞天护佑，丝路常新。"
      );
      form.reset();
    });

    form.addEventListener("reset", function () {
      if (msgBox) {
        msgBox.className = "form-message";
        msgBox.textContent = "";
      }
    });
  }

  /* ---------- 回到顶部按钮 ---------- */
  function initBackTop() {
    const btn = document.getElementById("backTop");
    if (!btn) return;

    window.addEventListener("scroll", function () {
      if (window.scrollY > 420) {
        btn.classList.add("show");
      } else {
        btn.classList.remove("show");
      }
    });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 卡片键盘可访问：Enter 激活链接卡片 ---------- */
  function initCardInteraction() {
    document.querySelectorAll(".card-link").forEach(function (link) {
      link.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          link.click();
        }
      });
    });
  }

  /* ---------- gallery：堆叠卡片悬停散开 + 点击升起 ---------- */
  function initCardStack() {
    const stack = document.getElementById("caveStack");
    if (!stack) return;

    const cards = stack.querySelectorAll(".stack-card");

    function clearActive() {
      stack.classList.remove("has-active");
      cards.forEach(function (card) {
        card.classList.remove("is-active");
      });
    }

    cards.forEach(function (card) {
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");

      function activate() {
        const wasActive = card.classList.contains("is-active");
        clearActive();
        if (!wasActive) {
          card.classList.add("is-active");
          stack.classList.add("has-active");
          stack.classList.add("is-open");
        }
      }

      card.addEventListener("click", function (e) {
        e.stopPropagation();
        activate();
      });

      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });

    // 触控设备：点一下堆叠区域先展开
    stack.addEventListener("click", function () {
      stack.classList.add("is-open");
    });

    // 点空白处取消选中
    document.addEventListener("click", function (e) {
      if (!stack.contains(e.target)) {
        clearActive();
        stack.classList.remove("is-open");
      }
    });

    stack.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        clearActive();
      }
    });
  }

  /* ---------- 首页九色鹿：随滚动平滑淡入淡出 ---------- */
  function initFloatDeer() {
    const deer = document.getElementById("floatDeer");
    if (!deer) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;

    function smootherstep(t) {
      return t * t * t * (t * (t * 6 - 15) + 10);
    }

    function update() {
      ticking = false;
      const fadeDistance = Math.max(window.innerHeight * 0.9, 480);
      const raw = Math.min(Math.max(window.scrollY / fadeDistance, 0), 1);
      const progress = smootherstep(raw);
      const opacity = 1 - progress;
      const shiftY = progress * 36;
      const shiftX = progress * -18;

      if (reduceMotion) {
        deer.style.opacity = opacity < 0.2 ? "0" : "1";
        deer.style.transform = "none";
        deer.style.visibility = opacity < 0.2 ? "hidden" : "visible";
        return;
      }

      deer.style.opacity = opacity.toFixed(3);
      deer.style.transform =
        "translate3d(" + shiftX.toFixed(2) + "px, " + shiftY.toFixed(2) + "px, 0)";
      deer.style.visibility = opacity < 0.02 ? "hidden" : "visible";
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  /* ---------- 启动 ---------- */
  onReady(function () {
    highlightNav();
    initHeroCarousel();
    initScrollReveal();
    initCounters();
    initContactForm();
    initBackTop();
    initCardInteraction();
    initCardStack();
    initFloatDeer();
  });
})();
