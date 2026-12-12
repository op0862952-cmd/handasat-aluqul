window.HC_LIBRARY = {
  references: [
    {
      title: "وزارة التعليم — المملكة العربية السعودية (البوابة الرسمية)",
      url: "https://moe.gov.sa",
    },
    {
      title: "هيئة تقويم التعليم والتدريب (المعايير والممارسات التربوية)",
      url: "https://etec.gov.sa",
    },
    {
      title: "اليونسكو — الذكاء الاصطناعي في التعليم والضوابط الأخلاقية",
      url: "https://www.unesco.org/ar/digital-education/artificial-intelligence",
    },
  ],

  docs: [
    {
      id: "doc1",
      title: "الحقيبة التدريبية الشاملة",
      cover: "assets/st1.jpg",
      badge: "PDF · A4",
      desc: "الحقيبة الكاملة لورشة هندسة العقول المبدعة (المقدمة، الأهداف، المهارات، الاستراتيجيات، الذكاء الاصطناعي، الأنشطة، والمراجع).",
      buildHtml(cfg) {
        return `
          <div class="doc-cover">
            <p class="doc-ministry">المملكة العربية السعودية · وزارة التعليم</p>
            <p class="doc-school">${cfg.schoolName}</p>
            <img src="assets/st1.jpg" alt="غلاف الحقيبة" class="doc-cover-img"/>
            <h1>الحقيبة التدريبية الشاملة</h1>
            <h2>${cfg.workshopTitle}</h2>
            <p>${cfg.subtitle}</p>
            <div class="doc-credits">
              <span>إعداد وتقديم: <strong>${cfg.presenterName}</strong></span>
              <span>مديرة المدرسة: <strong>${cfg.principalName}</strong></span>
            </div>
          </div>
          <hr class="page-break"/>
          <h3>١. مقدمة الورشة</h3>
          <p>في عالم تتسارع فيه التغيرات وتتجدد فيه المعرفة، لم يعد التعليم القائم على نقل المعلومات وحده كافيًا؛ بل أصبحت الحاجة ملحة إلى بناء عقول قادرة على التفكير والاستكشاف والابتكار وحل المشكلات. وتأتي ورشة «هندسة العقول المبدعة» لتقدّم للمعلمات تجربة تطبيقية متكاملة تحوّل البيئة الصفية إلى مساحة خصبة للأفكار والإبداع.</p>
          <h3>٢. أهداف الورشة</h3>
          <ol>${window.HC_DATA.objectives.map((o) => `<li>${o}</li>`).join("")}</ol>
          <h3>٣. مفهوم التفكير الإبداعي وأهميته</h3>
          <p>التفكير الإبداعي هو القدرة على توليد أفكار جديدة ومتنوعة وأصيلة، وإيجاد حلول مناسبة للمشكلات، والنظر إلى المواقف من زوايا مختلفة. وتبرز أهميته في رفع الدافعية، وتعزيز الثقة بالنفس، وتحويل الطالبة من متلقية إلى مشاركة فاعلة.</p>
          <h3>٤. مهارات التفكير الإبداعي الأربع</h3>
          <ul>${window.HC_DATA.st4Skills.map((s) => `<li><strong>${s.name}:</strong> ${s.def} — <em>مثال:</em> ${s.ex}</li>`).join("")}</ul>
          <h3>٥. معوقات الإبداع وطرق تجاوزها</h3>
          <ul>${window.HC_DATA.st3Barriers.map((b) => `<li><strong>${b.title}:</strong> ${b.problem} <em>(الحل: ${b.solution})</em></li>`).join("")}</ul>
          <h3>٦. استراتيجيات التفكير الإبداعي</h3>
          <p><strong>العصف الذهني:</strong> ${window.HC_DATA.st5BrainstormRules.join(" • ")}</p>
          <p><strong>استراتيجية سكامبر (SCAMPER):</strong> ${window.HC_DATA.st5Scamper.map((x) => `${x.letter} (${x.title}): ${x.ex}`).join(" | ")}</p>
          <p><strong>قبعات التفكير الست:</strong> ${window.HC_DATA.st5Hats.map((h) => `${h.name}: ${h.role}`).join(" | ")}</p>
          <h3>٧. توظيف الذكاء الاصطناعي بمسؤولية</h3>
          <p>يمثل الذكاء الاصطناعي أداة داعمة للمعلمة في تصميم الأنشطة والقصص والأسئلة المفتوحة، شريطة مراجعة المحتوى وحماية خصوصية الطالبات وعدم إدخال أي بيانات شخصية.</p>
          <h3>٨. الأنشطة التدريبية والتوصيات والخاتمة</h3>
          <p>تشمل الحقيبة تطبيقات ماذا لو، كسر الحواجز، صندوق الأفكار، تصميم الحصة الإبداعية، وعجلة الإبداع. وتوصي الورشة بتخصيص مساحة أسبوعية للتجريب والأسئلة المفتوحة داخل الصف.</p>
          <p class="doc-quote">«${window.HC_DATA.official.closingMessage}»</p>
          <h3>٩. المراجع التربوية الموثوقة</h3>
          <ul>${window.HC_LIBRARY.references.map((r) => `<li>${r.title} (${r.url})</li>`).join("")}</ul>
        `;
      },
    },
    {
      id: "doc2",
      title: "دليل مهارات التفكير الإبداعي",
      cover: "assets/st4.jpg",
      badge: "دليل تطبيقي",
      desc: "شرح مفصل لمهارات الطلاقة والمرونة والأصالة والإفاضة مع أمثلة وأنشطة صفية.",
      buildHtml() {
        return `
          <h2>دليل مهارات التفكير الإبداعي الأربع</h2>
          ${window.HC_DATA.st4Skills.map((s, i) => `
            <div class="doc-box">
              <h3>${i + 1}. مهارة ${s.name}</h3>
              <p><strong>التعريف:</strong> ${s.def}</p>
              <p><strong>نشاط صفي مقترح:</strong> ${s.ex}</p>
            </div>`).join("")}
        `;
      },
    },
    {
      id: "doc3",
      title: "بطاقات قبعات التفكير الست",
      cover: "assets/st5.svg",
      badge: "6 بطاقات للطباعة",
      desc: "ست بطاقات ملونة قابلة للطباعة توضح دور كل قبعة وأسئلتها التطبيقية.",
      buildHtml() {
        return `
          <h2>بطاقات قبعات التفكير الست</h2>
          <div class="doc-grid-2">
            ${window.HC_DATA.st5Hats.map((h) => `
              <div class="doc-box" style="border-right:6px solid ${h.bg === "#FFFFFF" ? "#94a3b8" : h.bg};">
                <h3>${h.name}</h3>
                <p><strong>الدور:</strong> ${h.role}</p>
                <p><strong>السؤال المحوري:</strong> ${h.q}</p>
              </div>`).join("")}
          </div>`;
      },
    },
    {
      id: "doc4",
      title: "بطاقات استراتيجية سكامبر",
      cover: "assets/st5.svg",
      badge: "7 بطاقات للطباعة",
      desc: "سبع بطاقات تعليمية لعناصر S-C-A-M-P-E-R مع مثال تطبيقي لكل عنصر.",
      buildHtml() {
        return `
          <h2>بطاقات استراتيجية سكامبر (SCAMPER)</h2>
          <div class="doc-grid-2">
            ${window.HC_DATA.st5Scamper.map((c) => `
              <div class="doc-box">
                <h3>${c.letter} — ${c.title}</h3>
                <p>${c.desc}</p>
                <p><strong>مثال تطبيقي:</strong> ${c.ex}</p>
              </div>`).join("")}
          </div>`;
      },
    },
    {
      id: "doc5",
      title: "نموذج تخطيط حصة إبداعية",
      cover: "assets/scene-creative.svg",
      badge: "نموذج A4",
      desc: "قالب منظم لتخطيط الحصة الإبداعية (الأهداف، الاستراتيجية، التمهيد، الأدوار، التقويم).",
      buildHtml(cfg) {
        return `
          <h2>نموذج تخطيط حصة إبداعية</h2>
          <p>${cfg.schoolName} | إعداد: ${cfg.presenterName}</p>
          <table class="doc-table">
            <tr><th>المادة / الصف</th><td></td><th>عنوان الدرس</th><td></td></tr>
            <tr><th>الهدف التعليمي</th><td colspan="3"></td></tr>
            <tr><th>استراتيجية التفكير الإبداعي</th><td colspan="3"></td></tr>
            <tr><th>التمهيد المبتكر</th><td colspan="3" style="height:60px;"></td></tr>
            <tr><th>النشاط التفاعلي المقترح</th><td colspan="3" style="height:80px;"></td></tr>
            <tr><th>دور المعلمة</th><td style="height:60px;"></td><th>دور الطالبات</th><td></td></tr>
            <tr><th>أسئلة التفكير العليا</th><td colspan="3" style="height:60px;"></td></tr>
            <tr><th>طريقة التقويم والأثر المتوقع</th><td colspan="3" style="height:60px;"></td></tr>
          </table>`;
      },
    },
    {
      id: "doc6",
      title: "بطاقات تحديات التفكير (20 بطاقة)",
      cover: "assets/st7.svg",
      badge: "20 بطاقة صفية",
      desc: "عشرون بطاقة تحدٍ وأسئلة إبداعية جاهزة للتطبيق المباشر مع الطالبات داخل الصف.",
      buildHtml() {
        const cards20 = [
          ...window.HC_DATA.st2WhatIf,
          ...window.HC_DATA.st4MysteryChallenges,
          "تحدّي: صممي شعارًا مبتكرًا لدرس اليوم في دقيقتين.",
          "تحدّي: اجمعي بين صورتين غير مترابطتين لتفسير مفهوم علمي.",
          "تحدّي: اختصري قاعدة الدرس في قصة من ثلاثة أسطر.",
          "تحدّي: اقترحي نهاية بديلة لقصة الدرس تبرز قيمة التعاون.",
        ];
        return `
          <h2>مجموعة بطاقات تحديات التفكير (20 بطاقة)</h2>
          <div class="doc-grid-2">
            ${cards20.map((txt, i) => `<div class="doc-box"><strong>بطاقة #${i + 1}</strong><p>${txt}</p></div>`).join("")}
          </div>`;
      },
    },
    {
      id: "doc7",
      title: "أوراق عمل المعلمات (6 أوراق)",
      cover: "assets/st2.svg",
      badge: "6 أوراق عمل",
      desc: "أوراق عمل تحليل الممارسات، المعوقات، مهارات التفكير، تطوير الوسيلة، وخطة التطبيق.",
      buildHtml() {
        const sheets = [
          ["ورقة عمل ١: تحليل الممارسات الصفية", "قارني بين حصة تقليدية سابقة وكيف يمكنكِ تحويلها إلى نشاط استكشافي."],
          ["ورقة عمل ٢: اكتشاف معوقات الإبداع", "حددي أبرز عائقين يواجهان الطالبات في صفكِ واكتبي خطوة عملية لتجاوزهما."],
          ["ورقة عمل ٣: تحديد مهارات التفكير", "صممي سؤالًا واحدًا لكل مهارة: الطلاقة، المرونة، الأصالة، الإفاضة."],
          ["ورقة عمل ٤: تطوير وسيلة تعليمية", "اختاري وسيلة تقليدية وطبقي عليها خطوتين من استراتيجية سكامبر."],
          ["ورقة عمل ٥: تصميم حصة إبداعية", "اكتبي التمهيد، النشاط التعاوني، وسؤال التفكير الأعلى لدرس قادم."],
          ["ورقة عمل ٦: خطة تطبيق شخصية", "ما التغيير الأول الذي ستبدئين بتطبيقه الأسبوع القادم مع طالباتكِ؟"],
        ];
        return `<h2>أوراق عمل المعلمات</h2>${sheets.map((s) => `<div class="doc-box" style="min-height:110px;"><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}`;
      },
    },
    {
      id: "doc8",
      title: "دليل توظيف الذكاء الاصطناعي في التعليم",
      cover: "assets/st6.svg",
      badge: "دليل إرشادي",
      desc: "مجالات الاستخدام، الضوابط التربوية، الأمثلة التطبيقية، وحماية خصوصية الطالبات.",
      buildHtml() {
        return `
          <h2>دليل توظيف الذكاء الاصطناعي في التعليم</h2>
          <h3>مجالات الاستخدام التربوي:</h3>
          <ul>${window.HC_DATA.st6Fields.map((f) => `<li><strong>${f.title}:</strong> ${f.ex}</li>`).join("")}</ul>
          <h3>ضوابط الاستخدام المسؤول وحماية الخصوصية:</h3>
          <ol>${window.HC_DATA.st6Rules.map((r) => `<li>${r}</li>`).join("")}</ol>`;
      },
    },
    {
      id: "doc9",
      title: "مكتبة الأوامر الجاهزة (30 أمرًا)",
      cover: "assets/st6.svg",
      badge: "30 Prompt",
      desc: "ثلاثون أمرًا نصيًا احترافيًا تغطي الأنشطة، القصص، الألعاب، الأسئلة، التقويم، والمشروعات.",
      buildHtml() {
        const extra22 = [
          "اقترح 3 أسئلة تمهيدية تثير فضول طالبات الصف الرابع حول درس [اسم الدرس].",
          "صمم بطاقة خروج إبداعية من 3 أسئلة تقيس فهم الطالبات لدرس [اسم الدرس].",
          "اكتب سيناريو تمثيليًا قصيرًا من 3 دقائق يشرح مفهوم [المفهوم] لطالبات الابتدائية.",
          "اقترح نشاطًا تعاونيًا بمجموعات من 4 طالبات لتطبيق مهارة [المهارة].",
          "صمم جدول متابعة إثرائي وعلاجي لمراعاة الفروق الفردية في درس [اسم الدرس].",
          "حول هذا النص العلمي إلى خريطة ذهنية نصية منظمة من 4 فروع رئيسية.",
          "اقترح 5 ألغاز تعليمية قصيرة لمراجعة وحدة [اسم الوحدة] في 5 دقائق.",
          "صمم مشروعًا منزليًا إبداعيًا يربط درس [اسم الدرس] بالبيئة المحلية دون تكلفة.",
          "أنشئ سلم تقدير (Rubric) من 4 معايير لتقويم مشروع الطالبات الإبداعي.",
          "اقترح 4 بدائل لتقديم درس [اسم الدرس] باستخدام أدوات بسيطة متاحة في الصف.",
          "اكتب قصة قصيرة تنتهي بسؤال مفتوح يدفع الطالبات لاقتراح الحلول.",
          "صمم تحدي «ماذا لو؟» مبتكرًا يرتبط بأهداف درس [اسم الدرس].",
          "اقترح 3 طرق لدمج مادة [المادة ١] مع [المادة ٢] في نشاط إبداعي مشترك.",
          "صغ تغذية راجعة إيجابية ومشجعة لطالبة قدمت محاولة غير مكتملة.",
          "صمم مسابقة صفية هادئة من 6 محطات لتعزيز الطلاقة الفكرية.",
          "اقترح خطة لتوظيف القبعة الخضراء والصفراء في حل مشكلة [المشكلة].",
          "أعد كتابة التعليمات التالية بلغة مبسطة وجاذبة لطالبات الصف الخامس.",
          "ابتكر بطاقة تحدٍ لطالبات الموهبة لتوسيع الفكرة بعد إنهاء المهمة الأساسية.",
          "صمم جدول ربط بين أهداف الدرس والأنشطة العملية والوسائل المقترحة.",
          "اقترح أسئلة سابرة (Probing Questions) لتشجيع الطالبات الخجولات على المشاركة.",
          "أنشئ قائمة تحقق ذاتية للطالبة لتقييم جودة مشروعها قبل تسليمه.",
          "لخّص أهم 5 أفكار في درس [اسم الدرس] في صورة نقاط تفاعلية سريعة.",
        ];
        const all30 = [...window.HC_DATA.st6Prompts, ...extra22];
        return `<h2>مكتبة الأوامر النصية الجاهزة (30 أمرًا)</h2><ol>${all30.map((p) => `<li style="margin-bottom:8px;">${p}</li>`).join("")}</ol>`;
      },
    },
    {
      id: "doc10",
      title: "بطاقة التعهد الإبداعي",
      cover: "assets/st8.svg",
      badge: "بطاقة تطبيق",
      desc: "نموذج «بصمتي الإبداعية تبدأ اليوم» لتدوين خطوات التطبيق الشخصي والمدة المقترحة.",
      buildHtml(cfg) {
        return `
          <h2>بطاقة التعهد الإبداعي — بصمتي الإبداعية تبدأ اليوم</h2>
          <p>${cfg.schoolName} | ${cfg.workshopTitle}</p>
          <div class="doc-box" style="line-height:2.4;">
            <p>اسم المعلمة: __________________________________________</p>
            <p>الفكرة / الممارسة التي أنوي تطبيقها في صفي: _______________________________</p>
            <p>خطوات التطبيق العملية: __________________________________________________</p>
            <p>المدة المقترحة للتنفيذ: ___________________ التوقيع: ___________________</p>
          </div>`;
      },
    },
    {
      id: "doc11",
      title: "ملخص الورشة البصري",
      cover: "assets/hero-brain.jpg",
      badge: "ملخص مركز",
      desc: "ملخص بصري مختصر لأبرز المفاهيم والاستراتيجيات والتوصيات في ورشة هندسة العقول المبدعة.",
      buildHtml() {
        return `
          <h2>الملخص البصري للورشة</h2>
          <div class="doc-box"><strong>الرسالة:</strong> ${window.HC_DATA.mission}</div>
          <div class="doc-box"><strong>المهارات الأربع:</strong> الطلاقة (كم الأفكار) • المرونة (تنوع الزوايا) • الأصالة (الجِدّة) • الإفاضة (التفاصيل).</div>
          <div class="doc-box"><strong>أبرز الاستراتيجيات:</strong> العصف الذهني • سكامبر (SCAMPER) • قبعات التفكير الست • التوظيف المسؤول للذكاء الاصطناعي.</div>`;
      },
    },
    {
      id: "doc12",
      title: "بطاقة خروج (تأمل ختامي)",
      cover: "assets/st8.svg",
      badge: "بطاقة خروج",
      desc: "بطاقة تأمل من 4 أسئلة: ماذا تعلمت؟ ما أكثر فكرة ألهمتني؟ ما الاستراتيجية التي سأطبقها؟",
      buildHtml() {
        const qs = ["ماذا تعلمت اليوم؟", "ما أكثر فكرة ألهمتني؟", "ما الاستراتيجية التي سأطبقها؟", "ما الخطوة التالية في رحلتي الإبداعية؟"];
        return `<h2>بطاقة خروج — رحلة هندسة العقول المبدعة</h2>${qs.map((q) => `<div class="doc-box" style="min-height:95px;"><h3>${q}</h3></div>`).join("")}`;
      },
    },
  ],

  openPrintDocument(docObj, cfg, customBodyHtml = null) {
    const body = customBodyHtml || docObj.buildHtml(cfg);
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"/><title>${docObj.title}</title>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;800&family=Tajawal:wght@400;700&display=swap" rel="stylesheet"/>
      <style>
        @page { size: A4; margin: 16mm; }
        body { font-family: "Tajawal", sans-serif; color: #10152E; line-height: 1.8; margin: 0; padding: 18px; background: #fff; }
        h1,h2,h3 { font-family: "Cairo", sans-serif; color: #10152E; }
        .doc-head { border-bottom: 3px solid #D4AF67; padding-bottom: 10px; margin-bottom: 18px; display:flex; justify-content:space-between; font-size:0.85rem; }
        .doc-cover { text-align:center; padding: 20px 10px; border: 4px double #D4AF67; border-radius: 14px; }
        .doc-cover-img { max-width: 420px; width: 100%; border-radius: 12px; margin: 14px auto; display: block; }
        .doc-credits { display:flex; justify-content:space-around; margin-top: 18px; font-weight:700; }
        .doc-box { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; page-break-inside: avoid; }
        .doc-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .doc-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        .doc-table th, .doc-table td { border: 1px solid #94a3b8; padding: 8px; text-align: right; vertical-align: top; }
        .doc-table th { background: #F5F1E9; width: 22%; }
        .doc-quote { background: #F5F1E9; border-right: 4px solid #6336A6; padding: 10px 14px; font-weight: 700; }
        .page-break { page-break-after: always; border: none; }
        .no-print { text-align: center; margin-bottom: 16px; }
        .print-btn { background: #10152E; color: #F4D996; border: none; padding: 10px 24px; border-radius: 10px; font-family: "Cairo"; font-weight: 800; cursor: pointer; font-size: 1rem; }
        @media print { .no-print { display: none; } body { padding: 0; } }
      </style></head><body>
      <div class="no-print"><button class="print-btn" onclick="window.print()">🖨️ طباعة / حفظ بصيغة PDF</button></div>
      <div class="doc-head">
        <div><strong>المملكة العربية السعودية · وزارة التعليم</strong><br/>${cfg.schoolName}</div>
        <div><strong>${cfg.workshopTitle}</strong><br/>إعداد وتقديم: ${cfg.presenterName} | المديرة: ${cfg.principalName}</div>
      </div>
      ${body}
      </body></html>`;
    const w = window.open("", "_blank");
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    }
  },
};
