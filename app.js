(() => {
  "use strict";

  const API_BASE = "/api";
  const SESSION_KEY = "hc_session_v1";
  const FALLBACK_STORE_KEY = "hc_fallback_db_v1";

  const D = window.HC_DATA;
  const EXP = window.HC_EXPORT;
  const LIB = window.HC_LIBRARY;

  let state = {
    view: "home",
    station: 1,
    config: {
      workshopTitle: D.official.title,
      subtitle: D.official.subtitle,
      presenterName: D.official.presenter,
      principalName: D.official.principal,
      schoolName: D.official.school,
      durationMinutes: 60,
      workshopDate: "",
      workshopTime: "",
      announcement: "",
      minScoreRequired: 0,
      moeLogoUrl: "",
      presenterSigUrl: "",
      principalSigUrl: "",
      preQuestions: [
        { id: "pre1", q: "ما المقصود بالتفكير الإبداعي؟", opts: ["حفظ المعلومات.", "إنتاج أفكار جديدة ومفيدة.", "تكرار الحلول السابقة.", "اتباع التعليمات فقط."], ans: 1 },
        { id: "pre2", q: "القدرة على إنتاج أكبر عدد من الأفكار تسمى:", opts: ["الأصالة.", "الطلاقة.", "المرونة.", "التذكر."], ans: 1 },
        { id: "pre3", q: "من معوقات التفكير الإبداعي:", opts: ["تشجيع التساؤل.", "تقبل الأفكار المختلفة.", "الخوف من الخطأ.", "تنوع الأنشطة."], ans: 2 },
        { id: "pre4", q: "القدرة على تغيير طريقة التفكير وتقديم حلول متنوعة تسمى:", opts: ["المرونة.", "الحفظ.", "الطلاقة.", "التلقين."], ans: 0 },
        { id: "pre5", q: "أي الممارسات التالية تنمي الإبداع؟", opts: ["الاعتماد على التلقين.", "استخدام الأسئلة المفتوحة.", "رفض الإجابات المختلفة.", "تكرار الأنشطة نفسها."], ans: 1 },
        { id: "pre6", q: "القبعة الخضراء في استراتيجية قبعات التفكير الست ترمز إلى:", opts: ["المشاعر.", "المعلومات.", "الإبداع.", "المخاطر."], ans: 2 },
        { id: "pre7", q: "تهدف استراتيجية سكامبر إلى:", opts: ["حفظ المعلومات.", "تطوير الأفكار وإعادة ابتكارها.", "تقليل المشاركة.", "زيادة الواجبات."], ans: 1 },
        { id: "pre8", q: "تتميز البيئة الصفية الإبداعية بأنها:", opts: ["تمنع التجربة.", "ترفض الأخطاء.", "تشجع التساؤل والتجريب.", "تعتمد على الإجابات المغلقة فقط."], ans: 2 },
        { id: "pre9", q: "يمكن توظيف الذكاء الاصطناعي في:", opts: ["ابتكار الأنشطة التعليمية مع مراجعتها.", "إلغاء دور المعلمة.", "إلغاء التفكير البشري.", "اعتماد المعلومات دون تحقق."], ans: 0 },
        { id: "pre10", q: "الأصالة في التفكير تعني:", opts: ["تكرار الأفكار.", "إنتاج أفكار غير مألوفة ومناسبة.", "حفظ المعلومات.", "تقليد الآخرين."], ans: 1 },
      ],
      postQuestions: [
        { id: "post1", q: "أي المواقف التالية يعبر عن التفكير الإبداعي؟", opts: ["تكرار الإجابات السابقة.", "حفظ تعريف دون فهم.", "ابتكار حلول جديدة ومناسبة لمشكلة صفية.", "الالتزام بطريقة واحدة دائمًا."], ans: 2 },
        { id: "post2", q: "طلبت المعلمة من الطالبات اقتراح أكبر عدد من الحلول لمشكلة واحدة. ما المهارة المستهدفة؟", opts: ["الأصالة.", "الطلاقة.", "المرونة.", "التذكر."], ans: 1 },
        { id: "post3", q: "أي المواقف التالية يمثل عائقًا أمام الإبداع؟", opts: ["تشجيع المحاولات.", "تقبل اختلاف الأفكار.", "توفير أنشطة متنوعة.", "السخرية من الإجابات غير المألوفة."], ans: 3 },
        { id: "post4", q: "قدمت طالبة عدة طرق مختلفة لحل المسألة نفسها. ما المهارة التي أظهرتها؟", opts: ["المرونة.", "الحفظ.", "التقليد.", "التلقين."], ans: 0 },
        { id: "post5", q: "أي الأسئلة التالية ينمي التفكير الإبداعي؟", opts: ["ما عنوان الدرس؟", "كم عدد صفحات الكتاب؟", "ما الطرق المختلفة التي يمكن استخدامها لحل المشكلة؟", "ما الكلمة المكتوبة على السبورة؟"], ans: 2 },
        { id: "post6", q: "أي قبعة تساعد الطالبات على ابتكار بدائل وحلول جديدة؟", opts: ["البيضاء.", "السوداء.", "الحمراء.", "الخضراء."], ans: 3 },
        { id: "post7", q: "دمج نشاطين تعليميين لإنتاج نشاط جديد يمثل أي عنصر من استراتيجية سكامبر؟", opts: ["الحذف.", "الدمج.", "الاستبدال.", "العكس."], ans: 1 },
        { id: "post8", q: "ما الممارسة التي تعزز البيئة الصفية الإبداعية؟", opts: ["رفض المحاولات غير الناجحة.", "الاعتماد الدائم على التلقين.", "تشجيع التجريب وتقبل تنوع الأفكار.", "منع الطالبات من طرح الأسئلة."], ans: 2 },
        { id: "post9", q: "ما الإجراء الصحيح عند استخدام الذكاء الاصطناعي لإعداد نشاط تعليمي؟", opts: ["اعتماد المحتوى دون مراجعة.", "إدخال البيانات الشخصية للطالبات.", "إلغاء دور المعلمة.", "مراجعة المحتوى والتحقق من دقته ومناسبته."], ans: 3 },
        { id: "post10", q: "ابتكرت طالبة وسيلة تعليمية جديدة وغير مألوفة ومناسبة للدرس. ما المهارة التي استخدمتها؟", opts: ["الأصالة.", "الحفظ.", "التقليد.", "التذكر."], ans: 0 },
      ],
    },
    pledges: [],
    evidences: [],
    participant: null,
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function saveSession() {
    try {
      if (state.participant) localStorage.setItem(SESSION_KEY, JSON.stringify(state.participant));
    } catch {}
  }

  function loadLocalSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) state.participant = JSON.parse(raw);
    } catch {}
  }

  function updateHUD() {
    const p = state.participant;
    const hud = $("#progressHud");
    if (!p) {
      hud.classList.add("hidden");
      return;
    }
    hud.classList.remove("hidden");
    const doneCount = p.completedStations?.length || 0;
    const pct = Math.round((doneCount / 8) * 100);
    $("#hudName").textContent = p.fullName;
    $("#hudCode").textContent = p.code;
    $("#hudStations").textContent = `${doneCount} / 8`;
    $("#hudPoints").textContent = `${p.points || 0} / 100`;
    $("#hudBadges").textContent = `${p.badges?.length || 0} / 8`;
    $("#hudCurrent").textContent = D.stations[Math.min(7, doneCount)].title;
    $("#hudBarFill").style.width = `${pct}%`;
    $("#hudPct").textContent = `${pct}%`;
    saveSession();
  }

  function celebrateBadge(badgeId) {
    const b = D.badges.find((x) => x.id === badgeId);
    if (!b) return;
    $("#badgeModalBody").innerHTML = `
      <div style="margin:12px auto;">${D.badgeSVG(b, true)}</div>
      <h3 style="color:var(--gold-bright);margin:8px 0;">شارة «${esc(b.name)}»</h3>
      <p>أحسنتِ! أُضيفت الشارة تلقائياً إلى ملف رحلتكِ الإبداعية.</p>
      <button class="btn btn-gold" style="margin-top:14px;" onclick="document.getElementById('badgeModal').classList.add('hidden')" type="button">متابعة الرحلة</button>
    `;
    $("#badgeModal").classList.remove("hidden");
  }

  async function syncProgress(activitiesPatch = {}, completeStation = null) {
    const p = state.participant;
    if (!p) return;
    const prevBadges = new Set(p.badges || []);
    p.activities = { ...(p.activities || {}), ...activitiesPatch };
    if (completeStation && !p.completedStations.includes(completeStation)) {
      p.completedStations.push(completeStation);
      p.completedStations.sort((a, b) => a - b);
    }

    try {
      const res = await fetch(`${API_BASE}/participant/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: p.code, activities: activitiesPatch, completeStation }),
      });
      if (!res.ok) throw new Error("NO_API");
      const d = await res.json();
      state.participant = d.participant;
    } catch {
      // Local points & badges fallback
      p.points = Math.min(100, p.completedStations.length * 10 + 12);
      const bMap = ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8"];
      p.badges = bMap.filter((_, idx) => p.completedStations.includes(idx + 1));
    }

    updateHUD();
    const newBadge = (state.participant.badges || []).find((b) => !prevBadges.has(b));
    if (newBadge) celebrateBadge(newBadge);
  }

  function navigate(view, stationNum = null) {
    state.view = view;
    if (stationNum) state.station = stationNum;
    $$("[data-nav]").forEach((b) => b.classList.toggle("active", b.dataset.nav === view));
    const root = $("#appView");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (view === "home") renderHome(root);
    else if (view === "register") renderRegister(root);
    else if (view === "about") renderAbout(root);
    else if (view === "objectives") renderObjectives(root);
    else if (view === "map") renderMap(root);
    else if (view === "station") renderStation(root, state.station);
    else if (view === "library") renderLibrary(root);
    else if (view === "impact") renderImpact(root);
    else if (view === "portfolio") renderPortfolio(root);
    else if (view === "finale") renderFinale(root);
    else if (view === "verify") renderVerify(root);
    else if (view === "admin") window.HC_ADMIN.render(root, {
      config: state.config,
      participant: state.participant,
      localPledges: state.pledges,
      evidences: state.evidences,
      toast,
      reloadPublic: () => loadBootstrap(false),
    });
  }

  // ==================== 1. HOME ====================
  function renderHome(root) {
    const c = state.config;
    root.innerHTML = `
      <section class="hero-card anim-in">
        <img src="assets/hero-brain.jpg" alt="دماغ بشري ثلاثي الأبعاد مضيء" class="hero-bg-img" />
        <div class="hero-scrim"></div>
        <canvas id="heroParticles" aria-hidden="true"></canvas>

        <div class="hero-text">
          <span class="hero-kicker">${esc(c.schoolName)}</span>
          <h1 class="hero-h1">${esc(c.workshopTitle)}</h1>
          <p class="hero-sub">«${esc(c.subtitle)}»</p>
          <p class="hero-quote">«العقول المبدعة لا تنتظر المستقبل، بل تصنعه»</p>
          <p class="hero-welcome">
            مرحبًا بكِ في رحلة استثنائية نعيد فيها هندسة التفكير، ونكتشف معًا كيف تتحول الأفكار البسيطة إلى تجارب تعليمية ملهمة، وكيف تستطيع المعلمة أن تصنع بيئة صفية تنبض بالإبداع والابتكار.
          </p>
          ${c.announcement ? `<div style="margin-top:12px;padding:10px 14px;background:rgba(212,175,103,0.16);border:1px solid var(--gold);border-radius:12px;color:var(--gold-bright);">${esc(c.announcement)}</div>` : ""}

          <div class="hero-credits">
            <div class="credit-pill"><span>إعداد وتقديم</span><strong>${esc(c.presenterName)}</strong></div>
            <div class="credit-pill"><span>مديرة المدرسة</span><strong>${esc(c.principalName)}</strong></div>
            <div class="credit-pill"><span>الفئة المستهدفة</span><strong>المعلمات · ${c.durationMinutes || 60} دقيقة</strong></div>
          </div>

          <div class="hero-actions">
            <button id="heroStartBtn" class="btn btn-gold" type="button">ابدئي رحلتك الإبداعية ←</button>
            <button class="btn btn-purple" data-go="about" type="button">اكتشفي محتوى الورشة</button>
            <button id="watchIntroBtn" class="btn btn-outline" type="button">شاهدي العرض التعريفي المتحرك</button>
          </div>
        </div>

        <div class="hero-visual">
          <div class="floating-brain-frame">
            <img src="assets/guide-welcome.jpg" alt="المرشدة الافتراضية لورشة هندسة العقول المبدعة" />
          </div>
          <small style="color:var(--purple-light);text-align:center;">المرشدة الافتراضية ترافقكِ خلال المحطات الثماني</small>
        </div>
      </section>

      <div class="hero-indicators">
        <div class="ind-card"><strong>8 محطات</strong><span>رحلة تدريبية متدرجة</span></div>
        <div class="ind-card"><strong>${c.durationMinutes || 60} دقيقة</strong><span>مع وقت إضافي مرن</span></div>
        <div class="ind-card"><strong>ألعاب وتحديات</strong><span>عجلة، قبعات، سكامبر</span></div>
        <div class="ind-card"><strong>قياس قبلي وبعدي</strong><span>تحليل حقيقي للأثر</span></div>
        <div class="ind-card"><strong>شهادة إلكترونية</strong><span>تلقائية مع رمز QR</span></div>
      </div>

      <section style="margin-top:34px;">
        <h2 class="section-title">نظرة على المحطات التدريبية الثماني</h2>
        <p class="section-sub">تفتح كل محطة تدريجيًا عند إتمام متطلبات المحطة السابقة</p>
        <div class="stations-preview-grid">
          ${D.stations.map((s) => `
            <article class="station-node">
              <img src="${s.img}" alt="${esc(s.title)}" loading="lazy" />
              <div class="station-node-body">
                <div>
                  <span class="station-meta">المحطة ${s.id} · ${s.mins} دقائق</span>
                  <h4>${esc(s.title)}</h4>
                  <p style="font-size:0.82rem;color:var(--gray-muted);margin-top:4px;">${esc(s.desc)}</p>
                </div>
              </div>
            </article>`).join("")}
        </div>
      </section>
    `;

    root.querySelector("#heroStartBtn").addEventListener("click", () => {
      navigate(state.participant ? "map" : "register");
    });
    root.querySelector("[data-go='about']").addEventListener("click", () => navigate("about"));
    root.querySelector("#watchIntroBtn").addEventListener("click", openIntroStoryboard);
    startParticles();
  }

  function startParticles() {
    const canvas = document.getElementById("heroParticles");
    if (!canvas || document.body.classList.contains("reduce-motion")) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const pts = Array.from({ length: 24 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.8,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
    }));
    const tick = () => {
      if (!document.getElementById("heroParticles")) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(244, 217, 150, 0.55)";
      pts.forEach((p) => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width;
        p.y = (p.y + p.vy + canvas.height) % canvas.height;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function openIntroStoryboard() {
    const modal = $("#introVideoModal");
    const body = $("#introModalBody");
    const scenes = D.introStoryboard.scenes;
    let idx = 0;

    const renderScene = () => {
      const s = scenes[idx];
      body.innerHTML = `
        <div style="text-align:center;">
          <p style="font-size:0.8rem;color:var(--purple-light);margin-bottom:8px;">عرض تعريفي متحرك (بدون موسيقى) — المشهد ${idx + 1} من ${scenes.length}</p>
          <img src="${s.img}" alt="${esc(s.caption)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:16px;border:1px solid var(--gold);" />
          <h4 style="color:var(--gold-bright);margin-top:12px;">${esc(s.caption)}</h4>
          <p style="background:rgba(11,16,38,0.7);padding:12px;border-radius:12px;margin-top:10px;font-size:0.95rem;">«${esc(D.introStoryboard.narration)}»</p>
          <div style="display:flex;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button id="sbPrev" class="btn btn-outline" type="button">السابق</button>
            <button id="sbNext" class="btn btn-gold" type="button">${idx === scenes.length - 1 ? "إعادة من البداية" : "المشهد التالي"}</button>
            <button id="sbSpeak" class="btn btn-purple" type="button">قراءة النص صوتياً (اختياري)</button>
          </div>
        </div>`;
      body.querySelector("#sbPrev").addEventListener("click", () => { idx = (idx - 1 + scenes.length) % scenes.length; renderScene(); });
      body.querySelector("#sbNext").addEventListener("click", () => { idx = (idx + 1) % scenes.length; renderScene(); });
      body.querySelector("#sbSpeak").addEventListener("click", () => {
        if ("speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(D.introStoryboard.narration);
          u.lang = "ar-SA";
          window.speechSynthesis.speak(u);
        }
      });
    };
    renderScene();
    modal.classList.remove("hidden");
  }

  // ==================== 2. REGISTER & RESUME ====================
  function renderRegister(root) {
    root.innerHTML = `
      <div class="glass-panel anim-in" style="display:grid;grid-template-columns:1fr 1.3fr;gap:24px;align-items:start;">
        <div style="text-align:center;">
          <img src="assets/guide-welcome.jpg" alt="المرشدة الافتراضية" style="width:100%;max-width:280px;border-radius:20px;border:2px solid var(--gold);" />
          <p style="margin-top:12px;color:var(--gold-bright);font-weight:700;">أهلاً بكِ في رحلة هندسة العقول المبدعة!</p>
          <div style="margin-top:18px;padding:14px;background:rgba(11,16,38,0.7);border-radius:14px;border:1px solid var(--glass-border);text-align:right;">
            <strong style="color:var(--purple-light);">هل سجلتِ مسبقاً؟ استكملي تقدمكِ</strong>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <input id="resumeCodeInput" type="text" placeholder="مثال: HC-A1B2C3" class="dark-input" />
              <button id="resumeBtn" class="btn btn-purple" type="button">استئناف</button>
            </div>
          </div>
        </div>

        <form id="regForm" class="light-panel">
          <h2 style="margin-bottom:6px;">تسجيل المشاركة الجديدة</h2>
          <p style="font-size:0.86rem;margin-bottom:16px;">يرجى كتابة الاسم الثلاثي كاملاً لاعتماده تلقائياً في شهادة الإتمام (لا نطلب رقم الهوية أو الجوال).</p>
          <div class="form-grid">
            <div class="field full">
              <label for="rFullName">الاسم الثلاثي للمشاركة *</label>
              <input id="rFullName" type="text" required placeholder="الاسم الأول + الأب + العائلة" />
            </div>
            <div class="field full">
              <label for="rSchool">اسم المدرسة *</label>
              <input id="rSchool" type="text" required value="${esc(state.config.schoolName)}" />
            </div>
            <div class="field">
              <label for="rSpecialty">التخصص *</label>
              <input id="rSpecialty" type="text" required placeholder="مثال: صفوف عليا / رياضيات" />
            </div>
            <div class="field">
              <label for="rJob">المسمى الوظيفي *</label>
              <select id="rJob">
                <option>معلمة</option><option>إدارية</option><option>وكيلة مدرسة</option>
                <option>مديرة مدرسة</option><option>مشرفة تربوية</option><option>أخرى</option>
              </select>
            </div>
            <div class="field full">
              <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;">
                <input id="rConsent" type="checkbox" required style="width:auto;margin-top:5px;" />
                <span>أوافق على استخدام بياناتي المهنية لتوثيق المشاركة وإصدار شهادة الإتمام الإلكترونية.</span>
              </label>
            </div>
            <div class="field full">
              <button class="btn btn-gold" style="width:100%;" type="submit">انطلاق الرحلة ←</button>
            </div>
          </div>
        </form>
      </div>`;

    root.querySelector("#resumeBtn").addEventListener("click", async () => {
      const code = $("#resumeCodeInput").value.trim().toUpperCase();
      if (!code) return toast("أدخلي رمز الاستئناف");
      try {
        const res = await fetch(`${API_BASE}/participant/resume?code=${encodeURIComponent(code)}`);
        if (!res.headers.get("content-type")?.includes("application/json")) throw new Error("NO_API");
        const d = await res.json();
        if (!res.ok) return toast(d.error || "الرمز غير موجود");
        state.participant = d.participant;
        updateHUD();
        toast(`مرحبًا بعودتكِ أستاذة ${state.participant.fullName}!`);
        navigate("map");
      } catch {
        toast("تعذر الاتصال بقاعدة البيانات");
      }
    });

    root.querySelector("#regForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fullName = $("#rFullName").value.trim().replace(/\s+/g, " ");
      if (fullName.split(" ").length < 3) return toast("يرجى إدخال الاسم الثلاثي كاملاً");

      const payload = {
        fullName,
        school: $("#rSchool").value.trim(),
        specialty: $("#rSpecialty").value.trim(),
        jobTitle: $("#rJob").value,
        consent: $("#rConsent").checked,
      };

      try {
        const res = await fetch(`${API_BASE}/participant/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status === 404) throw new Error("NO_API");
        const d = await res.json();
        if (!res.ok) return toast(d.error || "تعذر التسجيل");
        state.participant = d.participant;
      } catch (err) {
        if (err.message !== "NO_API" && !String(err).includes("fetch")) return toast("تعذر التسجيل");
        // Local static fallback
        state.participant = {
          code: `HC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          ...payload,
          registeredAt: new Date().toISOString(),
          completedStations: [],
          points: 0,
          badges: [],
          preTest: null,
          postTest: null,
          surveyDone: false,
          activities: {},
          certificate: null,
        };
      }

      updateHUD();
      toast(`مرحبًا بكِ أستاذة ${state.participant.fullName}، أنتِ على موعد مع رحلة مختلفة نحو عالم الإبداع والابتكار (رمز الاستئناف: ${state.participant.code})`);
      navigate("map");
    });
  }

  // ==================== 3. ABOUT & OBJECTIVES ====================
  function renderAbout(root) {
    root.innerHTML = `
      <section class="light-panel anim-in">
        <h2>لماذا هندسة العقول المبدعة؟</h2>
        <p style="margin-top:10px;font-size:1.05rem;">
          في عالم تتسارع فيه التغيرات وتتجدد فيه المعرفة، لم يعد التعليم القائم على نقل المعلومات وحده كافيًا؛ بل أصبحت الحاجة ملحة إلى بناء عقول قادرة على التفكير والاستكشاف والابتكار وحل المشكلات. ومن هنا تأتي ورشة هندسة العقول المبدعة لتقدم للمعلمات تجربة تدريبية تفاعلية تساعدهن على تطوير ممارساتهن التعليمية، وتحويل البيئة الصفية إلى مساحة خصبة للأفكار والإبداع والتجريب.
        </p>
        <div class="form-grid" style="margin-top:20px;">
          <div class="quiz-card"><h4>الرؤية</h4><p>${esc(D.vision)}</p></div>
          <div class="quiz-card"><h4>الرسالة</h4><p>${esc(D.mission)}</p></div>
        </div>
        <div style="margin-top:18px;display:flex;gap:10px;">
          <button class="btn btn-purple" data-go="objectives" type="button">استعراض الأهداف والمخرجات</button>
          <button class="btn btn-gold" data-go="start" type="button">ابدئي الرحلة الآن</button>
        </div>
      </section>`;
    root.querySelector("[data-go='objectives']").addEventListener("click", () => navigate("objectives"));
    root.querySelector("[data-go='start']").addEventListener("click", () => navigate(state.participant ? "map" : "register"));
  }

  function renderObjectives(root) {
    root.innerHTML = `
      <section class="anim-in">
        <h2 class="section-title">أهداف الورشة والمخرجات المتوقعة</h2>
        <p class="section-sub">إعداد وتقديم: ${esc(state.config.presenterName)} · ${esc(state.config.schoolName)}</p>
        <div class="light-panel">
          <h3>أهداف الورشة الثمانية</h3>
          <div class="flip-grid" style="margin:14px 0 24px;">
            ${D.objectives.map((o, i) => `<div class="quiz-card" style="margin:0;"><strong style="color:var(--purple-royal);">الهدف ${i + 1}</strong><p>${esc(o)}</p></div>`).join("")}
          </div>
          <h3>المخرجات المتوقعة</h3>
          <div class="flip-grid" style="margin-top:14px;">
            ${D.outcomes.map((o, i) => `<div class="quiz-card" style="margin:0;border-right:4px solid var(--gold);"><strong style="color:#92400e;">المخرج ${i + 1}</strong><p>${esc(o)}</p></div>`).join("")}
          </div>
        </div>
      </section>`;
  }

  // ==================== 4. TRAINING MAP (8 STATIONS) ====================
  function renderMap(root) {
    if (!state.participant) return navigate("register");
    const done = state.participant.completedStations || [];
    root.innerHTML = `
      <section class="anim-in">
        <div class="guide-box">
          <img src="assets/guide-explain.jpg" alt="المرشدة الافتراضية" />
          <div class="guide-bubble">
            <strong>المرشدة الافتراضية</strong>
            <p>أهلاً بكِ أستاذة ${esc(state.participant.fullName)}! اختاري المحطة المتاحة للانطلاق؛ ويمكنكِ الرجوع إلى أي محطة مكتملة في أي وقت.</p>
          </div>
        </div>
        <h2 class="section-title">خريطة الرحلة التدريبية (60 دقيقة · 8 محطات)</h2>
        <div class="stations-preview-grid" style="margin-top:16px;">
          ${D.stations.map((s) => {
            const isDone = done.includes(s.id);
            const isAvail = isDone || s.id === 1 || done.includes(s.id - 1);
            const cls = isDone ? "completed" : isAvail ? "available" : "locked";
            return `
              <article class="station-node ${cls}">
                <img src="${s.img}" alt="${esc(s.title)}" />
                <div class="station-node-body">
                  <div>
                    <span class="station-meta">المحطة ${s.id} · ${s.mins} دقائق · ${isDone ? "مكتملة ✓" : isAvail ? "متاحة الآن" : "مغلقة 🔒"}</span>
                    <h4>${esc(s.title)}</h4>
                    <p style="font-size:0.82rem;color:var(--gray-muted);margin-top:4px;">${esc(s.desc)}</p>
                  </div>
                  <button class="btn ${isDone ? "btn-outline" : isAvail ? "btn-gold" : "btn-outline"}" ${!isAvail ? "disabled" : ""} data-enter-st="${s.id}" type="button">
                    ${isDone ? "مراجعة المحطة" : isAvail ? "دخول المحطة" : `أتمّي المحطة ${s.id - 1} أولاً`}
                  </button>
                </div>
              </article>`;
          }).join("")}
        </div>
      </section>`;

    root.querySelectorAll("[data-enter-st]").forEach((b) => {
      b.addEventListener("click", () => navigate("station", Number(b.dataset.enterSt)));
    });
  }

  // ==================== 5. INDIVIDUAL STATIONS 1..8 ====================
  function renderStation(root, n) {
    if (!state.participant) return navigate("register");
    const st = D.stations[n - 1];
    const header = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <button class="btn btn-outline" id="backToMap" type="button">→ العودة إلى الخريطة</button>
        <span style="color:var(--gold-bright);font-weight:800;">المحطة ${st.id} من 8 · الزمن المقترح: ${st.mins} دقائق</span>
      </div>
      <div class="glass-panel" style="margin-bottom:18px;display:grid;grid-template-columns:240px 1fr;gap:18px;align-items:center;">
        <img src="${st.img}" alt="${esc(st.title)}" style="width:100%;border-radius:14px;border:1px solid var(--gold);" />
        <div>
          <h2 class="section-title">${esc(st.title)}</h2>
          <p>${esc(st.desc)}</p>
        </div>
      </div>`;

    root.innerHTML = `<div class="anim-in">${header}<div id="stBody"></div></div>`;
    $("#backToMap").addEventListener("click", () => navigate("map"));
    const body = $("#stBody");

    if (n === 1) renderSt1(body);
    else if (n === 2) renderSt2(body);
    else if (n === 3) renderSt3(body);
    else if (n === 4) renderSt4(body);
    else if (n === 5) renderSt5(body);
    else if (n === 6) renderSt6(body);
    else if (n === 7) renderSt7(body);
    else if (n === 8) renderSt8(body);
  }

  function renderQuizUI(container, qs, onSubmit, prevResult = null, revealAnswers = false) {
    if (prevResult && !revealAnswers) {
      container.innerHTML = `
        <div class="light-panel">
          <h3>تم إرسال القياس القبلي وحفظ المحاولة الأولى</h3>
          <p>نتيجتكِ في القياس القبلي: <strong>${prevResult.score} من ${prevResult.total} (${prevResult.percent}%)</strong></p>
          <p style="margin-top:6px;">أحسنتِ، لقد بدأتِ أولى خطواتك نحو التفكير الإبداعي.</p>
          <button class="btn btn-gold" id="goNextSt2" style="margin-top:12px;" type="button">الانتقال إلى المحطة التالية ←</button>
        </div>`;
      container.querySelector("#goNextSt2")?.addEventListener("click", () => navigate("station", 2));
      return;
    }

    // Shuffle options deterministically per render while preserving original index
    const shuffled = qs.map((q) => {
      const pairs = q.opts.map((txt, origIdx) => ({ txt, origIdx }));
      for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
      }
      return { ...q, pairs };
    });

    const chosen = {};
    container.innerHTML = `
      <div class="light-panel">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <strong>الأسئلة المجاب عنها: <span id="qCount">0</span> / ${qs.length}</strong>
        </div>
        ${shuffled.map((q, qi) => `
          <div class="quiz-card">
            <strong>${qi + 1}. ${esc(q.q)}</strong>
            ${q.pairs.map((opt) => `
              <label class="quiz-opt" data-q="${esc(q.id)}" data-orig="${opt.origIdx}">
                <input type="radio" name="q_${esc(q.id)}" value="${opt.origIdx}" style="width:auto;" />
                <span>${esc(opt.txt)}</span>
              </label>`).join("")}
          </div>`).join("")}
        <button id="submitQuizBtn" class="btn btn-gold" style="width:100%;" type="button">إرسال الاختبار</button>
      </div>`;

    container.querySelectorAll(".quiz-opt").forEach((lbl) => {
      lbl.addEventListener("click", () => {
        const qid = lbl.dataset.q;
        chosen[qid] = Number(lbl.dataset.orig);
        container.querySelectorAll(`[data-q="${qid}"]`).forEach((x) => x.classList.remove("selected"));
        lbl.classList.add("selected");
        $("#qCount").textContent = Object.keys(chosen).length;
      });
    });

    container.querySelector("#submitQuizBtn").addEventListener("click", () => {
      if (Object.keys(chosen).length < qs.length) return toast("يرجى الإجابة عن جميع الأسئلة العشرة أولاً");
      onSubmit(chosen);
    });
  }

  function renderSt1(body) {
    const p = state.participant;
    body.innerHTML = `
      <div class="guide-box"><img src="assets/guide-welcome.jpg" alt="المرشدة"/><div class="guide-bubble"><strong>بوابة الانطلاق — القياس القبلي</strong><p>قبل أن نبدأ رحلة الإبداع، دعينا نكتشف معًا ما نمتلكه من معرفة ومهارات، لنتمكن من قياس أثر هذه الرحلة في نهاية الورشة.</p></div></div>
      <div id="preTestBox"></div>`;
    renderQuizUI($("#preTestBox"), state.config.preQuestions, async (answers) => {
      try {
        const res = await fetch(`${API_BASE}/participant/pretest`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: p.code, answers }),
        });
        if (res.ok) {
          if (res.status === 404) throw new Error("NO_API");
        const d = await res.json();
          state.participant = d.participant;
        } else throw new Error();
      } catch {
        let score = 0;
        state.config.preQuestions.forEach((q) => { if (answers[q.id] === q.ans) score++; });
        p.preTest = { score, total: 10, percent: score * 10 };
        await syncProgress({}, 1);
      }
      updateHUD();
      celebrateBadge("b1");
      toast("أحسنتِ، لقد بدأتِ أولى خطواتك نحو التفكير الإبداعي");
      renderSt1(body);
    }, p.preTest, false);
  }

  function renderSt2(body) {
    const saved = state.participant.activities?.st2WhatIf || {};
    body.innerHTML = `
      <div class="light-panel" style="margin-bottom:18px;">
        <h3>مفهوم التفكير الإبداعي</h3>
        <p>«التفكير الإبداعي هو القدرة على توليد أفكار جديدة ومتنوعة وأصيلة، وإيجاد حلول مناسبة للمشكلات، والنظر إلى المواقف من زوايا مختلفة، بما يسهم في تطوير التعلم وتحسين جودة الممارسات التعليمية».</p>
        <h4 style="margin-top:14px;">أهمية التفكير الإبداعي في التعليم (اضغطي على البطاقات)</h4>
        <div class="flip-grid" style="margin-top:10px;">
          ${D.st2Importance.map((c) => `
            <div class="flip-card" onclick="this.classList.toggle('flipped')">
              <div class="flip-inner">
                <div class="flip-face flip-front"><strong>${esc(c.title)}</strong></div>
                <div class="flip-face flip-back"><p>${esc(c.desc)}</p></div>
              </div>
            </div>`).join("")}
        </div>
      </div>

      <div class="glass-panel">
        <h3 style="color:var(--gold-bright);">نشاط كسر الجليد: ماذا لو؟</h3>
        <p style="margin-bottom:12px;">اختاري إحدى البطاقات ثم اكتبي فكرتكِ:</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
          ${D.st2WhatIf.map((q) => `<button class="btn ${saved.prompt === q ? "btn-gold" : "btn-outline"} whatif-pick" data-wi="${esc(q)}" type="button">${esc(q)}</button>`).join("")}
        </div>
        <div class="field">
          <label for="wiAns">فكرتكِ المختارة: <span id="wiPicked">${esc(saved.prompt || D.st2WhatIf[0])}</span></label>
          <textarea id="wiAns" rows="3" placeholder="اكتبي فكرتكِ الإبداعية هنا...">${esc(saved.answer || "")}</textarea>
        </div>
        <button id="saveWiBtn" class="btn btn-gold" style="margin-top:12px;" type="button">احفظي فكرتك</button>
      </div>`;

    let picked = saved.prompt || D.st2WhatIf[0];
    body.querySelectorAll(".whatif-pick").forEach((b) => {
      b.addEventListener("click", () => {
        picked = b.dataset.wi;
        $("#wiPicked").textContent = picked;
        body.querySelectorAll(".whatif-pick").forEach((x) => x.className = "btn btn-outline whatif-pick");
        b.className = "btn btn-gold whatif-pick";
      });
    });

    $("#saveWiBtn").addEventListener("click", async () => {
      const answer = $("#wiAns").value.trim();
      if (!answer) return toast("اكتبي فكرتكِ أولاً");
      await syncProgress({ st2WhatIf: { prompt: picked, answer } }, 2);
      toast("كل فكرة عظيمة بدأت بسؤال غير تقليدي");
    });
  }

  function renderSt3(body) {
    let showCreative = false;
    let sortedCount = 0;
    const cards = [...D.st3SortCards];

    body.innerHTML = `
      <div class="glass-panel" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <h3 style="color:var(--gold-bright);">المشهد المقارن: التفكير التقليدي مقابل الإبداعي</h3>
          <button id="toggleSceneBtn" class="btn btn-purple" type="button">التبديل إلى المشهد الإبداعي</button>
        </div>
        <div id="sceneBox" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center;"></div>
      </div>

      <div class="glass-panel" style="margin-bottom:18px;">
        <h3 style="color:var(--gold-bright);">معوقات التفكير الإبداعي الستة (اضغطي على الحاجز)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:12px;">
          ${D.st3Barriers.map((b, i) => `
            <div class="barrier-wall" style="cursor:pointer;" onclick="this.querySelector('.b-sol').classList.toggle('hidden')">
              <strong>${i + 1}. ${esc(b.title)}</strong>
              <p class="b-sol hidden" style="font-size:0.84rem;color:var(--gold-bright);margin-top:6px;">المشكلة: ${esc(b.problem)}<br/>الحل: ${esc(b.solution)}</p>
            </div>`).join("")}
        </div>
      </div>

      <div class="light-panel">
        <h3>لعبة: اكسري الحواجز (صنّفي الممارسات العشر)</h3>
        <p style="margin-bottom:12px;">صنّفي كل بطاقة إلى «تقليدية» أو «إبداعية» لتحطيم الحواجز (${sortedCount} / ${cards.length}):</p>
        <div id="sortGameBox"></div>
      </div>`;

    const drawScene = () => {
      $("#toggleSceneBtn").textContent = showCreative ? "التبديل إلى المشهد التقليدي" : "التبديل إلى المشهد الإبداعي";
      $("#sceneBox").innerHTML = `
        <img src="${showCreative ? "assets/scene-creative.svg" : "assets/scene-traditional.svg"}" alt="مشهد الفصل" style="width:100%;border-radius:14px;border:1px solid var(--gold);"/>
        <div>
          <h4 style="color:var(--gold-bright);margin-bottom:8px;">${showCreative ? "التفكير الإبداعي" : "التفكير التقليدي"}</h4>
          <ul style="padding-right:20px;">${(showCreative ? D.st3Creative : D.st3Traditional).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>`;
    };
    drawScene();
    $("#toggleSceneBtn").addEventListener("click", () => { showCreative = !showCreative; drawScene(); });

    const drawSort = () => {
      if (sortedCount >= cards.length) {
        $("#sortGameBox").innerHTML = `<p style="color:#059669;font-weight:800;">أحسنتِ! تحطمت جميع الحواجز وفتحتِ المحطة الرابعة!</p>`;
        syncProgress({ st3BarriersDone: true }, 3);
        return;
      }
      const cur = cards[sortedCount];
      $("#sortGameBox").innerHTML = `
        <div class="quiz-card" style="text-align:center;">
          <p style="font-size:1.1rem;font-weight:800;margin-bottom:12px;">«${esc(cur.text)}» (${sortedCount + 1} / ${cards.length})</p>
          <div style="display:flex;justify-content:center;gap:12px;">
            <button id="pickTrad" class="btn btn-light-outline" type="button">ممارسة تقليدية</button>
            <button id="pickCre" class="btn btn-purple" type="button">ممارسة إبداعية</button>
          </div>
          <p id="sortFb" style="margin-top:8px;font-weight:700;"></p>
        </div>`;
      const check = (ans) => {
        if (ans === cur.kind) {
          sortedCount++;
          toast("إجابة صحيحة! تحطّم أحد الحواجز");
          drawSort();
        } else {
          $("#sortFb").textContent = "تلميح: تأملي هل تشجع هذه الممارسة على التساؤل والتنوع أم تقيده؟ حاولي مجددًا.";
        }
      };
      $("#pickTrad").addEventListener("click", () => check("trad"));
      $("#pickCre").addEventListener("click", () => check("cre"));
    };
    drawSort();
  }

  function renderSt4(body) {
    let mIdx = 0;
    let curChallenge = state.participant.activities?.st4MysteryBox?.challenge || "";
    let timerId = null;
    let secs = 60;

    body.innerHTML = `
      <div class="light-panel" style="margin-bottom:18px;">
        <h3>مهارات التفكير الإبداعي الأربع</h3>
        <div class="form-grid" style="margin-top:12px;">
          ${D.st4Skills.map((s) => `<div class="quiz-card" style="margin:0;"><h4 style="color:var(--purple-royal);">${esc(s.name)}</h4><p>${esc(s.def)}</p><small style="color:#92400e;"><strong>مثال:</strong> ${esc(s.ex)}</small></div>`).join("")}
        </div>
        <h4 style="margin-top:18px;">النشاط الأول: اكتشفي المهارة</h4>
        <div id="skillMatchBox" style="margin-top:10px;"></div>
      </div>

      <div class="glass-panel" style="text-align:center;">
        <h3 style="color:var(--gold-bright);">النشاط الثاني: صندوق الأفكار الغامض</h3>
        <div id="mysteryBox" class="mystery-chest ${curChallenge ? "opened" : ""}">
          <strong style="font-size:1.1rem;">${curChallenge ? "تم فتح الصندوق ✨" : "اضغطي لفتح الصندوق"}</strong>
        </div>
        <div id="mysteryArea" class="${curChallenge ? "" : "hidden"}" style="text-align:right;margin-top:12px;">
          <p style="color:var(--gold-bright);font-weight:800;" id="mysteryChallenge">${esc(curChallenge)}</p>
          <div style="display:flex;gap:8px;align-items:center;margin:8px 0;">
            <span>المؤقت الاختياري: <b id="mbTimer">60</b> ث</span>
            <button id="mbToggleT" class="btn btn-outline" style="padding:4px 10px;font-size:0.78rem;" type="button">تشغيل/إيقاف</button>
            <button id="mbPlusT" class="btn btn-outline" style="padding:4px 10px;font-size:0.78rem;" type="button">+30 ث</button>
          </div>
          <textarea id="mbAns" rows="3" placeholder="اكتبي فكرتكِ الإبداعية (تُحفظ كمخرج تدريبي مفتوح)...">${esc(state.participant.activities?.st4MysteryBox?.answer || "")}</textarea>
          <button id="saveMbBtn" class="btn btn-gold" style="margin-top:10px;" type="button">اعتماد الفكرة</button>
        </div>
      </div>`;

    const drawMatch = () => {
      if (mIdx >= D.st4MatchCases.length) {
        $("#skillMatchBox").innerHTML = `<p style="color:#059669;font-weight:800;">أحسنتِ في تمييز المهارات الأربع!</p>`;
        return;
      }
      const c = D.st4MatchCases[mIdx];
      $("#skillMatchBox").innerHTML = `
        <div class="quiz-card">
          <p><strong>الموقف ${mIdx + 1}:</strong> ${esc(c.scenario)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            ${D.st4Skills.map((s) => `<button class="btn btn-light-outline" data-sm="${s.id}" type="button">${esc(s.name)}</button>`).join("")}
          </div>
          <p id="smFb" style="margin-top:8px;font-weight:700;"></p>
        </div>`;
      body.querySelectorAll("[data-sm]").forEach((b) => {
        b.addEventListener("click", () => {
          if (b.dataset.sm === c.ans) {
            toast(c.explain);
            mIdx++;
            drawMatch();
          } else $("#smFb").textContent = "حاولي مجددًا بالرجوع لتعريف كل مهارة.";
        });
      });
    };
    drawMatch();

    $("#mysteryBox").addEventListener("click", () => {
      curChallenge = D.st4MysteryChallenges[Math.floor(Math.random() * D.st4MysteryChallenges.length)];
      $("#mysteryBox").classList.add("opened");
      $("#mysteryChallenge").textContent = curChallenge;
      $("#mysteryArea").classList.remove("hidden");
    });

    $("#mbToggleT").addEventListener("click", () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      else {
        timerId = setInterval(() => {
          if (secs > 0) { secs--; const el = $("#mbTimer"); if (el) el.textContent = secs; else clearInterval(timerId); }
        }, 1000);
      }
    });
    $("#mbPlusT").addEventListener("click", () => { secs += 30; $("#mbTimer").textContent = secs; });

    $("#saveMbBtn").addEventListener("click", async () => {
      const answer = $("#mbAns").value.trim();
      if (!answer) return toast("اكتبي فكرتكِ أولاً");
      await syncProgress({ st4MysteryBox: { challenge: curChallenge, answer } }, 4);
      toast("تم اعتماد الفكرة وحفظها في ملف إنجازكِ ✓");
    });
  }

  function renderSt5(body) {
    const notes = [...(state.participant.activities?.st5Brainstorm || [])];
    let hatChosen = state.participant.activities?.st5SixHats?.hat || "القبعة الخضراء";

    body.innerHTML = `
      <div class="glass-panel" style="margin-bottom:18px;">
        <h3 style="color:var(--gold-bright);">١. العصف الذهني: «كيف نجعل الحصة الدراسية أكثر جاذبية للطالبات؟»</h3>
        <p style="font-size:0.88rem;color:var(--purple-light);">القواعد: ${D.st5BrainstormRules.join(" • ")}</p>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <input id="bsInput" type="text" placeholder="أضيفي فكرة إلى لوحة الملاحظات..." class="dark-input" />
          <button id="bsAddBtn" class="btn btn-gold" type="button">إضافة</button>
        </div>
        <div id="bsBoard" class="sticky-grid"></div>
      </div>

      <div class="light-panel" style="margin-bottom:18px;">
        <h3>٢. استراتيجية سكامبر SCAMPER (اضغطي لقلب البطاقات)</h3>
        <div class="flip-grid" style="margin:12px 0;">
          ${D.st5Scamper.map((c) => `
            <div class="flip-card" onclick="this.classList.toggle('flipped')">
              <div class="flip-inner">
                <div class="flip-face flip-front"><strong style="font-size:1.8rem;">${c.letter}</strong><span>${esc(c.title)}</span></div>
                <div class="flip-face flip-back"><strong>${esc(c.title)}</strong><p>${esc(c.desc)}</p><small>مثال: ${esc(c.ex)}</small></div>
              </div>
            </div>`).join("")}
        </div>
        <div class="field">
          <label for="scamperAns">نشاط سكامبر: اختاري إحدى خطوات سكامبر واكتبي كيف تطوّرين «السبورة أو ورقة العمل التقليدية»:</label>
          <textarea id="scamperAns" rows="2">${esc(state.participant.activities?.st5Scamper?.answer || "")}</textarea>
        </div>
      </div>

      <div class="glass-panel">
        <h3 style="color:var(--gold-bright);">٣. قبعات التفكير الست — مشكلة: «ضعف مشاركة بعض الطالبات أثناء الحصة»</h3>
        <div class="hats-grid" style="margin:14px 0;">
          ${D.st5Hats.map((h) => `
            <button class="hat-btn" data-hat="${esc(h.name)}" style="background:${h.bg};color:${h.fg};" type="button">
              <div>${esc(h.name)}</div>
              <small style="font-weight:400;display:block;">${esc(h.role)}</small>
              <small style="font-weight:700;display:block;margin-top:4px;">${esc(h.q)}</small>
            </button>`).join("")}
        </div>
        <div class="field">
          <label>تطبيقكِ باستخدام (<span id="hatLbl">${esc(hatChosen)}</span>):</label>
          <textarea id="hatAns" rows="2" class="dark-input">${esc(state.participant.activities?.st5SixHats?.answer || "")}</textarea>
        </div>
        <button id="saveSt5Btn" class="btn btn-gold" style="margin-top:12px;" type="button">حفظ تطبيقات المختبر وإتمام المحطة ٥</button>
      </div>`;

    const drawNotes = () => {
      $("#bsBoard").innerHTML = notes.map((n, i) => `<div class="sticky-note">${esc(n)} <button data-rm-n="${i}" style="background:none;border:none;cursor:pointer;font-weight:900;">✕</button></div>`).join("");
      body.querySelectorAll("[data-rm-n]").forEach((b) => b.addEventListener("click", () => { notes.splice(Number(b.dataset.rmN), 1); drawNotes(); }));
    };
    drawNotes();
    $("#bsAddBtn").addEventListener("click", () => {
      const v = $("#bsInput").value.trim();
      if (!v) return;
      notes.push(v);
      $("#bsInput").value = "";
      drawNotes();
    });
    body.querySelectorAll("[data-hat]").forEach((b) => {
      b.addEventListener("click", () => { hatChosen = b.dataset.hat; $("#hatLbl").textContent = hatChosen; });
    });

    $("#saveSt5Btn").addEventListener("click", async () => {
      const scamper = $("#scamperAns").value.trim();
      const hatAns = $("#hatAns").value.trim();
      if (!scamper && !hatAns && !notes.length) return toast("أضيفي تطبيقاً واحداً على الأقل قبل الحفظ");
      await syncProgress({
        st5Brainstorm: notes,
        st5Scamper: { answer: scamper },
        st5SixHats: { hat: hatChosen, answer: hatAns },
      }, 5);
      toast("تم حفظ تطبيقات مختبر الاستراتيجيات ✓");
    });
  }

  function renderSt6(body) {
    const savedPrompts = [...(state.participant.activities?.st6Prompts || [])];
    body.innerHTML = `
      <div class="light-panel" style="margin-bottom:18px;">
        <h3>الذكاء الاصطناعي والتعليم الإبداعي</h3>
        <p>«يساعد الذكاء الاصطناعي المعلمة على توليد أفكار جديدة وتطوير الأنشطة وتنويع أساليب التدريس، لكنه لا يحل محل دورها التربوي والمهني، بل يمثل أداة داعمة للإبداع والتخطيط والابتكار».</p>
        <div class="flip-grid" style="margin-top:12px;">
          ${D.st6Fields.map((f) => `<div class="quiz-card" style="margin:0;"><strong>${esc(f.title)}</strong><p style="font-size:0.84rem;">${esc(f.ex)}</p></div>`).join("")}
        </div>
        <h4 style="margin-top:16px;">ضوابط الاستخدام المسؤول</h4>
        <ul style="padding-right:20px;">${D.st6Rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
      </div>

      <div class="glass-panel" style="margin-bottom:18px;">
        <h3 style="color:var(--gold-bright);">مكتبة الأوامر الذكية الجاهزة</h3>
        <div style="display:grid;gap:10px;margin-top:12px;">
          ${D.st6Prompts.map((pr, i) => `
            <div style="background:rgba(11,16,38,0.75);border:1px solid var(--glass-border);border-radius:12px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <p style="flex:1;font-size:0.88rem;"><strong>الأمر ${i + 1}:</strong> ${esc(pr)}</p>
              <button class="btn btn-outline copy-pr" data-pr="${esc(pr)}" type="button">نسخ الأمر</button>
            </div>`).join("")}
        </div>
      </div>

      <div class="light-panel">
        <h3>أداة بناء الأوامر الذكية (قالب برمجي منظم)</h3>
        <div class="form-grid" style="margin-top:10px;">
          <div class="field"><label>المادة الدراسية</label><input id="pbSubj" type="text" placeholder="مثال: العلوم"/></div>
          <div class="field"><label>الصف</label><input id="pbGrade" type="text" placeholder="مثال: الخامس الابتدائي"/></div>
          <div class="field"><label>عنوان الدرس</label><input id="pbLesson" type="text" placeholder="مثال: دورة الماء"/></div>
          <div class="field"><label>نوع النشاط</label><input id="pbType" type="text" placeholder="مثال: لعبة صفية / قصة"/></div>
          <div class="field"><label>المهارة المستهدفة</label><input id="pbSkill" type="text" placeholder="الطلاقة / المرونة"/></div>
          <div class="field"><label>مدة النشاط والأدوات المتاحة</label><input id="pbTools" type="text" placeholder="10 دقائق · بطاقات ورقية"/></div>
          <div class="field full"><label>تعليمات إضافية</label><input id="pbExtra" type="text" placeholder="مراعاة الفروق الفردية"/></div>
          <div class="field full" style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="pbBuildBtn" class="btn btn-purple" type="button">إنشاء الأمر</button>
            <button id="pbCopyBtn" class="btn btn-light-outline" type="button">نسخ الأمر</button>
            <button id="pbSaveBtn" class="btn btn-gold" type="button">حفظ في ملف إنجازي وإتمام المحطة ٦</button>
          </div>
          <div class="field full"><textarea id="pbOut" rows="3" readonly placeholder="سيظهر الأمر النصي المنظم هنا..."></textarea></div>
        </div>
      </div>`;

    body.querySelectorAll(".copy-pr").forEach((b) => b.addEventListener("click", () => {
      navigator.clipboard?.writeText(b.dataset.pr);
      toast("تم نسخ الأمر الذكي ✓");
    }));

    $("#pbBuildBtn").addEventListener("click", () => {
      const txt = `صمم لي ${$("#pbType").value || "نشاطًا تعليميًا"} لمادة ${$("#pbSubj").value || "المادة"} للصف ${$("#pbGrade").value || "الابتدائي"} حول درس «${$("#pbLesson").value || "الدرس"}»، يستهدف تنمية مهارة ${$("#pbSkill").value || "التفكير الإبداعي"} خلال ${$("#pbTools").value || "10 دقائق"}، مع مراعاة ${$("#pbExtra").value || "الخصوصية ومناسبة الفئة العمرية"}.`;
      $("#pbOut").value = txt;
    });
    $("#pbCopyBtn").addEventListener("click", () => {
      if ($("#pbOut").value) { navigator.clipboard?.writeText($("#pbOut").value); toast("تم نسخ الأمر ✓"); }
    });
    $("#pbSaveBtn").addEventListener("click", async () => {
      if ($("#pbOut").value) savedPrompts.push($("#pbOut").value);
      await syncProgress({ st6Prompts: savedPrompts }, 6);
      toast("تم حفظ الأمر وإتمام المحطة السادسة ✓");
    });
  }

  function renderSt7(body) {
    const p = state.participant;
    const plan = p.activities?.st7LessonPlan || {};
    let wheelRotation = 0;
    let spinning = false;
    let selectedWheelChallenge = p.activities?.st7Wheel?.challenge || "";
    let keysEarned = 0;

    body.innerHTML = `
      <div class="light-panel" style="margin-bottom:18px;">
        <h3>المهمة التطبيقية الرئيسية: تصميم حصتي الإبداعية</h3>
        <p style="background:#f1f5f9;padding:10px;border-radius:10px;margin:8px 0;">
          <strong>الموقف التقليدي:</strong> «دخلت المعلمة الفصل، وشرحت الدرس باستخدام الكتاب والسبورة، ثم طلبت من الطالبات حل التدريبات الموجودة في الكتاب». أعيدي هندسة هذه الحصة:
        </p>
        <form id="lessonForm" class="form-grid">
          <div class="field"><label>المادة الدراسية *</label><input id="lpSubj" type="text" required value="${esc(plan.subject || "")}"/></div>
          <div class="field"><label>الصف الدراسي *</label><input id="lpGrade" type="text" required value="${esc(plan.grade || "")}"/></div>
          <div class="field"><label>عنوان الدرس *</label><input id="lpTitle" type="text" required value="${esc(plan.title || "")}"/></div>
          <div class="field"><label>الهدف التعليمي</label><input id="lpGoal" type="text" value="${esc(plan.goal || "")}"/></div>
          <div class="field"><label>استراتيجية التفكير الإبداعي</label><input id="lpStrat" type="text" value="${esc(plan.strategy || "")}"/></div>
          <div class="field"><label>التمهيد المبتكر</label><input id="lpHook" type="text" value="${esc(plan.hook || "")}"/></div>
          <div class="field full"><label>النشاط التفاعلي المقترح</label><textarea id="lpAct" rows="2">${esc(plan.activity || "")}</textarea></div>
          <div class="field"><label>الأدوات التعليمية</label><input id="lpTools" type="text" value="${esc(plan.tools || "")}"/></div>
          <div class="field"><label>آلية العمل (فردي/جماعي)</label><input id="lpGroup" type="text" value="${esc(plan.grouping || "")}"/></div>
          <div class="field"><label>دور المعلمة</label><input id="lpTRole" type="text" value="${esc(plan.teacherRole || "")}"/></div>
          <div class="field"><label>دور الطالبات</label><input id="lpSRole" type="text" value="${esc(plan.studentRole || "")}"/></div>
          <div class="field"><label>أسئلة التفكير العليا</label><input id="lpHQ" type="text" value="${esc(plan.higherQuestions || "")}"/></div>
          <div class="field"><label>طريقة التقويم والأثر المتوقع</label><input id="lpAss" type="text" value="${esc(plan.assessment || "")}"/></div>
          <div class="field full" style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-gold" type="submit">احفظي تصميم حصتك</button>
            <button id="lpPdfBtn" class="btn btn-purple" type="button">معاينة / تحميل PDF (A4)</button>
          </div>
        </form>
      </div>

      <div class="glass-panel" style="margin-bottom:18px;text-align:center;">
        <h3 style="color:var(--gold-bright);">لعبة عجلة الإبداع (12 تحدياً)</h3>
        <div class="wheel-wrap">
          <div class="wheel-pointer"></div>
          <canvas id="wheelCanvas" width="360" height="360"></canvas>
        </div>
        <button id="spinWheelBtn" class="btn btn-gold" type="button">أديري عجلة الإبداع</button>
        <div id="wheelChallengeBox" class="${selectedWheelChallenge ? "" : "hidden"}" style="margin-top:14px;text-align:right;">
          <p style="color:var(--gold-bright);font-weight:800;">التحدي المختار: <span id="wheelChText">${esc(selectedWheelChallenge)}</span></p>
          <textarea id="wheelAns" rows="2" class="dark-input" placeholder="اكتبي إجابتكِ عن التحدي...">${esc(p.activities?.st7Wheel?.answer || "")}</textarea>
          <button id="saveWheelBtn" class="btn btn-purple" style="margin-top:8px;" type="button">حفظ إجابة التحدي</button>
        </div>
      </div>

      <div class="light-panel">
        <h3>لعبة مفاتيح الإبداع (5 مفاتيح ذهبية)</h3>
        <p>المفاتيح المكتسبة: <strong id="keysCount">0</strong> / 5</p>
        <div id="keysBox" style="margin-top:10px;"></div>
      </div>`;

    const collectPlan = () => ({
      subject: $("#lpSubj").value.trim(), grade: $("#lpGrade").value.trim(), title: $("#lpTitle").value.trim(),
      goal: $("#lpGoal").value.trim(), strategy: $("#lpStrat").value.trim(), hook: $("#lpHook").value.trim(),
      activity: $("#lpAct").value.trim(), tools: $("#lpTools").value.trim(), grouping: $("#lpGroup").value.trim(),
      teacherRole: $("#lpTRole").value.trim(), studentRole: $("#lpSRole").value.trim(), higherQuestions: $("#lpHQ").value.trim(),
      assessment: $("#lpAss").value.trim(), impact: "تحسن تفاعل الطالبات",
    });

    $("#lessonForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await syncProgress({ st7LessonPlan: collectPlan() }, 7);
      toast("تم حفظ تصميم حصتكِ الإبداعية وإتمام المحطة السابعة ✓");
    });
    $("#lpPdfBtn").addEventListener("click", () => EXP.openLessonDesignPDF(collectPlan(), p.fullName, state.config));

    // Draw 12-Sector Wheel accurately
    const wCanvas = $("#wheelCanvas");
    const wCtx = wCanvas.getContext("2d");
    const N = D.st7WheelChallenges.length;
    const slice = (Math.PI * 2) / N;

    const drawWheel = (rot) => {
      wCtx.clearRect(0, 0, 360, 360);
      wCtx.save();
      wCtx.translate(180, 180);
      wCtx.rotate(rot);
      for (let i = 0; i < N; i++) {
        const a0 = i * slice;
        wCtx.beginPath();
        wCtx.moveTo(0, 0);
        wCtx.arc(0, 0, 175, a0, a0 + slice);
        wCtx.closePath();
        wCtx.fillStyle = i % 2 === 0 ? "#141B38" : "#6336A6";
        wCtx.fill();
        wCtx.strokeStyle = "#D4AF67";
        wCtx.lineWidth = 2;
        wCtx.stroke();

        wCtx.save();
        wCtx.rotate(a0 + slice / 2);
        wCtx.fillStyle = "#F4D996";
        wCtx.font = "bold 14px Cairo, sans-serif";
        wCtx.textAlign = "right";
        wCtx.fillText(`${i + 1}`, 152, 5);
        wCtx.restore();
      }
      wCtx.restore();
    };
    drawWheel(0);

    $("#spinWheelBtn").addEventListener("click", () => {
      if (spinning) return;
      spinning = true;
      const targetRot = wheelRotation + Math.PI * 6 + Math.random() * Math.PI * 2;
      const start = performance.now();
      const dur = 3500;
      const startRot = wheelRotation;
      const anim = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const ease = 1 - Math.pow(1 - t, 3);
        wheelRotation = startRot + (targetRot - startRot) * ease;
        drawWheel(wheelRotation);
        if (t < 1) requestAnimationFrame(anim);
        else {
          spinning = false;
          // Top pointer is at -PI/2 radians
          const norm = ((-Math.PI / 2 - wheelRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const idx = Math.floor(norm / slice) % N;
          selectedWheelChallenge = D.st7WheelChallenges[idx];
          $("#wheelChText").textContent = `${idx + 1}. ${selectedWheelChallenge}`;
          $("#wheelChallengeBox").classList.remove("hidden");
        }
      };
      requestAnimationFrame(anim);
    });

    $("#saveWheelBtn").addEventListener("click", async () => {
      await syncProgress({ st7Wheel: { challenge: selectedWheelChallenge, answer: $("#wheelAns").value.trim() } });
      toast("تم حفظ تحدي عجلة الإبداع ✓");
    });

    // Keys Puzzle
    const drawKeys = () => {
      $("#keysCount").textContent = keysEarned;
      if (keysEarned >= D.st7KeysQuiz.length) {
        $("#keysBox").innerHTML = `<p style="color:#059669;font-weight:800;">انفتح صندوق الإنجاز النهائي! جمعتِ جميع المفاتيح الذهبية الخمسة!</p>`;
        syncProgress({ st7KeysDone: true }, 7);
        return;
      }
      const kq = D.st7KeysQuiz[keysEarned];
      $("#keysBox").innerHTML = `
        <div class="quiz-card">
          <p><strong>المفتاح ${keysEarned + 1}:</strong> ${esc(kq.q)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            ${kq.opts.map((o, i) => `<button class="btn btn-light-outline" data-key-opt="${i}" type="button">${esc(o)}</button>`).join("")}
          </div>
        </div>`;
      body.querySelectorAll("[data-key-opt]").forEach((b) => {
        b.addEventListener("click", () => {
          if (Number(b.dataset.keyOpt) === kq.ans) {
            keysEarned++;
            toast("حصلتِ على مفتاح ذهبي!");
            drawKeys();
          } else toast("حاولي مرة أخرى للحصول على المفتاح");
        });
      });
    };
    drawKeys();
  }

  function renderSt8(body) {
    const p = state.participant;
    body.innerHTML = `
      <div id="postTestSection" class="light-panel" style="margin-bottom:18px;"></div>
      <div id="surveySection" class="light-panel" style="margin-bottom:18px;"></div>
      <div id="pledgeSection" class="glass-panel" style="margin-bottom:18px;"></div>
      <div id="certSection" class="light-panel"></div>`;

    // 1. Post Test
    const ptSec = $("#postTestSection");
    if (p.postTest) {
      const preP = p.preTest ? p.preTest.percent : 0;
      const postP = p.postTest.percent;
      const diff = postP - preP;
      const msg =
        diff > 0 ? "أحسنتِ، لقد أظهرت نتائجك تقدمًا في المفاهيم والمهارات التي تناولتها الورشة." :
        diff === 0 ? "رائع، واصلي تطوير مهاراتك من خلال التطبيقات العملية والمصادر التدريبية." :
        "التعلم رحلة مستمرة، يمكنك مراجعة المحطات والاستفادة من الموارد التدريبية لتعزيز فهمك.";
      ptSec.innerHTML = `
        <h3>نتائج القياس القبلي والبعدي</h3>
        <div class="form-grid" style="margin:12px 0;">
          <div class="quiz-card"><strong>القياس القبلي:</strong> ${p.preTest ? `${p.preTest.score}/10 (${preP}%)` : "-"}</div>
          <div class="quiz-card"><strong>القياس البعدي:</strong> ${p.postTest.score}/10 (${postP}%)</div>
        </div>
        <p><strong>فرق التحسن:</strong> ${diff >= 0 ? "+" : ""}${diff} نقطة مئوية — <em>${msg}</em></p>
        <div style="margin-top:10px;">
          <div>قبلي (${preP}%)<div style="height:10px;background:#e2e8f0;border-radius:999px;"><div style="height:100%;width:${preP}%;background:#9561DE;border-radius:999px;"></div></div></div>
          <div style="margin-top:6px;">بعدي (${postP}%)<div style="height:10px;background:#e2e8f0;border-radius:999px;"><div style="height:100%;width:${postP}%;background:#D4AF67;border-radius:999px;"></div></div></div>
        </div>`;
    } else {
      ptSec.innerHTML = `<h3>١. القياس البعدي (10 أسئلة)</h3><div id="postQuizHolder"></div>`;
      renderQuizUI($("#postQuizHolder"), state.config.postQuestions, async (answers) => {
        try {
          const res = await fetch(`${API_BASE}/participant/posttest`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: p.code, answers }),
          });
          if (res.ok) {
            if (res.status === 404) throw new Error("NO_API");
        const d = await res.json();
            state.participant = d.participant;
          } else throw new Error();
        } catch {
          let score = 0;
          state.config.postQuestions.forEach((q) => { if (answers[q.id] === q.ans) score++; });
          p.postTest = { score, total: 10, percent: score * 10 };
          await syncProgress({}, 8);
        }
        updateHUD();
        renderSt8(body);
      });
    }

    // 2. Survey
    const svSec = $("#surveySection");
    if (p.surveyDone) {
      svSec.innerHTML = `<h3>٢. استبيان تقييم الورشة</h3><p style="color:#059669;font-weight:800;">تم استلام تقييمكِ بنجاح ✓</p>`;
    } else {
      svSec.innerHTML = `
        <h3>٢. استبيان تقييم الورشة (تقييم 1 إلى 5 نجوم)</h3>
        <form id="surveyForm">
          ${D.surveyAxes.map((ax, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding:8px 0;">
              <span>${i + 1}. ${esc(ax)}</span>
              <select name="ax${i}" style="width:auto;">
                <option value="5">5 نجوم (ممتاز)</option><option value="4">4 نجوم</option><option value="3">3 نجوم</option><option value="2">نجمتان</option><option value="1">نجمة واحدة</option>
              </select>
            </div>`).join("")}
          <div class="field" style="margin-top:10px;"><label>ما أكثر فكرة ألهمتكِ خلال الورشة؟</label><input id="svInsp" type="text"/></div>
          <div class="field" style="margin-top:8px;"><label>ما الاستراتيجية التي تخططين لتطبيقها داخل الصف؟</label><input id="svStrat" type="text"/></div>
          <div class="field" style="margin-top:8px;"><label>ما مقترحاتكِ لتطوير الورش التدريبية القادمة؟</label><input id="svSug" type="text"/></div>
          <button class="btn btn-purple" style="margin-top:12px;" type="submit">إرسال التقييم</button>
        </form>`;
      $("#surveyForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const ratings = {};
        D.surveyAxes.forEach((_, i) => { ratings[`ax${i}`] = Number(e.target[`ax${i}`].value); });
        try {
          const res = await fetch(`${API_BASE}/participant/survey`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: p.code, ratings, mostInspiring: $("#svInsp").value, plannedStrategy: $("#svStrat").value, suggestions: $("#svSug").value }),
          });
          if (!res.ok) throw new Error("NO_API");
          state.participant = (await res.json()).participant;
        } catch {
          p.surveyDone = true;
        }
        updateHUD();
        toast("شكراً لتقييمكِ القيّم ✓");
        renderSt8(body);
      });
    }

    // 3. Creative Pledge
    $("#pledgeSection").innerHTML = `
      <h3 style="color:var(--gold-bright);">٣. بصمتي الإبداعية تبدأ اليوم</h3>
      <p style="font-size:0.9rem;">اكتبي تعهداً أو فكرة تنوين تطبيقها داخل الصف:</p>
      <textarea id="plText" rows="2" class="dark-input" style="margin-top:8px;" placeholder="مثال: ${esc(D.pledgeExamples[0])}">${esc(p.activities?.pledgeText || "")}</textarea>
      <div style="display:flex;gap:14px;margin:8px 0;flex-wrap:wrap;font-size:0.86rem;">
        <label><input id="plConsent" type="checkbox" checked style="width:auto;"/> الموافقة على النشر في جدار الأثر بعد اعتماد الإدارة</label>
        <label><input id="plAnon" type="checkbox" style="width:auto;"/> نشر البصمة بدون اسم</label>
      </div>
      <button id="sendPledgeBtn" class="btn btn-gold" type="button">أضيفي بصمتك الإبداعية</button>`;
    $("#sendPledgeBtn").addEventListener("click", async () => {
      const text = $("#plText").value.trim();
      if (!text) return toast("اكتبي بصمتكِ أولاً");
      try {
        await fetch(`${API_BASE}/participant/pledge`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: p.code, text, consentPublish: $("#plConsent").checked, anonymous: $("#plAnon").checked }),
        });
      } catch {}
      await syncProgress({ pledgeText: text });
      toast("تم حفظ بصمتكِ الإبداعية ✓");
    });

    // 4. Certificate Generation
    const cSec = $("#certSection");
    cSec.innerHTML = `
      <h3>٤. إصدار شهادة الإتمام الإلكترونية</h3>
      <p style="margin-bottom:12px;">تُصدر الشهادة تلقائيًا بعد إتمام القياس القبلي، والمحطات الثماني، والقياس البعدي، واستبيان التقييم.</p>
      <button id="issueCertBtn" class="btn btn-gold" type="button">${p.certificate ? "عرض / تحميل شهادتي" : "إصدار الشهادة الإلكترونية"}</button>
      <div id="certCanvasWrap" class="hidden" style="margin-top:16px;text-align:center;">
        <canvas id="certCanvas" style="max-width:100%;border-radius:12px;border:2px solid var(--gold);"></canvas>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap;">
          <button id="dlCertPng" class="btn btn-purple" type="button">تحميل الشهادة PNG</button>
          <button id="printCertBtn" class="btn btn-gold" type="button">طباعة / حفظ PDF</button>
          <button id="goFinaleBtn" class="btn btn-light-outline" type="button">الانتقال إلى الصفحة الختامية</button>
        </div>
      </div>`;

    const showCert = async (cert) => {
      $("#certCanvasWrap").classList.remove("hidden");
      const canvas = $("#certCanvas");
      await EXP.renderCertificate(canvas, cert, state.config);
      $("#dlCertPng").onclick = () => {
        const a = document.createElement("a");
        a.download = `شهادة-${cert.certNumber}.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
      };
      $("#printCertBtn").onclick = () => {
        const imgUrl = canvas.toDataURL("image/png");
        window.HC_LIBRARY.openPrintDocument({ title: `شهادة - ${cert.fullName}` }, state.config, `<img src="${imgUrl}" style="width:100%;height:auto;"/>`);
      };
      $("#goFinaleBtn").onclick = () => navigate("finale");
    };

    if (p.certificate) showCert(p.certificate);

    $("#issueCertBtn").addEventListener("click", async () => {
      try {
        const res = await fetch(`${API_BASE}/participant/certificate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: p.code }),
        });
        if (res.status === 404) throw new Error("NO_API");
        const d = await res.json();
        if (!res.ok) return toast(d.error || "لم تستوفِ الشروط بعد");
        state.participant = d.participant;
        updateHUD();
        celebrateBadge("b8");
        await showCert(d.certificate);
      } catch {
        if (!p.preTest || !p.postTest || !p.surveyDone || (p.completedStations?.length || 0) < 8) {
          return toast("أتمّي جميع المحطات والاختبارين والاستبيان أولاً");
        }
        p.certificate = p.certificate || {
          certNumber: `CERT-HC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          fullName: p.fullName,
          schoolName: state.config.schoolName,
          workshopTitle: state.config.workshopTitle,
          hijriDate: new Date().toLocaleDateString("ar-SA-u-ca-islamic"),
          gregDate: new Date().toLocaleDateString("ar-SA"),
        };
        await syncProgress({}, 8);
        await showCert(p.certificate);
      }
    });
  }

  // ==================== 6. LIBRARY, IMPACT, PORTFOLIO, FINALE, VERIFY ====================
  function renderLibrary(root) {
    root.innerHTML = `
      <section class="anim-in">
        <h2 class="section-title">مكتبة الإبداع الرقمية (12 مورداً تدريبياً بصيغة PDF/A4)</h2>
        <p class="section-sub">إعداد وتقديم: ${esc(state.config.presenterName)} · جميع الملفات متاحة للمعاينة والطباعة والحفظ</p>
        <div class="stations-preview-grid">
          ${LIB.docs.map((doc) => `
            <article class="station-node available">
              <img src="${doc.cover}" alt="${esc(doc.title)}" loading="lazy" />
              <div class="station-node-body">
                <div>
                  <span class="station-meta">${esc(doc.badge)}</span>
                  <h4>${esc(doc.title)}</h4>
                  <p style="font-size:0.82rem;color:var(--gray-muted);margin-top:4px;">${esc(doc.desc)}</p>
                </div>
                <button class="btn btn-gold" data-doc-id="${doc.id}" type="button">معاينة / تحميل PDF</button>
              </div>
            </article>`).join("")}
        </div>
        <div class="light-panel" style="margin-top:24px;">
          <h3>المراجع التربوية الموثوقة</h3>
          <ul style="padding-right:20px;margin-top:8px;">
            ${LIB.references.map((r) => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.title)} ↗</a></li>`).join("")}
          </ul>
        </div>
      </section>`;

    root.querySelectorAll("[data-doc-id]").forEach((b) => {
      b.addEventListener("click", () => {
        const doc = LIB.docs.find((x) => x.id === b.dataset.docId);
        if (doc) LIB.openPrintDocument(doc, state.config);
      });
    });
  }

  function renderImpact(root) {
    root.innerHTML = `
      <section class="anim-in">
        <h2 class="section-title">جدار الأثر الإبداعي — بصمتي الإبداعية تبدأ اليوم</h2>
        <p class="section-sub">تُعرض هنا البصمات المعتمدة من الإدارة بعد موافقة صاحباتها على النشر</p>
        <div class="flip-grid">
          ${(state.pledges.length ? state.pledges : D.pledgeExamples.map((t) => ({ text: t, author: "نموذج استرشادي" }))).map((pl) => `
            <div class="glass-panel" style="border-color:var(--gold);">
              <p style="font-size:1rem;color:var(--ivory);">«${esc(pl.text)}»</p>
              <small style="color:var(--gold-bright);display:block;margin-top:10px;">— ${esc(pl.author)}</small>
            </div>`).join("")}
        </div>
      </section>`;
  }

  function renderPortfolio(root) {
    const p = state.participant;
    if (!p) {
      root.innerHTML = `<div class="glass-panel" style="text-align:center;"><h3>لم تسجلي بعد</h3><p>سجلي دخولكِ أولاً لعرض ملف رحلتكِ الإبداعية.</p><button class="btn btn-gold" style="margin-top:12px;" onclick="document.querySelector('[data-nav=map]').click()" type="button">التسجيل أو الاستئناف</button></div>`;
      return;
    }
    const unlocked = new Set(p.badges || []);
    root.innerHTML = `
      <section class="anim-in">
        <div class="glass-panel" style="margin-bottom:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <h2 class="section-title">ملف رحلتي الإبداعية — ${esc(p.fullName)}</h2>
              <p>${esc(p.school)} · ${esc(p.specialty)} · رمز الاستئناف: <strong style="color:var(--gold-bright);">${esc(p.code)}</strong></p>
            </div>
            <button id="dlPortfolioPdf" class="btn btn-gold" type="button">تحميل ملف إنجازي PDF</button>
          </div>
        </div>
        <h3 class="section-title" style="font-size:1.3rem;">شارات الإنجاز الثماني</h3>
        <div class="badges-grid" style="margin-top:12px;">
          ${D.badges.map((b) => `
            <div class="badge-card ${unlocked.has(b.id) ? "" : "locked"}">
              ${D.badgeSVG(b, unlocked.has(b.id))}
              <strong style="display:block;margin-top:6px;">${esc(b.name)}</strong>
            </div>`).join("")}
        </div>
      </section>`;
    $("#dlPortfolioPdf").addEventListener("click", () => EXP.openPortfolioPDF(p, state.config));
  }

  function renderFinale(root) {
    const p = state.participant || { fullName: "المشاركة المبدعة", completedStations: [] };
    const pct = Math.round(((p.completedStations?.length || 0) / 8) * 100);
    root.innerHTML = `
      <section class="glass-panel anim-in" style="text-align:center;padding:36px 24px;">
        <img src="assets/guide-celebrate.jpg" alt="احتفال الإتمام" style="width:200px;height:200px;object-fit:cover;border-radius:50%;border:3px solid var(--gold);margin-bottom:14px;" />
        <h2 class="section-title">تهانينا أستاذة ${esc(p.fullName)}</h2>
        <p style="font-size:1.1rem;max-width:60ch;margin:8px auto;">
          لقد أتممتِ رحلتكِ في <strong>هندسة العقول المبدعة</strong> بنسبة إنجاز <strong>${pct}%</strong>، وأصبحتِ تمتلكين أدوات جديدة لصناعة تجارب تعليمية ملهمة.
        </p>
        <p style="color:var(--gold-bright);font-weight:700;margin:12px 0 22px;">«كوني المعلمة التي لا تكتفي بتعليم العقول، بل تلهمها لتفكر وتبتكر وتصنع المستقبل»</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-gold" data-fn="cert" type="button">تحميل شهادة الإتمام</button>
          <button class="btn btn-purple" data-fn="bag" type="button">تحميل الحقيبة التدريبية</button>
          <button class="btn btn-outline" data-fn="portfolio" type="button">تحميل ملف إنجازي</button>
          <button class="btn btn-outline" data-fn="lib" type="button">مكتبة الإبداع</button>
          <button class="btn btn-outline" data-fn="home" type="button">الصفحة الرئيسية</button>
        </div>
      </section>`;
    root.querySelector("[data-fn='cert']").addEventListener("click", () => navigate("station", 8));
    root.querySelector("[data-fn='bag']").addEventListener("click", () => LIB.openPrintDocument(LIB.docs[0], state.config));
    root.querySelector("[data-fn='portfolio']").addEventListener("click", () => EXP.openPortfolioPDF(p, state.config));
    root.querySelector("[data-fn='lib']").addEventListener("click", () => navigate("library"));
    root.querySelector("[data-fn='home']").addEventListener("click", () => navigate("home"));
  }

  function renderVerify(root, initialCode = "") {
    root.innerHTML = `
      <section class="light-panel anim-in" style="max-width:620px;margin:20px auto;text-align:center;">
        <h2>التحقق من صحة الشهادة الإلكترونية</h2>
        <p style="margin:8px 0 16px;">أدخلي الرقم التسلسلي للشهادة للتحقق من صحتها في السجل الرسمي للورشة.</p>
        <div style="display:flex;gap:8px;margin-bottom:16px;">
          <input id="verCodeInput" type="text" placeholder="مثال: CERT-HC-2026-1234" value="${esc(initialCode)}" />
          <button id="verCheckBtn" class="btn btn-purple" type="button">تحقق</button>
        </div>
        <div id="verOut"></div>
      </section>`;

    const check = async () => {
      const code = $("#verCodeInput").value.trim().toUpperCase();
      if (!code) return;
      try {
        const res = await fetch(`${API_BASE}/verify?code=${encodeURIComponent(code)}`);
        if (!res.headers.get("content-type")?.includes("application/json")) throw new Error("NO_API");
        const d = await res.json();
        if (!res.ok) {
          $("#verOut").innerHTML = `<div class="quiz-card" style="border-color:#dc2626;">${esc(d.error || "الشهادة غير موجودة")}</div>`;
          return;
        }
        $("#verOut").innerHTML = `
          <div class="quiz-card" style="text-align:right;border-color:${d.valid ? "#059669" : "#dc2626"};">
            <strong>الحالة: ${d.valid ? "شهادة صحيحة وسارية ✓" : "شهادة ملغاة ❌"}</strong>
            <p>عنوان الورشة: ${esc(d.workshopTitle)}</p>
            <p>الاسم: ${esc(d.participantName)}</p>
            <p>إعداد وتقديم: ${esc(d.presenterName)} · ${esc(d.schoolName)}</p>
            <p>تاريخ الإصدار: ${esc(d.hijriDate)} (${esc(d.gregDate)})</p>
            <p>الرقم التسلسلي: ${esc(d.certNumber)}</p>
          </div>`;
      } catch {
        $("#verOut").innerHTML = `<div class="quiz-card">تعذر التحقق في الوضع المحلي غير المتصل.</div>`;
      }
    };
    $("#verCheckBtn").addEventListener("click", check);
    if (initialCode) check();
  }

  // ==================== BOOTSTRAP ====================
  async function loadBootstrap(goRoute = true) {
    try {
      const res = await fetch(`${API_BASE}/bootstrap`, { cache: "no-store" });
      if (res.ok) {
        if (res.status === 404) throw new Error("NO_API");
        const d = await res.json();
        state.config = { ...state.config, ...d.config };
        state.pledges = d.pledges || [];
        state.evidences = d.evidences || [];
      }
    } catch {}

    $("#hdrSchool").textContent = state.config.schoolName;
    if (state.config.moeLogoUrl) {
      $("#moeLogoTop").src = state.config.moeLogoUrl;
      $("#moeLogoTop").classList.remove("hidden");
    }
    if (state.config.workshopDate) {
      $("#hdrDateBadge").textContent = `الموعد: ${state.config.workshopDate}`;
      $("#hdrDateBadge").classList.remove("hidden");
    }

    if (goRoute) {
      const verifyCode = new URLSearchParams(location.search).get("verify");
      if (verifyCode) {
        state.view = "verify";
        renderVerify($("#appView"), verifyCode);
      } else {
        navigate("home");
      }
    }
  }

  function init() {
    loadLocalSession();
    updateHUD();

    const splash = $("#splash");
    const hideSplash = () => splash.classList.add("done");
    $("#splashSkip").addEventListener("click", hideSplash);
    setTimeout(hideSplash, 1500);

    $$("[data-nav]").forEach((b) => b.addEventListener("click", () => navigate(b.dataset.nav)));
    $("#toggleMotion").addEventListener("click", () => document.body.classList.toggle("reduce-motion"));
    $("#hudSwitchUser").addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      state.participant = null;
      updateHUD();
      navigate("register");
    });
    $("#openPrivacyBtn").addEventListener("click", () => $("#privacyModal").classList.remove("hidden"));
    $("#closeIntroModal").addEventListener("click", () => {
      $("#introVideoModal").classList.add("hidden");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    });

    loadBootstrap(true);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
