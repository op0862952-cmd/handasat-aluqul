window.HC_ADMIN = (() => {
  "use strict";

  const API_BASE = "/api";
  let adminToken = "";
  let adminData = null;
  let activeTab = "kpis";

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(adminToken ? { "x-admin-token": adminToken } : {}),
      },
      body: JSON.stringify(body),
    });
    if (res.status === 404) throw new Error("LOCAL_NO_API");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "تعذر تنفيذ العملية");
    return data;
  }

  function render(root, ctx) {
    if (!adminToken || !adminData) {
      root.innerHTML = `
        <section class="glass-panel anim-in" style="max-width:440px;margin:30px auto;text-align:center;">
          <h2 class="section-title">لوحة التحكم الإدارية</h2>
          <p class="section-sub">خاصة بمقدمة الورشة: ${esc(ctx.config.presenterName)}</p>
          <div class="field" style="text-align:right;margin-bottom:14px;">
            <label for="admPass">كلمة المرور الإدارية</label>
            <input id="admPass" type="password" placeholder="أدخلي كلمة مرور الإدارة" />
          </div>
          <button id="admLoginBtn" class="btn btn-gold" style="width:100%;" type="button">تسجيل الدخول الآمن</button>
        </section>`;

      document.getElementById("admLoginBtn").addEventListener("click", async () => {
        const pass = document.getElementById("admPass").value;
        if (!pass) return ctx.toast("أدخلي كلمة المرور");
        try {
          const data = await apiPost("/admin/login", { password: pass });
          adminToken = data.token;
          adminData = data;
          render(root, ctx);
        } catch (err) {
          // Local static preview fallback (without Netlify Functions)
          if (err.message === "LOCAL_NO_API" || err.message === "Failed to fetch" || err.message.includes("Unexpected token")) {
            if (pass !== "Abeer@2030") {
              ctx.toast("كلمة المرور غير صحيحة");
              return;
            }
            adminToken = "local-preview";
            const parts = ctx.participant ? [ctx.participant] : [];
            adminData = {
              config: ctx.config,
              participants: parts,
              pledges: ctx.localPledges || [],
              surveys: ctx.localSurveys || [],
              certs: ctx.participant?.certificate ? [ctx.participant.certificate] : [],
              evidences: ctx.evidences || [],
              audit: [],
              kpis: {
                totalRegistered: parts.length,
                startedCount: parts.filter((p) => p.preTest || p.completedStations?.length).length,
                completedCount: parts.filter((p) => (p.completedStations?.length || 0) >= 8).length,
                incompleteCount: parts.filter((p) => (p.completedStations?.length || 0) < 8).length,
                avgProgress: parts.length ? Math.round(((parts[0].completedStations?.length || 0) / 8) * 100) : 0,
                avgPre: parts[0]?.preTest?.percent || 0,
                avgPost: parts[0]?.postTest?.percent || 0,
                avgImprove: parts[0]?.postTest && parts[0]?.preTest ? parts[0].postTest.percent - parts[0].preTest.percent : 0,
                bothCount: parts.filter((p) => p.preTest && p.postTest).length,
                certsCount: parts.filter((p) => p.certificate).length,
                avgSurvey: 0,
                surveysCount: 0,
                activitiesCount: 0,
                pledgesCount: (ctx.localPledges || []).length,
              },
            };
            render(root, ctx);
            return;
          }
          ctx.toast(err.message);
        }
      });
      return;
    }

    const tabs = [
      ["kpis", "المؤشرات"],
      ["participants", "المشاركات"],
      ["activities", "الأنشطة والأثر"],
      ["quizzes", "الاختبارات"],
      ["surveys", "الاستبيانات"],
      ["certs", "الشهادات"],
      ["reports", "التقارير"],
      ["share", "مشاركة الورشة"],
      ["settings", "المحتوى والموعد"],
      ["evidences", "الشواهد والنسخ"],
    ];

    root.innerHTML = `
      <section class="glass-panel anim-in">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div>
            <h2 class="section-title" style="margin:0;">لوحة تحكم الورشة — ${esc(adminData.config.presenterName)}</h2>
            <small style="color:var(--gray-muted);">${esc(adminData.config.schoolName)}</small>
          </div>
          <div style="display:flex;gap:8px;">
            <button id="admRefreshBtn" class="btn btn-outline" type="button">تحديث البيانات</button>
            <button id="admLogoutBtn" class="btn btn-danger" type="button">خروج</button>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px;border-bottom:1px solid rgba(212,175,103,0.22);padding-bottom:12px;">
          ${tabs.map(([id, lbl]) => `<button class="nav-btn ${activeTab === id ? "active" : ""}" data-atab="${id}" type="button">${lbl}</button>`).join("")}
        </div>
        <div id="admPane"></div>
      </section>`;

    document.getElementById("admLogoutBtn").addEventListener("click", () => {
      adminToken = "";
      adminData = null;
      render(root, ctx);
    });
    document.getElementById("admRefreshBtn").addEventListener("click", async () => {
      ctx.toast("أعيدي فتح التبويب أو الدخول لتحديث الجلسة");
      renderTab(document.getElementById("admPane"), ctx);
    });
    root.querySelectorAll("[data-atab]").forEach((b) => {
      b.addEventListener("click", () => {
        activeTab = b.dataset.atab;
        render(root, ctx);
      });
    });

    renderTab(document.getElementById("admPane"), ctx);
  }

  function renderTab(pane, ctx) {
    const k = adminData.kpis || {};
    const cfg = adminData.config;

    if (activeTab === "kpis") {
      const cards = [
        ["إجمالي المسجلات", k.totalRegistered || 0],
        ["عدد من بدأن الورشة", k.startedCount || 0],
        ["عدد من أكملن الورشة", k.completedCount || 0],
        ["لم يكملن الورشة", k.incompleteCount || 0],
        ["نسبة الإنجاز العامة", `${k.avgProgress || 0}%`],
        ["متوسط القياس القبلي", `${k.avgPre || 0}%`],
        ["متوسط القياس البعدي", `${k.avgPost || 0}%`],
        ["متوسط فرق التحسن", `${k.avgImprove >= 0 ? "+" : ""}${k.avgImprove || 0} نقطة`],
        ["الشهادات الصادرة", k.certsCount || 0],
        ["متوسط تقييم الورشة", `${k.avgSurvey || 0} / 5`],
        ["الأنشطة المكتملة", k.activitiesCount || 0],
        ["البصمات الإبداعية", k.pledgesCount || 0],
      ];
      pane.innerHTML = `
        <div class="hero-indicators" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));">
          ${cards.map(([t, v]) => `<div class="ind-card"><strong>${v}</strong><span>${t}</span></div>`).join("")}
        </div>
        <div class="light-panel" style="margin-top:18px;">
          <h3>سجل العمليات الإدارية</h3>
          <ul style="padding-right:20px;margin-top:8px;">
            ${(adminData.audit || []).slice(0, 10).map((a) => `<li><strong>${esc(a.action)}:</strong> ${esc(a.details)} (${new Date(a.ts).toLocaleString("ar-SA")})</li>`).join("") || "<li>لا توجد عمليات مسجلة بعد.</li>"}
          </ul>
        </div>`;
      return;
    }

    if (activeTab === "participants") {
      pane.innerHTML = `
        <div class="light-panel">
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
            <input id="pSearch" type="text" placeholder="ابحثي بالاسم أو المدرسة..." style="max-width:280px;"/>
            <select id="pFilter" style="max-width:200px;">
              <option value="all">جميع الحالات</option>
              <option value="done">المكملات (100%)</option>
              <option value="prog">قيد التنفيذ</option>
            </select>
            <button id="pCsvBtn" class="btn btn-purple" type="button">تصدير Excel / CSV</button>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:0.84rem;" id="pTable">
              <thead><tr style="background:#e2e8f0;text-align:right;">
                <th style="padding:8px;">#</th><th style="padding:8px;">الاسم الثلاثي</th><th style="padding:8px;">المدرسة</th>
                <th style="padding:8px;">التخصص</th><th style="padding:8px;">الإنجاز</th><th style="padding:8px;">قبلي</th>
                <th style="padding:8px;">بعدي</th><th style="padding:8px;">التحسن</th><th style="padding:8px;">الشهادة</th><th style="padding:8px;">إجراء</th>
              </tr></thead>
              <tbody id="pTbody"></tbody>
            </table>
          </div>
        </div>`;

      const drawRows = () => {
        const q = (document.getElementById("pSearch").value || "").trim().toLowerCase();
        const f = document.getElementById("pFilter").value;
        const list = (adminData.participants || []).filter((p) => {
          const pct = Math.round(((p.completedStations?.length || 0) / 8) * 100);
          if (f === "done" && pct < 100) return false;
          if (f === "prog" && pct >= 100) return false;
          if (q && !`${p.fullName} ${p.school}`.toLowerCase().includes(q)) return false;
          return true;
        });
        document.getElementById("pTbody").innerHTML = list.length
          ? list.map((p, i) => {
              const pct = Math.round(((p.completedStations?.length || 0) / 8) * 100);
              const imp = p.preTest && p.postTest ? `${p.postTest.percent - p.preTest.percent}%` : "-";
              return `
                <tr style="border-bottom:1px solid #cbd5e1;">
                  <td style="padding:8px;">${i + 1}</td>
                  <td style="padding:8px;"><strong>${esc(p.fullName)}</strong><br/><small>${esc(p.code)}</small></td>
                  <td style="padding:8px;">${esc(p.school)}</td>
                  <td style="padding:8px;">${esc(p.specialty)}</td>
                  <td style="padding:8px;">${pct}%</td>
                  <td style="padding:8px;">${p.preTest ? p.preTest.percent + "%" : "-"}</td>
                  <td style="padding:8px;">${p.postTest ? p.postTest.percent + "%" : "-"}</td>
                  <td style="padding:8px;">${imp}</td>
                  <td style="padding:8px;">${p.certificate?.certNumber || "لا"}</td>
                  <td style="padding:8px;">
                    <button class="btn btn-light-outline" style="padding:4px 8px;font-size:0.75rem;" data-p-del="${esc(p.code)}" type="button">حذف</button>
                  </td>
                </tr>`;
            }).join("")
          : `<tr><td colspan="10" style="padding:16px;text-align:center;">لا توجد مشاركات مطابقة.</td></tr>`;

        document.querySelectorAll("[data-p-del]").forEach((b) => {
          b.addEventListener("click", async () => {
            try {
              await apiPost("/admin/participant", { code: b.dataset.pDel, action: "delete" });
              adminData.participants = adminData.participants.filter((x) => x.code !== b.dataset.pDel);
              drawRows();
              ctx.toast("تم حذف المشاركة ✓");
            } catch (e) {
              ctx.toast(e.message);
            }
          });
        });
      };
      drawRows();
      document.getElementById("pSearch").addEventListener("input", drawRows);
      document.getElementById("pFilter").addEventListener("change", drawRows);
      document.getElementById("pCsvBtn").addEventListener("click", () => window.HC_EXPORT.exportCSV(adminData));
      return;
    }

    if (activeTab === "activities") {
      const pledges = adminData.pledges || [];
      pane.innerHTML = `
        <div class="light-panel">
          <h3>إدارة البصمات الإبداعية (جدار الأثر)</h3>
          ${pledges.length ? pledges.map((pl) => `
            <div style="border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div><strong>${esc(pl.fullName)}</strong> ${pl.anonymous ? "(يفضّل بدون اسم)" : ""}<p>${esc(pl.text)}</p></div>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-purple" data-pl-app="${esc(pl.id)}" data-next="${!pl.approved}" type="button">${pl.approved ? "إخفاء" : "اعتماد للنشر"}</button>
                <button class="btn btn-light-outline" data-pl-del="${esc(pl.id)}" type="button">حذف</button>
              </div>
            </div>`).join("") : "<p>لا توجد بصمات مرسلة بعد.</p>"}
          <h3 style="margin-top:20px;">مخرجات المشاركات في المحطات</h3>
          ${(adminData.participants || []).map((p) => {
            const a = p.activities || {};
            return `<div style="border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-top:8px;">
              <strong>${esc(p.fullName)}</strong>
              <p style="font-size:0.86rem;">ماذا لو: ${esc(a.st2WhatIf?.answer || "-")} | صندوق الأفكار: ${esc(a.st4MysteryBox?.answer || "-")} | سكامبر: ${esc(a.st5Scamper?.answer || "-")} | الحصة الإبداعية: ${esc(a.st7LessonPlan?.title || "-")}</p>
            </div>`;
          }).join("") || "<p>لا توجد أنشطة مسجلة بعد.</p>"}
        </div>`;

      pane.querySelectorAll("[data-pl-app]").forEach((b) => {
        b.addEventListener("click", async () => {
          await apiPost("/admin/pledge", { id: b.dataset.plApp, approved: b.dataset.next === "true" });
          const target = adminData.pledges.find((x) => x.id === b.dataset.plApp);
          if (target) target.approved = b.dataset.next === "true";
          ctx.reloadPublic();
          renderTab(pane, ctx);
          ctx.toast("تم تحديث حالة البصمة ✓");
        });
      });
      pane.querySelectorAll("[data-pl-del]").forEach((b) => {
        b.addEventListener("click", async () => {
          await apiPost("/admin/pledge", { id: b.dataset.plDel, action: "delete" });
          adminData.pledges = adminData.pledges.filter((x) => x.id !== b.dataset.plDel);
          ctx.reloadPublic();
          renderTab(pane, ctx);
          ctx.toast("تم حذف البصمة ✓");
        });
      });
      return;
    }

    if (activeTab === "quizzes") {
      const qs = cfg.preQuestions || [];
      const parts = adminData.participants || [];
      pane.innerHTML = `
        <div class="light-panel">
          <h3>تحليل نتائج الأسئلة (القياس القبلي — الإصدار ${cfg.quizVersion || 1})</h3>
          <p style="font-size:0.86rem;margin-bottom:10px;">تعديل الأسئلة ينشئ إصدارًا جديدًا تلقائيًا مع الاحتفاظ بنتائج الإصدارات السابقة.</p>
          ${qs.map((q, idx) => {
            let right = 0, wrong = 0;
            parts.forEach((p) => {
              const r = p.preTest?.itemResults?.[q.id];
              if (r) { if (r.correct) right++; else wrong++; }
            });
            return `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:8px;">
              <strong>${idx + 1}. ${esc(q.q)}</strong>
              <div style="font-size:0.8rem;color:#475569;">صحيحة: ${right} | خاطئة: ${wrong}</div>
            </div>`;
          }).join("")}
        </div>`;
      return;
    }

    if (activeTab === "surveys") {
      const surveys = adminData.surveys || [];
      pane.innerHTML = `
        <div class="light-panel">
          <h3>نتائج استبيان تقييم الورشة (${surveys.length} استجابة)</h3>
          ${window.HC_DATA.surveyAxes.map((ax, i) => {
            const vals = surveys.map((s) => Number(s.ratings?.[`ax${i}`] || 0)).filter(Boolean);
            const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : "0.00";
            return `<div style="margin-bottom:8px;"><strong>${ax}:</strong> ${avg} / 5 <div style="height:8px;background:#e2e8f0;border-radius:999px;"><div style="height:100%;width:${(avg / 5) * 100}%;background:#6336A6;border-radius:999px;"></div></div></div>`;
          }).join("")}
          <h4 style="margin-top:16px;">المقترحات والأفكار الملهمة:</h4>
          <ul style="padding-right:20px;">${surveys.map((s) => `<li><strong>${esc(s.fullName)}:</strong> ${esc(s.mostInspiring)} — ${esc(s.suggestions)}</li>`).join("") || "<li>لا توجد مقترحات بعد.</li>"}</ul>
        </div>`;
      return;
    }

    if (activeTab === "certs") {
      const certs = adminData.certs || [];
      pane.innerHTML = `
        <div class="light-panel">
          <h3>إدارة الشهادات والتوقيعات المعتمدة</h3>
          <div class="form-grid" style="margin-bottom:16px;">
            <div class="field"><label>رفع شعار وزارة التعليم الرسمي</label><input id="upMoe" type="file" accept="image/*"/></div>
            <div class="field"><label>رفع توقيع عبير صالح السناني (PNG)</label><input id="upSigP" type="file" accept="image/*"/></div>
            <div class="field"><label>رفع توقيع المديرة سلوى العرفي (PNG)</label><input id="upSigM" type="file" accept="image/*"/></div>
            <div class="field" style="justify-content:flex-end;"><button id="saveLogosBtn" class="btn btn-purple" type="button">حفظ الشعار والتوقيعات</button></div>
          </div>
          ${certs.length ? certs.map((c) => `
            <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div><strong>${esc(c.fullName)}</strong> — ${esc(c.certNumber)} (${c.revoked ? "ملغاة" : "سارية"})</div>
              <button class="btn btn-light-outline" data-c-rev="${esc(c.certNumber)}" data-next="${!c.revoked}" type="button">${c.revoked ? "إعادة تفعيل" : "إلغاء الشهادة"}</button>
            </div>`).join("") : "<p>لم تصدر شهادات بعد.</p>"}
        </div>`;

      const toB64 = (f) => new Promise((r) => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(f); });
      document.getElementById("saveLogosBtn").addEventListener("click", async () => {
        const body = {};
        const f1 = document.getElementById("upMoe").files[0];
        const f2 = document.getElementById("upSigP").files[0];
        const f3 = document.getElementById("upSigM").files[0];
        if (f1) body.moeLogoData = await toB64(f1);
        if (f2) body.presenterSigData = await toB64(f2);
        if (f3) body.principalSigData = await toB64(f3);
        const res = await apiPost("/admin/config", body);
        adminData.config = res.config;
        ctx.reloadPublic();
        ctx.toast("تم حفظ الشعار والتوقيعات المعتمدة ✓");
      });

      pane.querySelectorAll("[data-c-rev]").forEach((b) => {
        b.addEventListener("click", async () => {
          await apiPost("/admin/cert", { certNumber: b.dataset.cRev, revoked: b.dataset.next === "true" });
          const c = adminData.certs.find((x) => x.certNumber === b.dataset.cRev);
          if (c) c.revoked = b.dataset.next === "true";
          renderTab(pane, ctx);
          ctx.toast("تم تحديث حالة الشهادة ✓");
        });
      });
      return;
    }

    if (activeTab === "reports") {
      pane.innerHTML = `
        <div class="light-panel">
          <h3>التقارير الإحصائية التلقائية (A4 PDF)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:14px;">
            <button class="btn btn-purple" data-rep="exec" type="button">١. تقرير تنفيذ الورشة</button>
            <button class="btn btn-purple" data-rep="impact" type="button">٢. تقرير قياس الأثر</button>
            <button class="btn btn-purple" data-rep="attendance" type="button">٣. تقرير الحضور والإنجاز</button>
            <button class="btn btn-purple" data-rep="survey" type="button">٤. تقرير تقييم الورشة</button>
            <button class="btn btn-purple" data-rep="outputs" type="button">٥. تقرير المخرجات الإبداعية</button>
            <button class="btn btn-gold" id="repCsvBtn" type="button">تصدير Excel / CSV</button>
          </div>
        </div>`;
      pane.querySelectorAll("[data-rep]").forEach((b) => b.addEventListener("click", () => window.HC_EXPORT.openReportPDF(b.dataset.rep, adminData)));
      document.getElementById("repCsvBtn").addEventListener("click", () => window.HC_EXPORT.exportCSV(adminData));
      return;
    }

    if (activeTab === "share") {
      const liveUrl = location.origin + location.pathname;
      const qrPng = window.HC_EXPORT.QR.toDataURL(liveUrl, 260);
      const qrSvg = window.HC_EXPORT.QR.toSVG(liveUrl, 260);
      pane.innerHTML = `
        <div class="light-panel">
          <h3>مشاركة الورشة والباركود والإعلانات الإلكترونية</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">
            <input id="shareUrlBox" type="text" readonly value="${esc(liveUrl)}" style="max-width:400px;"/>
            <button id="copyLiveBtn" class="btn btn-purple" type="button">نسخ الرابط</button>
            <a href="https://wa.me/?text=${encodeURIComponent(`يسرنا دعوتكن للمشاركة في ورشة «${cfg.workshopTitle}» — إعداد وتقديم: ${cfg.presenterName}\n${liveUrl}`)}" target="_blank" rel="noopener" class="btn btn-gold">مشاركة عبر الواتساب</a>
          </div>
          <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin:16px 0;">
            <img src="${qrPng}" alt="QR الموقع" style="width:150px;border:1px solid #cbd5e1;border-radius:12px;"/>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="${qrPng}" download="qr-handasat-aluqul.png" class="btn btn-light-outline">تحميل QR (PNG)</a>
              <button id="dlQrSvg" class="btn btn-light-outline" type="button">تحميل QR (SVG)</button>
            </div>
          </div>
          <h4>الإعلان الإلكتروني للورشة (3 مقاسات):</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;">
            <button class="btn btn-purple" data-poster="vertical" type="button">إعلان عمودي 1080×1920</button>
            <button class="btn btn-purple" data-poster="square" type="button">إعلان مربع 1080×1080</button>
            <button class="btn btn-purple" data-poster="a4" type="button">إعلان A4 للطباعة</button>
            <button id="dlPosterPng" class="btn btn-gold hidden" type="button">تحميل الإعلان PNG</button>
          </div>
          <canvas id="posterCanvas" style="max-width:340px;width:100%;border-radius:14px;border:1px solid #cbd5e1;display:block;"></canvas>
        </div>`;

      document.getElementById("copyLiveBtn").addEventListener("click", () => {
        navigator.clipboard?.writeText(liveUrl);
        ctx.toast("تم نسخ الرابط المباشر ✓");
      });
      document.getElementById("dlQrSvg").addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([qrSvg], { type: "image/svg+xml" }));
        a.download = "qr-handasat-aluqul.svg";
        a.click();
      });
      pane.querySelectorAll("[data-poster]").forEach((b) => {
        b.addEventListener("click", async () => {
          const c = document.getElementById("posterCanvas");
          await window.HC_EXPORT.renderPoster(c, b.dataset.poster, cfg);
          const dl = document.getElementById("dlPosterPng");
          dl.classList.remove("hidden");
          dl.onclick = () => {
            const a = document.createElement("a");
            a.download = `poster-${b.dataset.poster}.png`;
            a.href = c.toDataURL("image/png");
            a.click();
          };
        });
      });
      return;
    }

    if (activeTab === "settings") {
      pane.innerHTML = `
        <div class="light-panel">
          <h3>إدارة بيانات الورشة والموعد والشهادة</h3>
          <div class="form-grid" style="margin-top:12px;">
            <div class="field"><label>عنوان الورشة</label><input id="sTitle" type="text" value="${esc(cfg.workshopTitle)}"/></div>
            <div class="field"><label>المدرسة</label><input id="sSchool" type="text" value="${esc(cfg.schoolName)}"/></div>
            <div class="field"><label>مقدمة الورشة</label><input id="sPres" type="text" value="${esc(cfg.presenterName)}"/></div>
            <div class="field"><label>مديرة المدرسة</label><input id="sPrin" type="text" value="${esc(cfg.principalName)}"/></div>
            <div class="field"><label>تاريخ التنفيذ الفعلي</label><input id="sDate" type="text" placeholder="مثال: ١٤٤٨/٠٥/٢٠ هـ" value="${esc(cfg.workshopDate || "")}"/></div>
            <div class="field"><label>وقت الورشة</label><input id="sTime" type="text" placeholder="مثال: ١٠:٠٠ صباحاً" value="${esc(cfg.workshopTime || "")}"/></div>
            <div class="field"><label>المدة (بالدقائق)</label><input id="sDur" type="number" value="${cfg.durationMinutes || 60}"/></div>
            <div class="field"><label>الحد الأدنى لدرجة الشهادة (%)</label><input id="sMin" type="number" min="0" max="100" value="${cfg.minScoreRequired || 0}"/></div>
            <div class="field full"><label>إعلان أو تنبيه يظهر في الصفحة الرئيسية</label><input id="sAnn" type="text" value="${esc(cfg.announcement || "")}"/></div>
            <div class="field full"><label>تغيير كلمة مرور الإدارة (اختياري)</label><input id="sNewPass" type="password" placeholder="اتركيه فارغاً للإبقاء على الحالية"/></div>
            <div class="field full"><button id="saveCfgBtn" class="btn btn-purple" type="button">حفظ جميع التغييرات</button></div>
          </div>
        </div>`;

      document.getElementById("saveCfgBtn").addEventListener("click", async () => {
        const res = await apiPost("/admin/config", {
          newPassword: document.getElementById("sNewPass").value.trim() || undefined,
          config: {
            workshopTitle: document.getElementById("sTitle").value.trim(),
            schoolName: document.getElementById("sSchool").value.trim(),
            presenterName: document.getElementById("sPres").value.trim(),
            principalName: document.getElementById("sPrin").value.trim(),
            workshopDate: document.getElementById("sDate").value.trim(),
            workshopTime: document.getElementById("sTime").value.trim(),
            durationMinutes: Number(document.getElementById("sDur").value) || 60,
            minScoreRequired: Number(document.getElementById("sMin").value) || 0,
            announcement: document.getElementById("sAnn").value.trim(),
          },
        });
        adminData.config = res.config;
        ctx.reloadPublic();
        ctx.toast("تم حفظ الإعدادات ✓");
      });
      return;
    }

    if (activeTab === "evidences") {
      pane.innerHTML = `
        <div class="light-panel">
          <h3>إدارة الشواهد والنسخ الاحتياطي</h3>
          <div class="form-grid" style="margin:12px 0;">
            <div class="field"><label>عنوان الشاهد</label><input id="evTitle" type="text" placeholder="لقطة تنفيذ / نموذج عمل"/></div>
            <div class="field"><label>رابط أو ملف</label><input id="evFile" type="file" accept="image/*,.pdf"/></div>
            <div class="field full"><label><input id="evPub" type="checkbox"/> إتاحة النشر للزوار</label></div>
            <div class="field full"><button id="addEvBtn" class="btn btn-purple" type="button">حفظ الشاهد</button></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid #cbd5e1;">
            <button id="bkpBtn" class="btn btn-gold" type="button">تحميل نسخة احتياطية كاملة (JSON)</button>
            <button id="resetTestBtn" class="btn btn-light-outline" style="color:#dc2626;border-color:#dc2626;" type="button">تصفير جميع البيانات التجريبية</button>
          </div>
        </div>`;

      document.getElementById("addEvBtn").addEventListener("click", async () => {
        const f = document.getElementById("evFile").files[0];
        let fileData = "";
        if (f) fileData = await new Promise((r) => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(f); });
        await apiPost("/admin/evidence", { title: document.getElementById("evTitle").value.trim(), fileData, isPublic: document.getElementById("evPub").checked });
        ctx.toast("تم حفظ الشاهد ✓");
      });
      document.getElementById("bkpBtn").addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(adminData, null, 2)], { type: "application/json" }));
        a.download = "backup-handasat-aluqul.json";
        a.click();
      });
      document.getElementById("resetTestBtn").addEventListener("click", async () => {
        await apiPost("/admin/reset-test", {});
        adminData.participants = [];
        adminData.pledges = [];
        adminData.surveys = [];
        adminData.certs = [];
        ctx.toast("تم تصفير جميع البيانات التجريبية إلى الصفر ✓");
        render(root, ctx);
      });
    }
  }

  return { render };
})();
