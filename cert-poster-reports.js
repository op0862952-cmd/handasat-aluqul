window.HC_EXPORT = (() => {
  "use strict";

  // ==================== COMPACT PURE-JS QR CODE GENERATOR (BYTE MODE, ECC-L, V1-V8) ====================
  const QR = (() => {
    const EXP = new Uint8Array(512);
    const LOG = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

    const gfMul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

    function rsPoly(ecLen) {
      let poly = [1];
      for (let i = 0; i < ecLen; i++) {
        const next = new Array(poly.length + 1).fill(0);
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], EXP[i]);
        }
        poly = next;
      }
      return poly;
    }

    function rsEncode(data, ecLen) {
      const gen = rsPoly(ecLen);
      const res = new Uint8Array(data.length + ecLen);
      res.set(data);
      for (let i = 0; i < data.length; i++) {
        const coef = res[i];
        if (coef !== 0) {
          for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
        }
      }
      return res.slice(data.length);
    }

    // Version table for ECC-L (1 block for V1-V5, 2 blocks for V6-V8)
    const VER = [
      null,
      { size: 21, total: 26, data: 19, ec: 7, blocks: 1, align: [] },
      { size: 25, total: 44, data: 34, ec: 10, blocks: 1, align: [6, 18] },
      { size: 29, total: 70, data: 55, ec: 15, blocks: 1, align: [6, 22] },
      { size: 33, total: 100, data: 80, ec: 20, blocks: 1, align: [6, 26] },
      { size: 37, total: 134, data: 108, ec: 26, blocks: 1, align: [6, 30] },
      { size: 41, total: 172, data: 136, ec: 18, blocks: 2, align: [6, 34] },
      { size: 45, total: 196, data: 156, ec: 20, blocks: 2, align: [6, 22, 38] },
      { size: 49, total: 242, data: 194, ec: 24, blocks: 2, align: [6, 24, 42] },
    ];

    function makeMatrix(text) {
      const bytes = new TextEncoder().encode(text);
      let v = 1;
      while (v < VER.length && bytes.length + 3 > VER[v].data) v++;
      if (v >= VER.length) v = VER.length - 1;
      const spec = VER[v];
      const N = spec.size;

      // Build data codewords
      const bits = [];
      const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
      pushBits(4, 4); // Byte mode
      pushBits(Math.min(bytes.length, spec.data - 2), 8);
      for (let i = 0; i < Math.min(bytes.length, spec.data - 2); i++) pushBits(bytes[i], 8);
      pushBits(0, 4);
      while (bits.length % 8 !== 0) bits.push(0);
      const dataCw = [];
      for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataCw.push(b);
      }
      const pad = [0xec, 0x11];
      let pi = 0;
      while (dataCw.length < spec.data) { dataCw.push(pad[pi % 2]); pi++; }

      // Split into blocks & compute ECC
      const perBlk = Math.floor(spec.data / spec.blocks);
      const dBlocks = [];
      const eBlocks = [];
      let offset = 0;
      for (let b = 0; b < spec.blocks; b++) {
        const blk = dataCw.slice(offset, offset + perBlk);
        offset += perBlk;
        dBlocks.push(blk);
        eBlocks.push(Array.from(rsEncode(blk, spec.ec)));
      }
      const finalCw = [];
      for (let i = 0; i < perBlk; i++) for (let b = 0; b < spec.blocks; b++) finalCw.push(dBlocks[b][i]);
      for (let i = 0; i < spec.ec; i++) for (let b = 0; b < spec.blocks; b++) finalCw.push(eBlocks[b][i]);

      const allBits = [];
      for (const cw of finalCw) for (let i = 7; i >= 0; i--) allBits.push((cw >> i) & 1);
      while (allBits.length < spec.total * 8 + 7) allBits.push(0);

      // Initialize grid: -1 = empty, 0 = white, 1 = black
      const mat = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
      const resv = Array.from({ length: N }, () => new Uint8Array(N));

      const setMod = (r, c, val, lock = true) => {
        if (r >= 0 && r < N && c >= 0 && c < N) {
          mat[r][c] = val;
          if (lock) resv[r][c] = 1;
        }
      };

      const placeFinder = (r0, c0) => {
        for (let r = -1; r <= 7; r++) {
          for (let c = -1; c <= 7; c++) {
            const on = r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
              (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            setMod(r0 + r, c0 + c, on ? 1 : 0);
          }
        }
      };
      placeFinder(0, 0);
      placeFinder(0, N - 7);
      placeFinder(N - 7, 0);

      // Alignment patterns
      const ap = spec.align;
      for (const ar of ap) {
        for (const ac of ap) {
          if ((ar < 10 && ac < 10) || (ar < 10 && ac > N - 10) || (ar > N - 10 && ac < 10)) continue;
          for (let r = -2; r <= 2; r++) {
            for (let c = -2; c <= 2; c++) {
              setMod(ar + r, ac + c, Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0) ? 1 : 0);
            }
          }
        }
      }

      // Timing & Dark module
      for (let i = 8; i < N - 8; i++) {
        setMod(6, i, i % 2 === 0 ? 1 : 0);
        setMod(i, 6, i % 2 === 0 ? 1 : 0);
      }
      setMod(N - 8, 8, 1);

      // Reserve format info
      for (let i = 0; i < 9; i++) {
        if (mat[8][i] === -1) setMod(8, i, 0);
        if (mat[i][8] === -1) setMod(i, 8, 0);
      }
      for (let i = N - 8; i < N; i++) {
        if (mat[8][i] === -1) setMod(8, i, 0);
        if (mat[i][8] === -1) setMod(i, 8, 0);
      }
      if (v >= 7) {
        for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) {
          setMod(r, N - 11 + c, 0);
          setMod(N - 11 + c, r, 0);
        }
      }

      // Place data bits (mask 0: (r+c)%2 === 0)
      let bi = 0;
      let up = true;
      for (let col = N - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < N; step++) {
          const r = up ? N - 1 - step : step;
          for (const c of [col, col - 1]) {
            if (!resv[r][c]) {
              const bit = bi < allBits.length ? allBits[bi++] : 0;
              mat[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
            }
          }
        }
        up = !up;
      }

      // Format string for ECC-L (01), Mask 0 (000) -> 0b01000 -> BCH = 111011111000100
      const fmt = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
      const coords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
      const coords2 = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
      for (let i = 0; i < 15; i++) {
        mat[coords1[i][0]][coords1[i][1]] = fmt[i];
        mat[coords2[i][0]][coords2[i][1]] = fmt[i];
      }
      return mat;
    }

    function drawToCanvas(ctx, text, x, y, size) {
      const m = makeMatrix(text);
      const n = m.length;
      const pad = 2;
      const cell = size / (n + pad * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = "#0B1026";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (m[r][c] === 1) {
            ctx.fillRect(x + (c + pad) * cell, y + (r + pad) * cell, Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    }

    function toSVG(text, size = 240) {
      const m = makeMatrix(text);
      const n = m.length;
      const total = n + 4;
      let rects = "";
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (m[r][c] === 1) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#0B1026"/>`;
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${size}" height="${size}"><rect width="${total}" height="${total}" fill="#fff"/>${rects}</svg>`;
    }

    function toDataURL(text, size = 260) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      drawToCanvas(c.getContext("2d"), text, 0, 0, size);
      return c.toDataURL("image/png");
    }

    return { drawToCanvas, toSVG, toDataURL };
  })();

  function loadImg(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  // ==================== 1. HIGH-RES CERTIFICATE CANVAS (1754x1240 A4 LANDSCAPE) ====================
  async function renderCertificate(canvas, cert, cfg) {
    canvas.width = 1754;
    canvas.height = 1240;
    const ctx = canvas.getContext("2d");
    const bg = await loadImg("assets/cert-bg.jpg");
    if (bg) {
      ctx.drawImage(bg, 0, 0, 1754, 1240);
    } else {
      ctx.fillStyle = "#F5F1E9";
      ctx.fillRect(0, 0, 1754, 1240);
    }

    if (cfg.moeLogoUrl) {
      const moe = await loadImg(cfg.moeLogoUrl);
      if (moe) ctx.drawImage(moe, 787, 85, 180, 95);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#10152E";
    ctx.font = "bold 30px Cairo, sans-serif";
    ctx.fillText("المملكة العربية السعودية · وزارة التعليم", 877, cfg.moeLogoUrl ? 215 : 140);

    ctx.fillStyle = "#6336A6";
    ctx.font = "bold 32px Cairo, sans-serif";
    ctx.fillText(cert.schoolName || cfg.schoolName, 877, cfg.moeLogoUrl ? 265 : 195);

    ctx.fillStyle = "#10152E";
    ctx.font = "bold 68px Amiri, Cairo, serif";
    ctx.fillText("شهادة إتمام ورشة تدريبية", 877, 360);

    ctx.fillStyle = "#6336A6";
    ctx.font = "bold 34px Cairo, sans-serif";
    ctx.fillText("تُمنح هذه الشهادة للأستاذة:", 877, 440);

    // Auto-scale name font size for long names
    const name = cert.fullName || "";
    let nameSize = 66;
    ctx.font = `bold ${nameSize}px Amiri, Cairo, serif`;
    while (ctx.measureText(name).width > 1250 && nameSize > 36) {
      nameSize -= 4;
      ctx.font = `bold ${nameSize}px Amiri, Cairo, serif`;
    }
    ctx.fillStyle = "#8B5A12";
    ctx.fillText(name, 877, 535);

    // Body text
    ctx.fillStyle = "#1E293B";
    ctx.font = "32px Tajawal, sans-serif";
    const body = `وذلك لإتمامها الورشة التدريبية الإلكترونية بعنوان: «${cert.workshopTitle} — من التفكير التقليدي إلى الابتكار والإبداع داخل الصف»، بواقع ساعة تدريبية واحدة، تقديرًا لمشاركتها الفاعلة وحرصها على تطوير ممارساتها التعليمية وتعزيز ثقافة الإبداع والابتكار.`;
    const lines = wrapLines(ctx, body, 1320);
    lines.forEach((ln, idx) => ctx.fillText(ln, 877, 635 + idx * 52));

    // Credits & optional uploaded signatures
    ctx.fillStyle = "#10152E";
    ctx.font = "bold 28px Cairo, sans-serif";
    ctx.fillText("إعداد وتقديم الورشة", 1320, 910);
    ctx.fillText("مديرة المدرسة", 434, 910);

    ctx.fillStyle = "#6336A6";
    ctx.font = "bold 32px Cairo, sans-serif";
    ctx.fillText(cfg.presenterName || "عبير صالح السناني", 1320, 960);
    ctx.fillText(cfg.principalName || "سلوى العرفي", 434, 960);

    const [sigP, sigM] = await Promise.all([loadImg(cfg.presenterSigUrl), loadImg(cfg.principalSigUrl)]);
    if (sigP) ctx.drawImage(sigP, 1220, 980, 200, 90);
    if (sigM) ctx.drawImage(sigM, 334, 980, 200, 90);

    // QR Code & Serial
    const verifyUrl = `${location.origin}${location.pathname}?verify=${encodeURIComponent(cert.certNumber)}`;
    QR.drawToCanvas(ctx, verifyUrl, 797, 885, 160);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 22px Tajawal, sans-serif";
    ctx.fillText(`تاريخ الإصدار: ${cert.hijriDate || ""} | ${cert.gregDate || ""}`, 877, 1090);
    ctx.fillText(`رقم الشهادة التسلسلي: ${cert.certNumber}`, 877, 1130);
  }

  // ==================== 2. ELECTRONIC WORKSHOP POSTERS (VERTICAL / SQUARE / A4) ====================
  async function renderPoster(canvas, variant, cfg) {
    const dims = variant === "vertical" ? [1080, 1920] : variant === "square" ? [1080, 1080] : [1240, 1754];
    const [W, H] = dims;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const bg = await loadImg(variant === "square" ? "assets/hero-brain.jpg" : "assets/hero-mobile.jpg");
    if (bg) ctx.drawImage(bg, 0, 0, W, H);

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(11,16,38,0.72)");
    grad.addColorStop(0.5, "rgba(16,21,46,0.78)");
    grad.addColorStop(1, "rgba(11,16,38,0.94)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#D4AF67";
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.textAlign = "center";
    ctx.fillStyle = "#C4A7F2";
    ctx.font = `bold ${variant === "square" ? 26 : 30}px Cairo, sans-serif`;
    ctx.fillText("المملكة العربية السعودية · وزارة التعليم", W / 2, H * 0.08);

    ctx.fillStyle = "#F5F1E9";
    ctx.font = `bold ${variant === "square" ? 24 : 28}px Cairo, sans-serif`;
    ctx.fillText(cfg.schoolName, W / 2, H * 0.125);

    ctx.fillStyle = "#D4AF67";
    ctx.font = `bold ${variant === "square" ? 26 : 32}px Tajawal, sans-serif`;
    ctx.fillText("يسرنا دعوتكن للمشاركة في الورشة التدريبية الإلكترونية", W / 2, H * 0.19);

    ctx.fillStyle = "#F4D996";
    ctx.font = `900 ${variant === "square" ? 58 : 74}px Cairo, sans-serif`;
    ctx.fillText(cfg.workshopTitle, W / 2, H * 0.27);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `bold ${variant === "square" ? 26 : 32}px Tajawal, sans-serif`;
    ctx.fillText(cfg.subtitle, W / 2, H * 0.33);

    const bullets = [
      "• استراتيجيات التفكير الإبداعي",
      "• محطات تدريبية تفاعلية وألعاب تعليمية",
      "• تطبيقات الذكاء الاصطناعي في التعليم",
      "• قياس قبلي وبعدي وشهادة إتمام إلكترونية",
    ];
    ctx.fillStyle = "#F5F1E9";
    ctx.font = `${variant === "square" ? 24 : 29}px Tajawal, sans-serif`;
    bullets.forEach((b, i) => ctx.fillText(b, W / 2, H * (0.42 + i * 0.055)));

    if (cfg.workshopDate || cfg.workshopTime) {
      ctx.fillStyle = "#F4D996";
      ctx.font = `bold ${variant === "square" ? 24 : 28}px Cairo, sans-serif`;
      ctx.fillText(`الموعد: ${cfg.workshopDate || ""} ${cfg.workshopTime || ""}`.trim(), W / 2, H * 0.67);
    }

    ctx.fillStyle = "#D4AF67";
    ctx.font = `bold ${variant === "square" ? 24 : 28}px Cairo, sans-serif`;
    ctx.fillText(`إعداد وتقديم: ${cfg.presenterName}   |   مديرة المدرسة: ${cfg.principalName}`, W / 2, H * 0.74);

    const qrSize = variant === "square" ? 155 : 200;
    const siteUrl = location.origin + location.pathname;
    QR.drawToCanvas(ctx, siteUrl, W / 2 - qrSize / 2, H * 0.78, qrSize);

    ctx.fillStyle = "#C4A7F2";
    ctx.font = `bold ${variant === "square" ? 20 : 24}px Tajawal, sans-serif`;
    ctx.fillText("للمشاركة في الورشة، امسحي رمز QR", W / 2, H * 0.78 + qrSize + 34);
  }

  // ==================== 3. PORTFOLIO, LESSON PLAN & 5 AUTOMATIC REPORTS ====================
  function openLessonDesignPDF(plan, teacherName, cfg) {
    const html = `
      <h2 style="text-align:center;">نموذج تصميم حصتي الإبداعية</h2>
      <p style="text-align:center;">إعداد المشاركة: <strong>${teacherName}</strong> | تقديم الورشة: ${cfg.presenterName}</p>
      <table class="doc-table">
        <tr><th>المادة الدراسية</th><td>${plan.subject || ""}</td><th>الصف الدراسي</th><td>${plan.grade || ""}</td></tr>
        <tr><th>عنوان الدرس</th><td colspan="3">${plan.title || ""}</td></tr>
        <tr><th>الهدف التعليمي</th><td colspan="3">${plan.goal || ""}</td></tr>
        <tr><th>استراتيجية التفكير الإبداعي</th><td colspan="3">${plan.strategy || ""}</td></tr>
        <tr><th>التمهيد المبتكر</th><td colspan="3">${plan.hook || ""}</td></tr>
        <tr><th>النشاط التفاعلي المقترح</th><td colspan="3">${plan.activity || ""}</td></tr>
        <tr><th>الأدوات التعليمية</th><td>${plan.tools || ""}</td><th>آلية العمل</th><td>${plan.grouping || ""}</td></tr>
        <tr><th>دور المعلمة</th><td>${plan.teacherRole || ""}</td><th>دور الطالبات</th><td>${plan.studentRole || ""}</td></tr>
        <tr><th>أسئلة التفكير العليا</th><td colspan="3">${plan.higherQuestions || ""}</td></tr>
        <tr><th>طريقة التقويم</th><td>${plan.assessment || ""}</td><th>الأثر المتوقع</th><td>${plan.impact || ""}</td></tr>
      </table>`;
    window.HC_LIBRARY.openPrintDocument({ title: "تصميم حصتي الإبداعية" }, cfg, html);
  }

  function openPortfolioPDF(p, cfg) {
    const acts = p.activities || {};
    const html = `
      <h2 style="text-align:center;">ملف رحلتي الإبداعية — ${p.fullName}</h2>
      <p style="text-align:center;">المدرسة: ${p.school || "-"} | التخصص: ${p.specialty || "-"} | المسمى: ${p.jobTitle || "-"}</p>
      <div class="doc-box">
        <strong>مؤشرات الإنجاز:</strong> المحطات المكتملة (${p.completedStations?.length || 0} من 8) · النقاط (${p.points || 0}/100) ·
        القياس القبلي (${p.preTest ? p.preTest.percent + "%" : "لم يُنجز"}) · القياس البعدي (${p.postTest ? p.postTest.percent + "%" : "لم يُنجز"})
      </div>
      <div class="doc-box"><h4>نشاط ماذا لو؟</h4><p>${acts.st2WhatIf ? `${acts.st2WhatIf.prompt}: ${acts.st2WhatIf.answer}` : "لم يُسجل"}</p></div>
      <div class="doc-box"><h4>صندوق الأفكار الغامض</h4><p>${acts.st4MysteryBox ? `${acts.st4MysteryBox.challenge}: ${acts.st4MysteryBox.answer}` : "لم يُسجل"}</p></div>
      <div class="doc-box"><h4>استراتيجيات سكامبر وقبعات التفكير</h4><p>سكامبر: ${acts.st5Scamper?.answer || "-"}<br/>القبعات: ${acts.st5SixHats?.answer || "-"}</p></div>
      <div class="doc-box"><h4>عجلة الإبداع</h4><p>${acts.st7Wheel ? `${acts.st7Wheel.challenge}: ${acts.st7Wheel.answer}` : "لم يُسجل"}</p></div>
      <div class="doc-box"><h4>تصميم الحصة الإبداعية</h4><p>${acts.st7LessonPlan?.title ? `${acts.st7LessonPlan.title} (${acts.st7LessonPlan.strategy})` : "لم يُسجل"}</p></div>
      <div class="doc-box"><h4>البصمة والتعهد الإبداعي</h4><p>${acts.pledgeText || "لم يُسجل"}</p></div>
    `;
    window.HC_LIBRARY.openPrintDocument({ title: `ملف إنجاز - ${p.fullName}` }, cfg, html);
  }

  function openReportPDF(type, adminData) {
    const cfg = adminData.config;
    const k = adminData.kpis || {};
    const parts = adminData.participants || [];
    const surveys = adminData.surveys || [];
    const siteQr = QR.toDataURL(location.origin + location.pathname, 130);
    let body = "";

    if (type === "exec") {
      body = `
        <h2 style="text-align:center;">تقرير تنفيذ ورشة «${cfg.workshopTitle}»</h2>
        <div class="doc-box">
          <p><strong>تاريخ التنفيذ:</strong> ${cfg.workshopDate || "غير محدد في لوحة التحكم"} | <strong>المدة:</strong> ${cfg.durationMinutes} دقيقة | <strong>المكان:</strong> إلكتروني</p>
          <p><strong>الفئة المستهدفة:</strong> المعلمات | <strong>إجمالي المسجلات:</strong> ${k.totalRegistered || 0} | <strong>المكملات:</strong> ${k.completedCount || 0}</p>
        </div>
        <h3>أهداف الورشة:</h3><ol>${window.HC_DATA.objectives.map((o) => `<li>${o}</li>`).join("")}</ol>
        <h3>النتائج الفعلية والمخرجات:</h3>
        <p>متوسط الإنجاز العام: ${k.avgProgress || 0}% · الأنشطة المكتملة: ${k.activitiesCount || 0} · الشهادات الصادرة: ${k.certsCount || 0}</p>
        <div style="text-align:center;margin-top:16px;"><img src="${siteQr}" alt="QR"/><br/><small>رابط الورشة</small></div>`;
    } else if (type === "impact") {
      body = `
        <h2 style="text-align:center;">تقرير قياس الأثر (القبلي والبعدي)</h2>
        <div class="doc-box">
          <p><strong>عدد اللاتي أكملن الاختبارين:</strong> ${k.bothCount || 0}</p>
          <p><strong>متوسط القياس القبلي:</strong> ${k.avgPre || 0}% | <strong>متوسط القياس البعدي:</strong> ${k.avgPost || 0}%</p>
          <p><strong>متوسط فرق التحسن:</strong> ${k.avgImprove >= 0 ? "+" : ""}${k.avgImprove || 0} نقطة مئوية</p>
        </div>
        <p>${k.bothCount ? "تعكس هذه الأرقام البيانات الفعلية المسجلة دون تعديل." : "لا توجد بيانات اختبارين مكتملين بعد."}</p>`;
    } else if (type === "attendance") {
      body = `
        <h2 style="text-align:center;">تقرير الحضور والإنجاز</h2>
        <table class="doc-table">
          <tr><th>الاسم الثلاثي</th><th>المدرسة</th><th>التقدم</th><th>القبلي</th><th>البعدي</th><th>الشهادة</th></tr>
          ${parts.map((p) => `<tr><td>${p.fullName}</td><td>${p.school}</td><td>${Math.round(((p.completedStations?.length || 0) / 8) * 100)}%</td><td>${p.preTest ? p.preTest.percent + "%" : "-"}</td><td>${p.postTest ? p.postTest.percent + "%" : "-"}</td><td>${p.certificate?.certNumber || "غير صادرة"}</td></tr>`).join("")}
        </table>`;
    } else if (type === "survey") {
      body = `
        <h2 style="text-align:center;">تقرير تقييم الورشة</h2>
        <div class="doc-box"><p><strong>عدد الاستجابات:</strong> ${surveys.length} | <strong>متوسط التقييم العام:</strong> ${k.avgSurvey || 0} من 5</p></div>
        <h3>أبرز المقترحات والأفكار الملهمة:</h3>
        <ul>${surveys.map((s) => `<li><strong>${s.fullName}:</strong> ${s.mostInspiring || "-"} | ${s.suggestions || "-"}</li>`).join("") || "<li>لا توجد استجابات بعد.</li>"}</ul>`;
    } else {
      body = `
        <h2 style="text-align:center;">تقرير المخرجات الإبداعية</h2>
        <div class="doc-box">
          <p><strong>الأنشطة المنجزة:</strong> ${k.activitiesCount || 0} | <strong>البصمات الإبداعية:</strong> ${k.pledgesCount || 0}</p>
          <p><strong>تصاميم الحصص الإبداعية:</strong> ${parts.filter((p) => p.activities?.st7LessonPlan?.title).length}</p>
        </div>`;
    }
    window.HC_LIBRARY.openPrintDocument({ title: `تقرير - ${cfg.workshopTitle}` }, cfg, body);
  }

  function exportCSV(adminData) {
    const headers = ["الرقم", "الاسم الثلاثي", "المدرسة", "التخصص", "المسمى الوظيفي", "تاريخ التسجيل", "المحطات المكتملة", "الإنجاز %", "القبلي %", "البعدي %", "التحسن", "رقم الشهادة"];
    const rows = (adminData.participants || []).map((p, i) => {
      const pct = Math.round(((p.completedStations?.length || 0) / 8) * 100);
      const imp = p.preTest && p.postTest ? p.postTest.percent - p.preTest.percent : "";
      return [
        i + 1, p.fullName, p.school, p.specialty, p.jobTitle,
        new Date(p.registeredAt).toLocaleDateString("ar-SA"),
        p.completedStations?.length || 0, pct,
        p.preTest ? p.preTest.percent : "", p.postTest ? p.postTest.percent : "", imp,
        p.certificate?.certNumber || "",
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
    });
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "تقرير-مشاركات-هندسة-العقول-المبدعة.csv";
    a.click();
  }

  return { QR, renderCertificate, renderPoster, openLessonDesignPDF, openPortfolioPDF, openReportPDF, exportCSV };
})();
