import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

const STORE_NAME = "handasat-aluqul-v1";
const SECRET_SALT = process.env.ADMIN_SECRET || "handasat-aluqul-secret-2030";
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASSWORD || "Abeer@2030";

const DEFAULT_PRE_QUESTIONS = [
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
];

const DEFAULT_POST_QUESTIONS = [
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
];

const DEFAULT_CONFIG = {
  workshopTitle: "هندسة العقول المبدعة",
  subtitle: "من التفكير التقليدي إلى الابتكار والإبداع داخل الصف",
  presenterName: "عبير صالح السناني",
  principalName: "سلوى العرفي",
  schoolName: "الابتدائية الثامنة عشر للصفوف العليا في ينبع البحر",
  durationMinutes: 60,
  workshopDate: "",
  workshopTime: "",
  announcement: "",
  minScoreRequired: 0,
  certText:
    "تُمنح هذه الشهادة للأستاذة: {name} وذلك لإتمامها الورشة التدريبية الإلكترونية بعنوان: هندسة العقول المبدعة — من التفكير التقليدي إلى الابتكار والإبداع داخل الصف، بواقع ساعة تدريبية واحدة، تقديرًا لمشاركتها الفاعلة وحرصها على تطوير ممارساتها التعليمية وتعزيز ثقافة الإبداع والابتكار.",
  moeLogoUrl: "",
  presenterSigUrl: "",
  principalSigUrl: "",
  quizVersion: 1,
  preQuestions: DEFAULT_PRE_QUESTIONS,
  postQuestions: DEFAULT_POST_QUESTIONS,
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function sha256(str) {
  return crypto.createHash("sha256").update(String(str)).digest("hex");
}

function signToken(payload) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET_SALT).update(b64).digest("base64url");
  return `${b64}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET_SALT).update(b64).digest("base64url");
  if (sig !== expected) return null;
  try {
    const data = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

async function getAdminAuth(store) {
  const saved = await store.get("admin_auth.json", { type: "json" }).catch(() => null);
  return saved || { passHash: sha256(DEFAULT_ADMIN_PASS) };
}

async function getConfig(store) {
  const saved = await store.get("config.json", { type: "json" }).catch(() => null);
  return saved ? { ...DEFAULT_CONFIG, ...saved } : DEFAULT_CONFIG;
}

async function listByPrefix(store, prefix) {
  const { blobs } = await store.list({ prefix });
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }).catch(() => null)));
  return items.filter(Boolean);
}

async function appendAudit(store, action, details) {
  const list = (await store.get("audit.json", { type: "json" }).catch(() => null)) || [];
  list.unshift({ ts: new Date().toISOString(), action, details });
  await store.setJSON("audit.json", list.slice(0, 100)).catch(() => {});
}

function calcPointsAndBadges(p) {
  const completed = p.completedStations || [];
  let pts = completed.length * 10;
  const acts = p.activities || {};
  if (acts.st2WhatIf?.answer) pts += 2;
  if (acts.st3BarriersDone) pts += 3;
  if (acts.st4MysteryBox?.answer) pts += 3;
  if (acts.st5Brainstorm?.length) pts += 3;
  if (acts.st5Scamper?.answer) pts += 3;
  if (acts.st6Prompts?.length) pts += 3;
  if (acts.st7LessonPlan?.title) pts += 3;
  pts = Math.min(100, pts);

  const badges = [];
  if (completed.includes(1) || p.preTest) badges.push("b1");
  if (completed.includes(2)) badges.push("b2");
  if (completed.includes(3)) badges.push("b3");
  if (completed.includes(4)) badges.push("b4");
  if (completed.includes(5)) badges.push("b5");
  if (completed.includes(6)) badges.push("b6");
  if (completed.includes(7)) badges.push("b7");
  if (completed.includes(8) && p.certificate?.certNumber && !p.certificate?.revoked) badges.push("b8");
  return { points: pts, badges };
}

function formatDates(iso) {
  const d = iso ? new Date(iso) : new Date();
  let hijri = "";
  let greg = "";
  try {
    hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { dateStyle: "long" }).format(d);
    greg = new Intl.DateTimeFormat("ar-SA", { dateStyle: "long" }).format(d);
  } catch {
    hijri = d.toISOString().slice(0, 10);
    greg = d.toISOString().slice(0, 10);
  }
  return { hijri, greg };
}

function computeDashboard(participants, pledges, surveys, certs, config) {
  const total = participants.length;
  const started = participants.filter((p) => (p.completedStations?.length || 0) > 0 || p.preTest).length;
  const completed = participants.filter((p) => (p.completedStations?.length || 0) >= 8).length;
  const incomplete = Math.max(0, total - completed);
  const avgProgress = total
    ? Math.round(participants.reduce((a, p) => a + Math.round(((p.completedStations?.length || 0) / 8) * 100), 0) / total)
    : 0;

  const preList = participants.filter((p) => p.preTest);
  const postList = participants.filter((p) => p.postTest);
  const bothList = participants.filter((p) => p.preTest && p.postTest);

  const avgPre = preList.length ? Math.round(preList.reduce((a, p) => a + p.preTest.percent, 0) / preList.length) : 0;
  const avgPost = postList.length ? Math.round(postList.reduce((a, p) => a + p.postTest.percent, 0) / postList.length) : 0;
  const avgImprove = bothList.length
    ? Math.round(bothList.reduce((a, p) => a + (p.postTest.percent - p.preTest.percent), 0) / bothList.length)
    : 0;

  const activeCerts = certs.filter((c) => !c.revoked).length;
  const avgSurvey = surveys.length
    ? Number(
        (
          surveys.reduce((a, s) => {
            const vals = Object.values(s.ratings || {});
            return a + (vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : 0);
          }, 0) / surveys.length
        ).toFixed(2)
      )
    : 0;

  const activitiesCount = participants.reduce((a, p) => {
    const acts = p.activities || {};
    return (
      a +
      (acts.st2WhatIf?.answer ? 1 : 0) +
      (acts.st3BarriersDone ? 1 : 0) +
      (acts.st4MysteryBox?.answer ? 1 : 0) +
      (acts.st5Scamper?.answer ? 1 : 0) +
      (acts.st5SixHats?.answer ? 1 : 0) +
      (acts.st7LessonPlan?.title ? 1 : 0)
    );
  }, 0);

  return {
    totalRegistered: total,
    startedCount: started,
    completedCount: completed,
    incompleteCount: incomplete,
    avgProgress,
    avgPre,
    avgPost,
    avgImprove,
    bothCount: bothList.length,
    certsCount: activeCerts,
    avgSurvey,
    surveysCount: surveys.length,
    activitiesCount,
    pledgesCount: pledges.length,
  };
}

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/(\.netlify\/functions\/api|api)/, "") || "/";
  const store = getStore(STORE_NAME);

  // GET /api/bootstrap -> sanitized public config, approved pledges, public evidences
  if (req.method === "GET" && path === "/bootstrap") {
    const [config, pledges, evidences] = await Promise.all([
      getConfig(store),
      listByPrefix(store, "pledges/"),
      listByPrefix(store, "evidences/"),
    ]);

    const sanitizeQs = (list) => list.map(({ id, q, opts }) => ({ id, q, opts }));
    const publicPledges = pledges
      .filter((p) => p.approved)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .map((p) => ({
        id: p.id,
        text: p.text,
        author: p.anonymous || !p.consentPublish ? "مشاركة مبدعة" : p.fullName,
        school: p.anonymous || !p.consentPublish ? "" : p.school,
        createdAt: p.createdAt,
      }));

    const publicEvidences = evidences.filter((e) => e.isPublic);

    return json({
      config: {
        ...config,
        preQuestions: sanitizeQs(config.preQuestions),
        postQuestions: sanitizeQs(config.postQuestions),
      },
      pledges: publicPledges,
      evidences: publicEvidences,
    });
  }

  // GET /api/media?key=media/...
  if (req.method === "GET" && path === "/media") {
    const key = url.searchParams.get("key") || "";
    if (!key.startsWith("media/")) return new Response("Invalid key", { status: 400 });
    const entry = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (!entry) return new Response("Not found", { status: 404 });
    return new Response(entry.data, {
      headers: {
        "Content-Type": entry.metadata?.contentType || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  // POST /api/participant/register
  if (req.method === "POST" && path === "/participant/register") {
    const body = await req.json().catch(() => ({}));
    const fullName = String(body.fullName || "").trim().replace(/\s+/g, " ").slice(0, 80);
    const school = String(body.school || "").trim().slice(0, 100);
    const specialty = String(body.specialty || "").trim().slice(0, 60);
    const jobTitle = String(body.jobTitle || "معلمة").trim().slice(0, 40);

    if (fullName.split(" ").length < 3) {
      return json({ error: "يرجى كتابة الاسم الثلاثي كاملاً لأنه سيُعتمد في الشهادة" }, 400);
    }
    if (!body.consent) {
      return json({ error: "يرجى الموافقة على استخدام البيانات لإصدار الشهادة" }, 400);
    }

    const code = `HC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();
    const participant = {
      code,
      fullName,
      school,
      specialty,
      jobTitle,
      consentPublicName: body.consentPublicName !== false,
      registeredAt: now,
      lastActiveAt: now,
      completedStations: [],
      points: 0,
      badges: [],
      preTest: null,
      postTest: null,
      surveyDone: false,
      activities: {},
      certificate: null,
    };

    await store.setJSON(`participants/${code}.json`, participant);
    return json({ participant }, 201);
  }

  // GET /api/participant/resume?code=HC-XXXXXX
  if (req.method === "GET" && path === "/participant/resume") {
    const code = String(url.searchParams.get("code") || "").trim().toUpperCase();
    if (!code) return json({ error: "أدخلي رمز الاستئناف" }, 400);
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "لم يتم العثور على حساب بهذا الرمز" }, 404);
    return json({ participant });
  }

  // POST /api/participant/pretest
  if (req.method === "POST" && path === "/participant/pretest") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const answers = body.answers || {};
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    if (participant.preTest) {
      return json({ participant, alreadySubmitted: true });
    }

    const config = await getConfig(store);
    const qs = config.preQuestions || DEFAULT_PRE_QUESTIONS;
    let score = 0;
    const itemResults = {};
    for (const q of qs) {
      const chosen = Number(answers[q.id]);
      const correct = chosen === q.ans;
      if (correct) score += 1;
      itemResults[q.id] = { chosen, correct };
    }
    const percent = Math.round((score / qs.length) * 100);

    participant.preTest = {
      score,
      total: qs.length,
      percent,
      quizVersion: config.quizVersion || 1,
      itemResults,
      submittedAt: new Date().toISOString(),
    };
    if (!participant.completedStations.includes(1)) participant.completedStations.push(1);
    Object.assign(participant, calcPointsAndBadges(participant));
    participant.lastActiveAt = new Date().toISOString();

    await store.setJSON(`participants/${code}.json`, participant);
    // Do NOT expose correct answers on pretest!
    return json({ participant, score, total: qs.length, percent });
  }

  // POST /api/participant/progress
  if (req.method === "POST" && path === "/participant/progress") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    if (body.activities && typeof body.activities === "object") {
      participant.activities = { ...(participant.activities || {}), ...body.activities };
    }
    const st = Number(body.completeStation);
    if (st >= 1 && st <= 8 && !participant.completedStations.includes(st)) {
      participant.completedStations.push(st);
      participant.completedStations.sort((a, b) => a - b);
    }
    Object.assign(participant, calcPointsAndBadges(participant));
    participant.lastActiveAt = new Date().toISOString();

    await store.setJSON(`participants/${code}.json`, participant);
    return json({ participant });
  }

  // POST /api/participant/posttest
  if (req.method === "POST" && path === "/participant/posttest") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const answers = body.answers || {};
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    const config = await getConfig(store);
    const qs = config.postQuestions || DEFAULT_POST_QUESTIONS;
    let score = 0;
    const itemResults = {};
    const review = [];
    for (const q of qs) {
      const chosen = Number(answers[q.id]);
      const correct = chosen === q.ans;
      if (correct) score += 1;
      itemResults[q.id] = { chosen, correct };
      review.push({ id: q.id, q: q.q, opts: q.opts, chosen, correctIndex: q.ans, isCorrect: correct });
    }
    const percent = Math.round((score / qs.length) * 100);
    const prePct = participant.preTest ? participant.preTest.percent : 0;
    const improvement = percent - prePct;

    if (!participant.postTest) {
      participant.postTest = {
        score,
        total: qs.length,
        percent,
        improvement,
        quizVersion: config.quizVersion || 1,
        itemResults,
        submittedAt: new Date().toISOString(),
      };
    }
    if (!participant.completedStations.includes(8)) participant.completedStations.push(8);
    Object.assign(participant, calcPointsAndBadges(participant));
    participant.lastActiveAt = new Date().toISOString();

    await store.setJSON(`participants/${code}.json`, participant);
    return json({ participant, review });
  }

  // POST /api/participant/survey
  if (req.method === "POST" && path === "/participant/survey") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    const survey = {
      code,
      fullName: participant.fullName,
      ratings: body.ratings || {},
      mostInspiring: String(body.mostInspiring || "").trim().slice(0, 500),
      plannedStrategy: String(body.plannedStrategy || "").trim().slice(0, 500),
      suggestions: String(body.suggestions || "").trim().slice(0, 500),
      submittedAt: new Date().toISOString(),
    };
    await store.setJSON(`surveys/${code}.json`, survey);
    participant.surveyDone = true;
    participant.lastActiveAt = new Date().toISOString();
    await store.setJSON(`participants/${code}.json`, participant);
    return json({ participant });
  }

  // POST /api/participant/pledge
  if (req.method === "POST" && path === "/participant/pledge") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const text = String(body.text || "").trim().slice(0, 400);
    if (!text) return json({ error: "اكتبي بصمتك الإبداعية أولاً" }, 400);

    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    const id = `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const pledge = {
      id,
      code,
      fullName: participant.fullName,
      school: participant.school,
      text,
      anonymous: Boolean(body.anonymous),
      consentPublish: Boolean(body.consentPublish),
      approved: false,
      ts: Date.now(),
      createdAt: new Date().toISOString(),
    };
    await store.setJSON(`pledges/${id}.json`, pledge);
    participant.activities = { ...(participant.activities || {}), pledgeText: text };
    await store.setJSON(`participants/${code}.json`, participant);
    return json({ ok: true, pledge, participant }, 201);
  }

  // POST /api/participant/certificate -> verify all 6 criteria server-side & issue once
  if (req.method === "POST" && path === "/participant/certificate") {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || "").trim().toUpperCase();
    const participant = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
    if (!participant) return json({ error: "المشاركة غير موجودة" }, 404);

    const config = await getConfig(store);
    const missing = [];
    if (!participant.preTest) missing.push("القياس القبلي");
    if ((participant.completedStations?.length || 0) < 8) missing.push("إتمام المحطات الثماني");
    if (!participant.postTest) missing.push("القياس البعدي");
    if (!participant.surveyDone) missing.push("استبيان تقييم الورشة");
    if (config.minScoreRequired > 0 && (participant.postTest?.percent || 0) < config.minScoreRequired) {
      missing.push(`الحصول على نسبة ${config.minScoreRequired}% فأعلى في القياس البعدي`);
    }
    if (missing.length) {
      return json({ error: `لم تستوفِ جميع شروط الشهادة بعد: ${missing.join("، ")}` }, 400);
    }

    if (participant.certificate?.certNumber) {
      const existingCert = await store.get(`certs/${participant.certificate.certNumber}.json`, { type: "json" }).catch(() => null);
      if (existingCert) return json({ certificate: existingCert, participant });
    }

    const certNumber = `CERT-HC-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    const issuedAt = new Date().toISOString();
    const { hijri, greg } = formatDates(issuedAt);
    const cert = {
      certNumber,
      participantCode: code,
      fullName: participant.fullName,
      school: participant.school,
      consentPublicName: participant.consentPublicName !== false,
      workshopTitle: config.workshopTitle,
      presenterName: config.presenterName,
      principalName: config.principalName,
      schoolName: config.schoolName,
      issuedAt,
      hijriDate: hijri,
      gregDate: greg,
      revoked: false,
    };

    await store.setJSON(`certs/${certNumber}.json`, cert);
    participant.certificate = cert;
    Object.assign(participant, calcPointsAndBadges(participant));
    await store.setJSON(`participants/${code}.json`, participant);
    return json({ certificate: cert, participant }, 201);
  }

  // GET /api/verify?code=CERT-HC-...
  if (req.method === "GET" && path === "/verify") {
    const code = String(url.searchParams.get("code") || "").trim().toUpperCase();
    if (!code) return json({ valid: false, error: "أدخلي رقم الشهادة" }, 400);
    const cert = await store.get(`certs/${code}.json`, { type: "json" }).catch(() => null);
    if (!cert) return json({ valid: false, error: "رقم الشهادة غير موجود في السجل" }, 404);
    return json({
      valid: !cert.revoked,
      revoked: Boolean(cert.revoked),
      certNumber: cert.certNumber,
      workshopTitle: cert.workshopTitle,
      presenterName: cert.presenterName,
      schoolName: cert.schoolName,
      issuedAt: cert.issuedAt,
      hijriDate: cert.hijriDate,
      gregDate: cert.gregDate,
      participantName: cert.consentPublicName ? cert.fullName : "مشاركة معتمدة (الاسم محجوب بناءً على رغبتها)",
    });
  }

  // ==================== ADMIN ENDPOINTS ====================
  if (path === "/admin/login" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const auth = await getAdminAuth(store);
    if (sha256(body.password || "") !== auth.passHash) {
      return json({ error: "كلمة المرور غير صحيحة" }, 403);
    }
    const token = signToken({ role: "admin", exp: Date.now() + 12 * 3600 * 1000 });
    const [config, participants, pledges, surveys, certs, evidences, audit] = await Promise.all([
      getConfig(store),
      listByPrefix(store, "participants/"),
      listByPrefix(store, "pledges/"),
      listByPrefix(store, "surveys/"),
      listByPrefix(store, "certs/"),
      listByPrefix(store, "evidences/"),
      store.get("audit.json", { type: "json" }).catch(() => []),
    ]);

    return json({
      token,
      config,
      participants,
      pledges,
      surveys,
      certs,
      evidences,
      audit: audit || [],
      kpis: computeDashboard(participants, pledges, surveys, certs, config),
    });
  }

  if (path.startsWith("/admin/")) {
    const token = req.headers.get("x-admin-token") || "";
    if (!verifyToken(token)) return json({ error: "انتهت الجلسة الإدارية، أعيدي تسجيل الدخول" }, 401);
    const body = await req.json().catch(() => ({}));

    if (path === "/admin/participant") {
      const code = String(body.code || "").trim().toUpperCase();
      if (body.action === "delete") {
        const p = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
        if (p?.certificate?.certNumber) await store.delete(`certs/${p.certificate.certNumber}.json`).catch(() => {});
        await store.delete(`participants/${code}.json`);
        await store.delete(`surveys/${code}.json`).catch(() => {});
        await appendAudit(store, "حذف مشاركة", code);
        return json({ ok: true });
      }
      if (body.action === "rename") {
        const p = await store.get(`participants/${code}.json`, { type: "json" }).catch(() => null);
        if (!p) return json({ error: "غير موجودة" }, 404);
        const newName = String(body.fullName || "").trim();
        if (newName.split(/\s+/).length < 3) return json({ error: "الاسم الثلاثي مطلوب" }, 400);
        const oldName = p.fullName;
        p.fullName = newName;
        if (p.certificate?.certNumber) {
          const c = await store.get(`certs/${p.certificate.certNumber}.json`, { type: "json" }).catch(() => null);
          if (c) {
            c.fullName = newName;
            await store.setJSON(`certs/${c.certNumber}.json`, c);
            p.certificate = c;
          }
        }
        await store.setJSON(`participants/${code}.json`, p);
        await appendAudit(store, "تعديل اسم مشاركة", `${oldName} ← ${newName}`);
        return json({ ok: true, participant: p });
      }
    }

    if (path === "/admin/pledge") {
      const id = String(body.id || "");
      if (body.action === "delete") {
        await store.delete(`pledges/${id}.json`);
        await appendAudit(store, "حذف بصمة", id);
        return json({ ok: true });
      }
      const pl = await store.get(`pledges/${id}.json`, { type: "json" }).catch(() => null);
      if (!pl) return json({ error: "غير موجودة" }, 404);
      pl.approved = Boolean(body.approved);
      await store.setJSON(`pledges/${id}.json`, pl);
      await appendAudit(store, pl.approved ? "اعتماد بصمة" : "إخفاء بصمة", pl.text.slice(0, 40));
      return json({ ok: true, pledge: pl });
    }

    if (path === "/admin/cert") {
      const certNumber = String(body.certNumber || "");
      const cert = await store.get(`certs/${certNumber}.json`, { type: "json" }).catch(() => null);
      if (!cert) return json({ error: "الشهادة غير موجودة" }, 404);
      cert.revoked = Boolean(body.revoked);
      await store.setJSON(`certs/${certNumber}.json`, cert);
      const p = await store.get(`participants/${cert.participantCode}.json`, { type: "json" }).catch(() => null);
      if (p) {
        p.certificate = cert;
        Object.assign(p, calcPointsAndBadges(p));
        await store.setJSON(`participants/${p.code}.json`, p);
      }
      await appendAudit(store, cert.revoked ? "إلغاء شهادة" : "إعادة تفعيل شهادة", certNumber);
      return json({ ok: true, cert });
    }

    if (path === "/admin/config") {
      const current = await getConfig(store);
      const next = { ...current, ...(body.config || {}) };

      // Handle optional image uploads (MoE logo, signatures)
      for (const field of ["moeLogoData", "presenterSigData", "principalSigData"]) {
        const raw = body[field];
        if (raw && typeof raw === "string" && raw.startsWith("data:image/")) {
          const m = raw.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
          if (m) {
            const key = `media/${field}-${Date.now()}`;
            await store.set(key, Buffer.from(m[2], "base64"), { metadata: { contentType: m[1] } });
            const urlKey = field.replace("Data", "Url");
            next[urlKey] = `/api/media?key=${encodeURIComponent(key)}`;
          }
        }
      }

      if (body.newPassword && String(body.newPassword).length >= 6) {
        await store.setJSON("admin_auth.json", { passHash: sha256(body.newPassword) });
        await appendAudit(store, "تغيير كلمة مرور الإدارة", "تم التحديث");
      }

      await store.setJSON("config.json", next);
      await appendAudit(store, "تحديث إعدادات الورشة", "تم الحفظ");
      return json({ ok: true, config: next });
    }

    if (path === "/admin/quiz") {
      const current = await getConfig(store);
      const versions = (await store.get("quiz_versions.json", { type: "json" }).catch(() => [])) || [];
      versions.unshift({
        version: current.quizVersion || 1,
        savedAt: new Date().toISOString(),
        preQuestions: current.preQuestions,
        postQuestions: current.postQuestions,
      });
      await store.setJSON("quiz_versions.json", versions.slice(0, 10));

      if (Array.isArray(body.preQuestions)) current.preQuestions = body.preQuestions;
      if (Array.isArray(body.postQuestions)) current.postQuestions = body.postQuestions;
      current.quizVersion = (current.quizVersion || 1) + 1;
      await store.setJSON("config.json", current);
      await appendAudit(store, "تحديث أسئلة الاختبارات", `الإصدار ${current.quizVersion}`);
      return json({ ok: true, config: current });
    }

    if (path === "/admin/evidence") {
      if (body.action === "delete") {
        await store.delete(`evidences/${body.id}.json`);
        return json({ ok: true });
      }
      const id = `ev-${Date.now()}`;
      let fileUrl = String(body.url || "");
      let fileType = "link";
      if (body.fileData && typeof body.fileData === "string") {
        const m = body.fileData.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
        if (m) {
          const mKey = `media/${id}`;
          await store.set(mKey, Buffer.from(m[2], "base64"), { metadata: { contentType: m[1] } });
          fileUrl = `/api/media?key=${encodeURIComponent(mKey)}`;
          fileType = m[1];
        }
      }
      const ev = {
        id,
        title: String(body.title || "شاهد تنفيذ").slice(0, 100),
        fileUrl,
        fileType,
        isPublic: Boolean(body.isPublic),
        createdAt: new Date().toISOString(),
      };
      await store.setJSON(`evidences/${id}.json`, ev);
      await appendAudit(store, "إضافة شاهد تنفيذ", ev.title);
      return json({ ok: true, evidence: ev });
    }

    if (path === "/admin/reset-test") {
      const prefixes = ["participants/", "pledges/", "surveys/", "certs/"];
      for (const pf of prefixes) {
        const { blobs } = await store.list({ prefix: pf });
        await Promise.all(blobs.map((b) => store.delete(b.key)));
      }
      await appendAudit(store, "تصفير البيانات التجريبية", "تم مسح بيانات المشاركات والشهادات");
      return json({ ok: true });
    }

    if (path === "/admin/restore") {
      const bkp = body.backup || {};
      if (bkp.config) await store.setJSON("config.json", bkp.config);
      if (Array.isArray(bkp.participants)) {
        for (const p of bkp.participants) await store.setJSON(`participants/${p.code}.json`, p);
      }
      if (Array.isArray(bkp.certs)) {
        for (const c of bkp.certs) await store.setJSON(`certs/${c.certNumber}.json`, c);
      }
      if (Array.isArray(bkp.pledges)) {
        for (const pl of bkp.pledges) await store.setJSON(`pledges/${pl.id}.json`, pl);
      }
      await appendAudit(store, "استعادة نسخة احتياطية", "تم الاستيراد");
      return json({ ok: true });
    }
  }

  return json({ error: "Not found" }, 404);
};
