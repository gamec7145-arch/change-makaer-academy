/* =========================================================
   CHANGE MAKER ACADEMY — SECURE CONTENT ADMIN PANEL
   Authentication: Supabase Auth + cma_admin_users
   Media: public cma-admin-media storage bucket
========================================================= */
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const db = () => window.cmaSupabase;
  const BUCKET = "cma-admin-media";
  const CLASS_NAMES = { "6":"ষষ্ঠ শ্রেণি", "7":"সপ্তম শ্রেণি", "8":"অষ্টম শ্রেণি", "9":"নবম শ্রেণি", "10":"দশম শ্রেণি", "11":"একাদশ–দ্বাদশ" };
  const CLASS_SUBJECTS = {
    "6":[["bangla","বাংলা"],["english","ইংরেজি"],["math","গণিত"],["science","বিজ্ঞান"],["bgs","বাংলাদেশ ও বিশ্বপরিচয়"],["ict","তথ্য ও যোগাযোগ প্রযুক্তি"],["religion","ধর্ম ও নৈতিক শিক্ষা"],["physical-education","শারীরিক শিক্ষা ও স্বাস্থ্য"],["work-life","কর্ম ও জীবনমুখী শিক্ষা"],["agriculture","কৃষিশিক্ষা"],["home-science","গার্হস্থ্যবিজ্ঞান"],["arts-crafts","চারু ও কারুকলা"]],
    "7":null,"8":null,
    "9":[["bangla","বাংলা"],["english","ইংরেজি"],["general-math","সাধারণ গণিত"],["religion","ধর্ম ও নৈতিক শিক্ষা"],["ict","তথ্য ও যোগাযোগ প্রযুক্তি"],["career-education","ক্যারিয়ার শিক্ষা"],["physical-education","শারীরিক শিক্ষা, স্বাস্থ্যবিজ্ঞান ও খেলাধুলা"],["physics","পদার্থবিজ্ঞান"],["chemistry","রসায়ন"],["biology","জীববিজ্ঞান"],["higher-math","উচ্চতর গণিত"],["bangladesh-global-studies","বাংলাদেশ ও বিশ্বপরিচয়"],["business-entrepreneurship","ব্যবসায় উদ্যোগ"],["accounting","হিসাববিজ্ঞান"],["finance-banking","ফিন্যান্স ও ব্যাংকিং"],["history","বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা"],["geography","ভূগোল ও পরিবেশ"],["economics","অর্থনীতি"],["civics","পৌরনীতি ও নাগরিকতা"],["general-science","সাধারণ বিজ্ঞান"],["agriculture","কৃষিশিক্ষা"],["home-science","গার্হস্থ্যবিজ্ঞান"],["arts-crafts","চারু ও কারুকলা"],["music","সংগীত"]],
    "10":null,
    "11":[["bangla","বাংলা"],["english","ইংরেজি"],["ict","তথ্য ও যোগাযোগ প্রযুক্তি"],["physics","পদার্থবিজ্ঞান"],["chemistry","রসায়ন"],["biology","জীববিজ্ঞান"],["higher-math","উচ্চতর গণিত"],["business-management","ব্যবসায় সংগঠন ও ব্যবস্থাপনা"],["accounting","হিসাববিজ্ঞান"],["finance-banking","ফিন্যান্স, ব্যাংকিং ও বিমা"],["production-marketing","উৎপাদন ব্যবস্থাপনা ও বিপণন"],["tourism-hospitality","পর্যটন ও আতিথেয়তা"],["human-resource","মানবসম্পদ ব্যবস্থাপনা"],["history","ইতিহাস"],["islamic-history","ইসলামের ইতিহাস ও সংস্কৃতি"],["civics","পৌরনীতি ও সুশাসন"],["economics","অর্থনীতি"],["logic","যুক্তিবিদ্যা"],["sociology","সমাজবিজ্ঞান"],["social-work","সমাজকর্ম"],["islamic-studies","ইসলাম শিক্ষা"],["anthropology","নৃবিজ্ঞান"],["geography","ভূগোল"],["psychology","মনোবিজ্ঞান"],["statistics","পরিসংখ্যান"],["agriculture","কৃষিশিক্ষা"],["home-science","গার্হস্থ্য বিজ্ঞান"],["soil-science","মৃত্তিকা বিজ্ঞান"],["engineering-drawing","প্রকৌশল অঙ্কন"],["fine-arts","চারুকলা"],["sports","ক্রীড়া"]]
  };
  CLASS_SUBJECTS["7"] = CLASS_SUBJECTS["6"];
  CLASS_SUBJECTS["8"] = CLASS_SUBJECTS["6"];
  CLASS_SUBJECTS["10"] = CLASS_SUBJECTS["9"];
  const GROUPS = [["science","বিজ্ঞান"],["arts","মানবিক"],["commerce","ব্যবসায় শিক্ষা"]];
  const SSC_SUBJECT_GROUPS = {
    physics:["science"], chemistry:["science"], biology:["science"], "higher-math":["science"],
    "bangladesh-global-studies":["science","commerce"],
    "business-entrepreneurship":["commerce"], accounting:["commerce"], "finance-banking":["commerce"],
    history:["arts"], geography:["arts"], economics:["arts"], civics:["arts"],
    "general-science":["arts","commerce"]
  };
  const HSC_SUBJECT_GROUPS = {
    physics:["science"], chemistry:["science"], biology:["science"], "higher-math":["science"],
    "business-management":["commerce"], accounting:["commerce"], "finance-banking":["commerce"],
    "production-marketing":["commerce"], "tourism-hospitality":["commerce"], "human-resource":["commerce"],
    history:["arts"], "islamic-history":["arts"], civics:["arts"], economics:["arts"], logic:["arts"],
    sociology:["arts"], "social-work":["arts"], "islamic-studies":["arts"], anthropology:["arts"]
  };
  function classSubjectOptions(classNo, groupKey) {
    const all = CLASS_SUBJECTS[String(classNo)] || [];
    const number = Number(classNo);
    if (number < 9 || !groupKey) return all;
    const groupMap = number <= 10 ? SSC_SUBJECT_GROUPS : HSC_SUBJECT_GROUPS;
    return all.filter(([key]) => !groupMap[key] || groupMap[key].includes(groupKey));
  }
  const ADMISSION_SUBJECTS = [
    ["bangla","বাংলা","all"],["english","ইংরেজি","all"],["ict","তথ্য ও যোগাযোগ প্রযুক্তি","all"],
    ["physics","পদার্থবিজ্ঞান","science"],["chemistry","রসায়ন","science"],["biology","জীববিজ্ঞান","science"],["higher-math","উচ্চতর গণিত","science"],
    ["business-management","ব্যবসায় সংগঠন ও ব্যবস্থাপনা","commerce"],["accounting","হিসাববিজ্ঞান","commerce"],["finance-banking","ফিন্যান্স, ব্যাংকিং ও বিমা","commerce"],["production-marketing","উৎপাদন ব্যবস্থাপনা ও বিপণন","commerce"],["tourism-hospitality","পর্যটন ও আতিথেয়তা","commerce"],["human-resource","মানবসম্পদ ব্যবস্থাপনা","commerce"],
    ["history","ইতিহাস","arts"],["islamic-history","ইসলামের ইতিহাস ও সংস্কৃতি","arts"],["civics","পৌরনীতি ও সুশাসন","arts"],["economics","অর্থনীতি","arts"],["logic","যুক্তিবিদ্যা","arts"],["sociology","সমাজবিজ্ঞান","arts"],["social-work","সমাজকর্ম","arts"],["islamic-studies","ইসলাম শিক্ষা","arts"],["anthropology","নৃবিজ্ঞান","arts"]
  ];

  let currentUser = null;
  let currentRole = "";
  let currentArea = "";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function notify(text, type) {
    const host = $("notice"); host.innerHTML = "";
    if (!text) return;
    host.appendChild(el("div", "notice " + (type || "info"), text));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // Push fail er karon Bangla te (js/push-broadcast.js er map).
  function pushFailReason(reason) {
    if (window.CMAPushBroadcast && window.CMAPushBroadcast.reasonText) return window.CMAPushBroadcast.reasonText(reason);
    return String(reason || "");
  }
  // Phone-er Back button: form → list → Dashboard → website
  let goUp = null;
  const inSubEntry = () => !!(history.state && history.state.cmaAdminSub);
  function addSubEntry() { if (!inSubEntry()) history.pushState({ cmaAdminSub: 1 }, ""); }
  window.addEventListener("popstate", () => {
    const up = goUp; goUp = null;
    if (!up) return;
    notify("");
    up();
    if (!$("workspaceView").classList.contains("hide")) addSubEntry();
  });

  function showView(view) {
    if (view !== "workspace") {
      goUp = null;
      if (inSubEntry()) history.back();
    }
    if (view === "dashboard") { openPaperBuilder(); return; } // homepage shorano — Home-i builder
    $("loginView").classList.toggle("hide", view !== "login");
    $("workspaceView").classList.toggle("hide", view !== "workspace");
    $("logoutBtn").classList.toggle("hide", view === "login");
  }
  function setWorkspace(title, description) {
    $("workspaceTitle").textContent = title;
    $("workspaceDesc").textContent = description || "";
    $("workspace").innerHTML = "";
    showView("workspace");
    $("backDashboard").style.display = "";
    goUp = () => openPaperBuilder();
    addSubEntry();
    notify("");
    window.scrollTo(0, 0);
  }
  function makeButton(label, cls, action) {
    const b = el("button", "btn " + (cls || ""), label); b.type = "button";
    b.addEventListener("click", action); return b;
  }
  function addField(host, label, control, hint) {
    const wrap = el("div", "field"); wrap.append(el("label", "", label), control);
    if (hint) wrap.append(el("small", "hint", hint));
    host.append(wrap); return control;
  }
  function textControl(value, placeholder, type) {
    const i = el("input"); i.type = type || "text"; i.value = value == null ? "" : value;
    if (placeholder) i.placeholder = placeholder; return i;
  }
  function areaControl(value, placeholder) {
    const a = el("textarea"); a.value = value || ""; if (placeholder) a.placeholder = placeholder; return a;
  }
  function selectControl(options, value, placeholder) {
    const s = el("select");
    if (placeholder !== false) { const first = el("option", "", "নির্বাচন করো"); first.value = ""; s.append(first); }
    options.forEach(item => {
      const o = el("option", "", item[1]); o.value = item[0]; s.append(o);
    });
    if (value != null) s.value = String(value);
    return s;
  }
  function checkboxLine(label, checked) {
    const line = el("label", "checkrow"); const c = el("input"); c.type = "checkbox"; c.checked = !!checked;
    line.append(c, document.createTextNode(label)); return { line, input: c };
  }
  function imageFor(record) {
    return record.image_url || record.thumbnail_url || record.photo_url || "";
  }
  function safeText(v) { return String(v == null ? "" : v); }
  function safeUrl(v) { return /^https?:\/\//i.test(String(v || "").trim()) ? String(v).trim() : ""; }

  async function waitForDb() {
    for (let i = 0; i < 40 && !db(); i++) await new Promise(resolve => setTimeout(resolve, 100));
    if (!db()) throw new Error("Supabase client পাওয়া যায়নি। আবার পেজ লোড করো।");
    return db();
  }
  async function authorize(user) {
    const { data, error } = await db()
      .from("cma_admin_users")
      .select("user_id, email")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error || !data) {
      await db().auth.signOut();

      currentUser = null;
      currentRole = "";

      showView("login");

      notify(
        "এই Gmail-এ Admin permission দেওয়া নেই। অনুমোদিত account ব্যবহার করো।",
        "err"
      );

      return false;
    }

    currentUser = user;
    currentRole = "admin";

    // Hero sorano hoyeche (2026-12-02) — element na thakleo login cholbe.
    const identityEl = $("adminIdentity");
    if (identityEl) identityEl.textContent =
      (user.email || data.email || "Admin") + " • Admin";

    openPaperBuilder();
    notify("Admin Panel-এ স্বাগতম।", "ok");

    return true;
  }
  async function init() {
    try {
      const client = await waitForDb();
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (data && data.session && data.session.user) await authorize(data.session.user);
      else showView("login");
    } catch (error) { showView("login"); notify(error.message || "Admin Panel চালু করা যায়নি।", "err"); }
  }

  $("loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("loginSubmit"); button.disabled = true; notify("");
    try {
      await waitForDb();
      const email = $("adminEmail").value.trim();
      const password = $("adminPassword").value;
      const { data, error } = await db().auth.signInWithPassword({ email, password });
      if (error) throw error;
      const accepted = await authorize(data.user);
      if (accepted) $("adminPassword").value = "";
    } catch (error) { notify("Login করা যায়নি: " + (error.message || "অজানা সমস্যা"), "err"); }
    finally { button.disabled = false; }
  });
  $("logoutBtn").addEventListener("click", async () => { if (db()) await db().auth.signOut(); currentUser = null; currentRole = ""; showView("login"); notify("Logout সম্পন্ন হয়েছে।", "ok"); });
  // Home button: admin panel history-te na rekhe website-e ber hoy
  $("homeBtn").addEventListener("click", event => {
    event.preventDefault();
    const leave = () => location.replace("./");
    if (!inSubEntry()) return leave();
    goUp = null;
    window.addEventListener("popstate", leave, { once: true });
    history.back();
  });
  $("backDashboard").addEventListener("click", () => {
    currentArea = "";
    const up = goUp; goUp = null; notify("");
    if (up) up(); else openPaperBuilder();
    if ($("workspaceTitle").textContent.indexOf("Home") === 0) markBottomNav("oe");
  });

  async function uploadFile(file, folder) {
    if (!file) return "";
    const extension = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = folder + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 9) + "." + extension;
    const { error } = await db().storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined, cacheControl: "3600", upsert: false });
    if (error) throw error;
    return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  async function removeFile(url) {
    const marker = "/" + BUCKET + "/"; const raw = String(url || ""); const at = raw.indexOf(marker);
    if (at < 0) return;
    const path = decodeURIComponent(raw.slice(at + marker.length).split("?")[0]);
    const { error } = await db().storage.from(BUCKET).remove([path]);
    if (error) console.warn("Media file cleanup skipped", error.message);
  }
  function fileControl(label, accept, oldUrl) {
    const wrap = el("div"); const input = el("input"); input.type = "file"; input.accept = accept;
    const info = el("div", "file-name", oldUrl ? "বর্তমান ফাইল সংরক্ষিত আছে; বদলাতে নতুন ফাইল বেছে নাও।" : "কোনো ফাইল নির্বাচন করা হয়নি।");
    let preview = null;
    if (accept.indexOf("image") >= 0) {
      preview = el("img", "preview"); preview.alt = label;
      if (oldUrl) preview.src = oldUrl; else preview.classList.add("hide");
      wrap.append(input, preview, info);
    } else wrap.append(input, info);
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      info.textContent = "নির্বাচিত: " + file.name;
      if (preview) { preview.src = URL.createObjectURL(file); preview.classList.remove("hide"); }
    });
    return { wrap, input, oldUrl: oldUrl || "", preview };
  }

  // Generic create/edit/list manager for tables that already power a student page.
  async function openListManager(config) {
    currentArea = config.area || currentArea;
    setWorkspace(config.title, config.description || "তালিকা থেকে পোস্ট এডিট, ডিলিট বা নতুন পোস্ট যোগ করো।");
    if (config.onBack) goUp = config.onBack;
    const host = $("workspace");
    const actions = el("div", "actions");
    actions.append(makeButton("+ নতুন যোগ করো", "", () => openRecordForm(config, null, () => openListManager(config))));
    if (config.backLabel) actions.append(makeButton("← " + config.backLabel, "ghost", config.onBack || (() => openPaperBuilder())));
    host.append(actions);
    const list = el("div"); host.append(list);

    async function loadRows() {
      list.innerHTML = ""; list.append(el("div", "loading", "লোড হচ্ছে…"));
      try {
        let query = db().from(config.table).select("*");
        Object.entries(config.filter || {}).forEach(([key, value]) => { query = query.eq(key, value); });
        if (config.orderBy) query = query.order(config.orderBy, { ascending: true }).order("id", { ascending: true });
        const { data, error } = await query;
        if (error) throw error;
        list.innerHTML = "";
        if (!data || !data.length) { list.append(el("div", "empty", config.emptyText || "এখনো কোনো পোস্ট নেই। নতুন যোগ করো।")); return; }
        data.forEach(record => {
          const item = el("article", "item");
          const image = imageFor(record);
          if (image) { const im = el("img"); im.src = image; im.alt = ""; item.append(im); } else item.append(el("div", "thumb"));
          const info = el("div", "info"); info.append(el("b", "", config.itemTitle ? config.itemTitle(record) : (record.title || record.name || "Untitled")));
          if (config.itemSub) info.append(el("small", "", config.itemSub(record)));
          else if (record.is_active === false) info.append(el("small", "", "স্টুডেন্টদের কাছে লুকানো"));
          item.append(info);
          const acts = el("div", "acts");
          if (config.childAction) acts.append(makeButton(config.childAction.label, "soft small", () => config.childAction.run(record)));
          acts.append(makeButton("এডিট", "ghost small", () => openRecordForm(config, record, () => openListManager(config))));
          acts.append(makeButton("ডিলিট", "danger small", async () => {
            if (!confirm("এই পোস্টটি ডিলিট করবে?")) return;
            try {
              if (config.beforeDelete) await config.beforeDelete(record);
              const { error: delError } = await db().from(config.table).delete().eq("id", record.id);
              if (delError) throw delError;
              if (config.fileKeys) for (const key of config.fileKeys) await removeFile(record[key]);
              notify("পোস্ট ডিলিট হয়েছে।", "ok"); await loadRows();
            } catch (error) { notify("ডিলিট করা যায়নি: " + error.message, "err"); }
          }));
          item.append(acts); list.append(item);
        });
      } catch (error) { list.innerHTML = ""; list.append(el("div", "empty", "ডেটা লোড করা যায়নি: " + error.message)); }
    }
    await loadRows();
  }

  async function openRecordForm(config, record, afterSave) {
    const host = $("workspace"); host.innerHTML = "";
    goUp = () => afterSave();
    const form = el("form", "panel"); form.style.boxShadow = "none";
    form.append(el("h3", "", record ? "পোস্ট এডিট" : "নতুন পোস্ট"));
    const controls = {}; const files = {};
    (config.fields || []).forEach(field => {
      let node;
      const current = record ? (field.value ? field.value(record) : record[field.key]) : field.defaultValue;
      if (field.type === "textarea") node = areaControl(current, field.placeholder);
      else if (field.type === "select") node = selectControl(field.options || [], current, true);
      else if (field.type === "file") {
        const f = fileControl(field.label, field.accept || "image/*", current);
        files[field.key] = f; node = f.wrap;
      } else {
        node = textControl(current, field.placeholder, field.type === "number" ? "number" : "text");
        if (field.type === "number") { node.step = field.step || "1"; if (field.min != null) node.min = field.min; }
      }
      if (field.required && node.tagName !== "DIV") node.required = true;
      controls[field.key] = node;
      addField(form, field.label, node, field.hint);
    });
    let active = null;
    if (config.active !== false) { active = checkboxLine("স্টুডেন্টদের দেখাও", record ? record.is_active !== false : true); form.append(active.line); }
    const actions = el("div", "actions"); const save = el("button", "btn", "সেভ করো"); save.type = "submit";
    const cancel = makeButton("বাতিল", "ghost", () => afterSave()); actions.append(save, cancel); form.append(actions); host.append(form);
    form.addEventListener("submit", async event => {
      event.preventDefault(); save.disabled = true; notify("");
      try {
        const payload = { ...(config.filter || {}) }; const oldFiles = [];
        for (const field of (config.fields || [])) {
          const problem = field.validate && field.validate(controls[field.key].value.trim());
          if (problem) throw new Error(problem);
        }
        for (const field of (config.fields || [])) {
          if (field.type === "file") {
            const f = files[field.key]; const selected = f.input.files && f.input.files[0];
            if (selected) { const url = await uploadFile(selected, config.folder || config.table); payload[field.key] = url; if (f.oldUrl) oldFiles.push(f.oldUrl); }
            else payload[field.key] = f.oldUrl || null;
          } else if (field.type === "number") payload[field.key] = controls[field.key].value === "" ? (field.defaultValue || 0) : Number(controls[field.key].value);
          else payload[field.key] = controls[field.key].value.trim();
        }
        for (const field of (config.fields || [])) if (field.resolve) payload[field.key] = await field.resolve(payload[field.key]);
        if (active) payload.is_active = active.input.checked;
        (config.fields || []).forEach(field => { if (field.required && !String(payload[field.key] || "").trim()) throw new Error(field.label + " পূরণ করো।"); });
        if (config.transform) Object.assign(payload, config.transform(payload, record) || {});
        (config.omitFields || []).forEach(key => delete payload[key]);
        let result;
        if (record) result = await db().from(config.table).update(payload).eq("id", record.id);
        else {
          // Notun card sobar sheshe: sort_order 0/faka hole current max + 1 boshe
          if (Object.prototype.hasOwnProperty.call(payload, "sort_order") && !Number(payload.sort_order)) {
            try {
              let mq = db().from(config.table).select("sort_order");
              Object.entries(config.filter || {}).forEach(([key, value]) => { mq = mq.eq(key, value); });
              const { data: top } = await mq.order("sort_order", { ascending: false }).limit(1);
              payload.sort_order = ((top && top[0] && Number(top[0].sort_order)) || 0) + 1;
            } catch (e) { console.warn("sort_order auto-assign skipped", e); }
          }
          result = await db().from(config.table).insert(payload);
        }
        if (result.error) throw result.error;
        // Push: add/edit hole shob subscribed phone e notification
        var pushTitle = payload.title || payload.name || "";
        if (window.CMAPushBroadcast && pushTitle) {
          window.CMAPushBroadcast.fromSave({ table: config.table, title: pushTitle, isNew: !record }).then(function (r) {
            if (r && !r.ok && !r.skipped && !r.deduped) {
              console.warn("push not sent:", r.reason);
              notify("Save hoyeche, kintu notification jayni: " + pushFailReason(r.reason), "error");
            }
          });
        }
        for (const url of oldFiles) await removeFile(url);
        notify("সেভ হয়েছে।", "ok"); await afterSave();
      } catch (error) { notify("সেভ করা যায়নি: " + error.message, "err"); save.disabled = false; }
    });
  }

  // Flexible MCQ editor shared by Exam Preparation and Admission Exam.
  function questionEditor(initialQuestions) {
    let questions = Array.isArray(initialQuestions) ? initialQuestions.map(q => ({
      question: q.question || "", options: Array.isArray(q.options) ? q.options.slice() : ["","","",""],
      multiple: !!(q.multiple || Array.isArray(q.answer)),
      answer: Array.isArray(q.answer) ? q.answer.map(Number) : (q.answer == null ? 0 : Number(q.answer)),
      explanation: q.explanation || ""
    })) : [];
    const wrap = el("div"); const cards = el("div");
    function draw() {
      cards.innerHTML = "";
      questions.forEach((q, qi) => {
        const card = el("section", "qcard"); const top = el("div", "qtop");
        top.append(el("b", "", "প্রশ্ন " + (qi + 1)));
        const remove = makeButton("প্রশ্ন মুছো", "danger small", () => { questions.splice(qi, 1); draw(); }); top.append(remove); card.append(top);
        const qInput = areaControl(q.question, "এখানে প্রশ্ন লিখো…"); qInput.rows = 2; qInput.addEventListener("input", () => q.question = qInput.value); addField(card, "Question", qInput);
        const multi = checkboxLine("এই প্রশ্নের একাধিক উত্তর সঠিক", q.multiple); card.append(multi.line);
        const optionsHost = el("div", "opts"); const count = q.multiple ? 8 : 4;
        while (q.options.length < count) q.options.push("");
        if (q.options.length > count) q.options = q.options.slice(0, count);
        if (q.multiple && !Array.isArray(q.answer)) q.answer = [Number(q.answer || 0)];
        if (!q.multiple && Array.isArray(q.answer)) q.answer = Number(q.answer[0] || 0);
        q.options.forEach((value, oi) => {
          const row = el("div", "optrow"); const input = textControl(value, "Option " + (oi + 1));
          input.addEventListener("input", () => q.options[oi] = input.value);
          const mark = el("label"); const radio = el("input"); radio.type = q.multiple ? "checkbox" : "radio"; radio.name = "correct-" + qi; radio.checked = q.multiple ? q.answer.includes(oi) : q.answer === oi;
          radio.addEventListener("change", () => {
            if (q.multiple) { if (radio.checked && !q.answer.includes(oi)) q.answer.push(oi); else q.answer = q.answer.filter(x => x !== oi); }
            else q.answer = oi;
          });
          mark.append(radio, document.createTextNode("সঠিক")); row.append(input, mark); optionsHost.append(row);
        });
        multi.input.addEventListener("change", () => {
          const oldOptions = q.options.slice();
          q.multiple = multi.input.checked; q.options = oldOptions;
          if (q.multiple) q.answer = Array.isArray(q.answer) ? q.answer : [Number(q.answer || 0)];
          else q.answer = Array.isArray(q.answer) ? Number(q.answer[0] || 0) : q.answer;
          draw();
        });
        card.append(el("div", "tiny", q.multiple ? "৮টি অপশন • একাধিক সঠিক উত্তর নির্বাচন করা যাবে" : "৪টি অপশন • একটি সঠিক উত্তর নির্বাচন করো"), optionsHost);
        const exInput = areaControl(q.explanation, "ব্যাখ্যা (ঐচ্ছিক) — সঠিক উত্তরের ব্যাখ্যা"); exInput.rows = 1;
        exInput.addEventListener("input", () => q.explanation = exInput.value);
        addField(card, "ব্যাখ্যা", exInput);
        cards.append(card);
      });
    }
    const add = makeButton("+ Add Question", "soft", () => { questions.push({ question:"", options:["","","",""], multiple:false, answer:0, explanation:"" }); draw(); });
    wrap.append(cards, add); draw();
    return { element: wrap, getQuestions: () => questions.map(q => ({ question:q.question.trim(), options:q.options.map(x => String(x || "").trim()), multiple:!!q.multiple, answer:q.multiple ? q.answer.map(Number) : Number(q.answer), explanation:(q.explanation || "").trim() })) };
  }

  async function openMCQManager(kind, selectedGroup) {
    const admission = kind === "admission";
    const cfg = {
      area: admission ? "admission-exam" : "class-exams",
      table: admission ? "admission_mcq_posts" : "class_prep_mcq_posts",
      title: admission ? "Admission • Exam Posts" : "OE • MCQ Posts",
      description: admission ? "Admission group, subject, chapter এবং timed MCQ পরীক্ষা পরিচালনা করো।" : "Class 6–12-এর subject, chapter এবং timed MCQ পরীক্ষা পরিচালনা করো।",
      folder: "exam-thumbnails"
    };
    setWorkspace(cfg.title, cfg.description);
    const host = $("workspace");
    const actions = el("div", "actions"); actions.append(makeButton("+ নতুন MCQ পোস্ট", "", () => form(null, () => openMCQManager(kind, selectedGroup)))); host.append(actions);
    const list = el("div"); host.append(list);
    async function load() {
      list.innerHTML = ""; list.append(el("div", "loading", "লোড হচ্ছে…"));
      try {
        let query = db().from(cfg.table).select("*");
        if (admission && selectedGroup) query = query.eq("group_key", selectedGroup);
        const { data, error } = await query.order("sort_order", { ascending:true }).order("id", { ascending: true });
        if (error) throw error;
        list.innerHTML = "";
        if (!data || !data.length) return list.append(el("div", "empty", "এখনো কোনো MCQ পোস্ট নেই।"));
        data.forEach(row => {
          const item = el("article", "item"); if (row.image_url) { const im = el("img"); im.src = row.image_url; item.append(im); } else item.append(el("div", "thumb"));
          const info = el("div", "info"); info.append(el("b", "", row.title || "MCQ Post"));
          const cls = admission ? (GROUPS.find(g=>g[0]===row.group_key)||["","Admission"])[1] : (CLASS_NAMES[String(row.class_no || String(row.program||"").replace("class-",""))] || row.program);
          info.append(el("small", "", cls + " • " + (row.subject || "") + " • " + ((row.questions || []).length) + " প্রশ্ন • " + (row.duration || 20) + " মিনিট")); item.append(info);
          const acts = el("div", "acts"); acts.append(makeButton("এডিট", "ghost small", () => form(row, () => openMCQManager(kind, selectedGroup))), makeButton("ডিলিট", "danger small", async () => {
            if (!confirm("এই MCQ পোস্টটি ডিলিট করবে?")) return;
            const { error: delError } = await db().from(cfg.table).delete().eq("id", row.id);
            if (delError) notify("ডিলিট হয়নি: " + delError.message, "err"); else { await removeFile(row.image_url); notify("পোস্ট ডিলিট হয়েছে।", "ok"); await openMCQManager(kind, selectedGroup); }
          })); item.append(acts); list.append(item);
        });
      } catch (error) { list.innerHTML = ""; list.append(el("div", "empty", "ডেটা লোড করা যায়নি: " + error.message)); }
    }
    function form(record, after) {
      goUp = () => after();
      host.innerHTML = ""; const f = el("form", "panel"); f.style.boxShadow = "none"; f.append(el("h3", "", record ? "MCQ পোস্ট এডিট" : "নতুন MCQ পোস্ট"));
      const controls = {}; const files = {};
      if (admission) {
        controls.group_key = addField(f, "Select Group", selectControl(GROUPS, (record && record.group_key) || selectedGroup));
        const subjectOptions = () => ADMISSION_SUBJECTS.filter(s => s[2] === "all" || s[2] === controls.group_key.value).map(s => [s[0],s[1]]);
        controls.subject = addField(f, "Select Subject", selectControl(subjectOptions(), record && record.subject));
        controls.group_key.addEventListener("change", () => { const old = controls.subject.value; controls.subject.innerHTML = ""; const empty = el("option","","নির্বাচন করো"); empty.value=""; controls.subject.append(empty); subjectOptions().forEach(s=>{const o=el("option","",s[1]);o.value=s[0];controls.subject.append(o)}); if (subjectOptions().some(s=>s[0]===old)) controls.subject.value=old; });
      } else {
        const classOptions = Object.entries(CLASS_NAMES).map(([k,v])=>[k,v]);
        controls.class_no = addField(f, "Select Class", selectControl(classOptions, record && (record.class_no || String(record.program || "").replace("class-",""))));
        controls.group_key = addField(f, "Select Group (Class 9–12)", selectControl([["","গ্রুপ নির্বাচন করো"],...GROUPS], record && record.group_key));
        controls.subject = addField(f, "Select Subject", selectControl(classSubjectOptions(controls.class_no.value || "6", controls.group_key.value), record && record.subject));
        function refreshClassSubjects() {
          const classNo = controls.class_no.value;
          const needsGroup = Number(classNo) >= 9;
          controls.group_key.disabled = !needsGroup;
          controls.group_key.required = needsGroup;
          if (!needsGroup) controls.group_key.value = "";
          const old = controls.subject.value;
          const options = classSubjectOptions(classNo, controls.group_key.value);
          controls.subject.innerHTML = "";
          const empty = el("option", "", "নির্বাচন করো"); empty.value = ""; controls.subject.append(empty);
          options.forEach(([key,name]) => { const option = el("option", "", name); option.value = key; controls.subject.append(option); });
          if (options.some(([key]) => key === old)) controls.subject.value = old;
        }
        controls.class_no.addEventListener("change", () => { controls.group_key.value = ""; refreshClassSubjects(); });
        controls.group_key.addEventListener("change", refreshClassSubjects);
        refreshClassSubjects();
        if (record && record.subject) controls.subject.value = record.subject;
      }
      controls.chapter = addField(f, "Chapter Number", textControl(record && record.chapter, "যেমন: ১"));
      controls.chapter_name = addField(f, "Chapter Name", textControl(record && (record.chapter_name || record.chapterName), "অধ্যায়ের নাম"));
      controls.title = addField(f, "Post Title", textControl(record && record.title, "পরীক্ষার নাম"));
      controls.caption = addField(f, "Short Description", areaControl(record && record.caption, "ঐচ্ছিক বর্ণনা"));
      controls.duration = addField(f, "Set Time (Minutes)", textControl(record ? record.duration : 20, "মিনিট", "number")); controls.duration.min = "1"; controls.duration.max = "300";
      files.image_url = fileControl("Post Thumbnail", "image/*", record && record.image_url); addField(f, "Post Thumbnail", files.image_url.wrap);
      controls.sort_order = addField(f, "Sort Order", textControl(record ? record.sort_order : 0, "0", "number"));
      const editor = questionEditor(record && record.questions);
      const qHead = el("div", "divider"); f.append(qHead, el("h3", "", "Add Questions"), editor.element);
      const active = checkboxLine("স্টুডেন্টদের দেখাও", record ? record.is_active !== false : true); f.append(active.line);
      const actions = el("div", "actions"); const save = el("button", "btn", "পোস্ট সেভ করো"); save.type="submit"; actions.append(save, makeButton("বাতিল", "ghost", after)); f.append(actions); host.append(f);
      f.addEventListener("submit", async event => {
        event.preventDefault(); save.disabled=true;
        try {
          const questions = editor.getQuestions();
          if (!controls.title.value.trim() || !controls.subject.value || !controls.chapter.value.trim() || !controls.chapter_name.value.trim()) throw new Error("শিরোনাম, Subject এবং Chapter-এর তথ্য পূরণ করো।");
          if (!admission && Number(controls.class_no.value) >= 9 && !controls.group_key.value) throw new Error("Class 9–12-এর জন্য Group নির্বাচন করো।");
          if (!questions.length) throw new Error("কমপক্ষে একটি প্রশ্ন যোগ করো।");
          for (let i=0;i<questions.length;i++) {
            const q=questions[i]; if(!q.question || q.options.some(x=>!x)) throw new Error("প্রশ্ন "+(i+1)+"-এর প্রশ্ন ও সব অপশন পূরণ করো।");
            const answers=Array.isArray(q.answer)?q.answer:[q.answer]; if(!answers.length || answers.some(x=>!Number.isInteger(x)||x<0||x>=q.options.length)) throw new Error("প্রশ্ন "+(i+1)+"-এর সঠিক উত্তর নির্বাচন করো।");
          }
          let image = record ? record.image_url || "" : ""; const newFile=files.image_url.input.files && files.image_url.input.files[0];
          if(newFile) image=await uploadFile(newFile,"exam-thumbnails");
          if(!image) throw new Error("Post Thumbnail নির্বাচন করো।");
          const row = { title:controls.title.value.trim(), caption:controls.caption.value.trim(), subject:controls.subject.value,
            chapter:String(controls.chapter.value.trim()), chapter_name:controls.chapter_name.value.trim(), duration:Math.max(1,Number(controls.duration.value||20)),
            questions, image_url:image || null, sort_order:Number(controls.sort_order.value||0), is_active:active.input.checked };
          if(admission) row.group_key=controls.group_key.value;
          else { row.program="class-"+controls.class_no.value; row.class_no=Number(controls.class_no.value); row.group_key=controls.group_key.value || null; }
          const result = record ? await db().from(cfg.table).update(row).eq("id",record.id) : await db().from(cfg.table).insert(row);
          if(result.error) throw result.error;
          if (window.CMAPushBroadcast) {
            window.CMAPushBroadcast.fromSave({ table: cfg.table, title: row.title, isNew: !record }).then(function (r) {
              if (r && !r.ok && !r.skipped && !r.deduped) {
                console.warn("push not sent:", r.reason);
                notify("Save hoyeche, kintu notification jayni: " + pushFailReason(r.reason), "error");
              }
            });
          }
          if(newFile && record && record.image_url) await removeFile(record.image_url);
          notify("MCQ পোস্ট সেভ হয়েছে।", "ok"); await after();
        } catch(error) { notify("সেভ হয়নি: "+error.message,"err"); save.disabled=false; }
      });
    }
    await load();
  }

  async function openGameChanger() {
    setWorkspace("Game Changer 2.0", "SSC/HSC ভিডিও কোর্স অথবা Admission-এর Exam, PDF ও Class পরিচালনা করো।");
    const host=$("workspace"); const grid=el("div","grid");
    [["SSC","ssc","SSC বিষয় ও অধ্যায়ের ভিডিও"],["HSC","hsc","HSC বিষয় ও অধ্যায়ের ভিডিও"],["Admission","admission","বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা"]].forEach(([title,key,desc])=>{
      const b=el("button","tile");b.type="button";b.append(el("span","ico",key==="admission"?"◇":"▣"),el("span","",title));b.append(el("small","",desc));b.addEventListener("click",()=>key==="admission"?openAdmissionMenu():openGameChangerBatch(key));grid.append(b);
    });host.append(grid);
  }
  async function openGameChangerBatch(batch, initialSubjectId) {
    setWorkspace("Game Changer • "+batch.toUpperCase(), "বিদ্যমান Subject বেছে নিয়ে Chapter Thumbnail, Chapter Name এবং ভিডিও Embed করো।");goUp=openGameChanger;
    const host=$("workspace");
    const back=makeButton("← Game Changer", "ghost", openGameChanger); host.append(back);
    const subjectSelect=selectControl([], ""); addField(host,"Select Subject",subjectSelect);
    const list=el("div");host.append(list);
    let subjects=[];
    async function load() {
      list.innerHTML="";list.append(el("div","loading","লোড হচ্ছে…"));
      try {
        const {data,error}=await db().from("free_subjects").select("*").eq("batch",batch).eq("is_active",true).order("sort_order",{ascending:true}).order("id", { ascending: true });
        if(error)throw error;subjects=data||[];
        subjectSelect.innerHTML="";const blank=el("option","","Select Subject");blank.value="";subjectSelect.append(blank);
        subjects.forEach(s=>{const o=el("option","",s.name);o.value=s.id;subjectSelect.append(o)});
        if (initialSubjectId) subjectSelect.value = String(initialSubjectId);
        list.innerHTML="";if(!subjects.length)list.append(el("div","empty","এই Batch-এ কোনো Subject নেই। আগে free_subjects টেবিলে Subject তৈরি করতে হবে।"));
        else await loadChapters();
      }catch(e){list.innerHTML="";list.append(el("div","empty","ডেটা লোড হয়নি: "+e.message));}
    }
    async function loadChapters() {
      list.innerHTML="";const sub=subjects.find(s=>String(s.id)===String(subjectSelect.value));
      if(!sub){list.append(el("div","empty","একটি Subject বেছে নাও।"));return;}
      try {
        const {data:chapters,error}=await db().from("free_chapters").select("*").eq("subject_id",sub.id).order("sort_order",{ascending:true}).order("id", { ascending: true });if(error)throw error;
        const ids=(chapters||[]).map(c=>c.id);let vids=[];
        if(ids.length){const {data,error:ve}=await db().from("free_videos").select("*").in("chapter_id",ids).order("sort_order",{ascending:true}).order("id", { ascending: true });if(ve)throw ve;vids= data||[];}
        list.innerHTML="";const actions=el("div","actions");actions.append(makeButton("+ নতুন Chapter / Video", "",()=>chapterForm(sub,null,loadChapters)));list.append(actions);
        if(!chapters.length){list.append(el("div","empty","এই Subject-এ কোনো Chapter নেই।"));return;}
        chapters.forEach(ch=>{
          const v=vids.find(x=>String(x.chapter_id)===String(ch.id));const item=el("article","item");const image=ch.thumbnail_url|| (v&&v.thumbnail_url);
          if(image){const im=el("img");im.src=image;item.append(im)}else item.append(el("div","thumb"));
          const info=el("div","info");info.append(el("b","",ch.name));info.append(el("small","",v?v.title+" • ভিডিও যুক্ত":"ভিডিও যুক্ত হয়নি"));item.append(info);
          const acts=el("div","acts");acts.append(makeButton("এডিট","ghost small",()=>chapterForm(sub,{chapter:ch,video:v},loadChapters)),makeButton("ডিলিট","danger small",async()=>{
            if(!confirm("এই Chapter এবং এর ভিডিও ডিলিট করবে?"))return;
            try{const {data:chapterVideos,error:ve}=await db().from("free_videos").select("id,thumbnail_url").eq("chapter_id",ch.id);if(ve)throw ve;for(const video of (chapterVideos||[])){await removeFile(video.thumbnail_url);const {error:de}=await db().from("free_videos").delete().eq("id",video.id);if(de)throw de;}await removeFile(ch.thumbnail_url);const {error:ce}=await db().from("free_chapters").delete().eq("id",ch.id);if(ce)throw ce;notify("Chapter ডিলিট হয়েছে।","ok");loadChapters();}catch(e){notify("ডিলিট হয়নি: "+e.message,"err")}
          }));item.append(acts);list.append(item);
        });
      }catch(e){list.innerHTML="";list.append(el("div","empty","Chapter লোড হয়নি: "+e.message));}
    }
    async function chapterForm(sub,existing,after) {
      host.innerHTML="";goUp=()=>openGameChangerBatch(batch,sub.id);host.append(makeButton("← Subject List","ghost",goUp));
      const f=el("form","panel");f.style.boxShadow="none";f.append(el("h3","",existing?"Chapter / Video এডিট":"নতুন Chapter / Video"));
      const ch=existing&&existing.chapter, v=existing&&existing.video;
      const name=addField(f,"Chapter Name",textControl(ch&&ch.name,"অধ্যায়ের নাম"));
      const thumb=fileControl("Chapter Thumbnail","image/*",ch&&ch.thumbnail_url);addField(f,"Chapter Thumbnail",thumb.wrap);
      const title=addField(f,"Chapter Title / Video Title",textControl(v&&v.title,"ভিডিওর শিরোনাম"));
      const embed=addField(f,"Embed Video (YouTube URL)",textControl(v&&v.youtube_url,"YouTube link"));
      const sort=addField(f,"Sort Order",textControl(ch?ch.sort_order:0,"0","number"));
      const active=checkboxLine("স্টুডেন্টদের দেখাও",ch?ch.is_active!==false:true);f.append(active.line);
      const acts=el("div","actions");const save=el("button","btn","সেভ করো");save.type="submit";acts.append(save,makeButton("বাতিল","ghost",after));f.append(acts);host.append(f);
      f.addEventListener("submit",async e=>{
        e.preventDefault();save.disabled=true;
        try{
          if(!name.value.trim()||!title.value.trim()||!embed.value.trim())throw new Error("Chapter Name, Video Title এবং YouTube link পূরণ করো।");
          if(videoError(embed.value.trim()))throw new Error(videoError(embed.value.trim()));
          let image=ch&&ch.thumbnail_url||"";const file=thumb.input.files&&thumb.input.files[0];if(file)image=await uploadFile(file,"game-changer-thumbnails");
          if(!image)throw new Error("Chapter Thumbnail নির্বাচন করো।");
          const row={subject_id:sub.id,name:name.value.trim(),thumbnail_url:image||null,sort_order:Number(sort.value||0),is_active:active.input.checked};
          let chapterId=ch&&ch.id;
          if(ch){const {error}=await db().from("free_chapters").update(row).eq("id",ch.id);if(error)throw error;}
          else {const {data,error}=await db().from("free_chapters").insert(row).select("id").single();if(error)throw error;chapterId=data.id;}
          const videoRow={chapter_id:chapterId,title:title.value.trim(),youtube_url:embed.value.trim(),thumbnail_url:image||null,sort_order:Number(sort.value||0),is_active:active.input.checked};
          let videoResult;
          if(v) videoResult=await db().from("free_videos").update(videoRow).eq("id",v.id);
          else videoResult=await db().from("free_videos").insert(videoRow);
          if(videoResult.error)throw videoResult.error;
          if (window.CMAPushBroadcast) {
            window.CMAPushBroadcast.fromSave({ table: "free_videos", title: title.value.trim(), isNew: !v }).then(function (r) {
              if (r && !r.ok && !r.skipped && !r.deduped) {
                console.warn("push not sent:", r.reason);
                notify("Save hoyeche, kintu notification jayni: " + pushFailReason(r.reason), "error");
              }
            });
          }
          if(file&&ch&&ch.thumbnail_url)await removeFile(ch.thumbnail_url);
          notify("Game Changer Chapter ও Video সেভ হয়েছে।","ok");await openGameChangerBatch(batch, sub.id);
        }catch(err){notify("সেভ হয়নি: "+err.message,"err");save.disabled=false;}
      });
    }
    subjectSelect.addEventListener("change",loadChapters);await load();
  }
  async function openAdmissionMenu() {
    setWorkspace("Game Changer • Admission", "প্রথমে বিভাগ, তারপর Exam / PDF / Class বেছে নাও।");goUp=openGameChanger;
    const host=$("workspace");const groups=el("div","grid");
    GROUPS.forEach(([key,name])=>{const b=el("button","tile");b.type="button";b.append(el("span","ico","◇"),el("span","",name),el("small","","এই বিভাগের Admission content"));b.addEventListener("click",()=>openAdmissionOptions(key,name));groups.append(b)});host.append(makeButton("← Game Changer","ghost",openGameChanger),groups);
  }
  async function openAdmissionOptions(group,label) {
    setWorkspace("Admission • "+label, "কী ধরনের পোস্ট তৈরি করবে?");goUp=openAdmissionMenu;const host=$("workspace");host.append(makeButton("← বিভাগসমূহ","ghost",openAdmissionMenu));const grid=el("div","grid");
    [["Exam","admission-exam","Timed MCQ exam"],["PDF","admission-pdf","PDF file upload"],["Class","admission-class","Video class embed"]].forEach(([name,key,desc])=>{const b=el("button","tile");b.type="button";b.append(el("span","ico",name==="Exam"?"✎":name==="PDF"?"▤":"▷"),el("span","",name),el("small","",desc));b.addEventListener("click",()=>{
      if(key==="admission-exam")openMCQManager("admission",group);
      if(key==="admission-pdf")openListManager({area:key,table:"admission_sheets",title:"Admission • PDF",description:"নতুন PDF, Thumbnail ও Title যুক্ত করো।",folder:"admission-pdf",filter:{group_key:group},orderBy:"sort_order",fields:[{key:"title",label:"PDF Title",required:true},{key:"caption",label:"Description",type:"textarea"},{key:"thumbnail_url",label:"PDF Thumbnail",type:"file",accept:"image/*",required:true},{key:"pdf_url",label:"PDF Upload",type:"file",accept:"application/pdf",required:true},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["thumbnail_url","pdf_url"],itemSub:r=>r.pdf_url?"PDF যুক্ত আছে":"PDF নেই",backLabel:"Admission Options",onBack:()=>openAdmissionOptions(group,label)});
      if(key==="admission-class")openListManager({area:key,table:"admission_classes",title:"Admission • Classes",description:"ভিডিও embed ও thumbnail দিয়ে ক্লাস পোস্ট করো।",folder:"admission-classes",filter:{group_key:group},orderBy:"sort_order",fields:[{key:"title",label:"Class Title",required:true},{key:"description",label:"Description",type:"textarea"},{key:"thumbnail_url",label:"Select Post Thumbnail",type:"file",accept:"image/*",required:true},{key:"youtube_url",label:"Embed Video (YouTube URL)",required:true},{key:"teacher_name",label:"Teacher Name"},{key:"teacher_photo_url",label:"Teacher Photo",type:"file",accept:"image/*"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["thumbnail_url","teacher_photo_url"],backLabel:"Admission Options",onBack:()=>openAdmissionOptions(group,label)});
    });grid.append(b)});host.append(grid);
  }

  async function openFreeHomeManager() {
    openListManager({area:"free-home",table:"free_videos",title:"Homepage • Free Classes",description:"SSC/HSC বেছে YouTube video যোগ করো। স্টুডেন্টরা কার্ডে ক্লিক করলে ভিডিও ও Comments page খুলবে।",filter:{is_homepage:true},orderBy:"sort_order",folder:"homepage-free-classes",fields:[{key:"batch",label:"Select Class",type:"select",options:[["ssc","SSC"],["hsc","HSC"]],required:true},{key:"title",label:"Video Title",required:true},{key:"youtube_url",label:"Embed Video (YouTube URL)",required:true,validate:videoError},{key:"thumbnail_url",label:"Post Thumbnail",type:"file",accept:"image/*"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],transform:(p)=>({is_homepage:true,chapter_id:null}),fileKeys:["thumbnail_url"]});
  }
  async function openBanners() {
    openListManager({area:"banners",table:"banners",title:"Banner Management",description:"নতুন banner upload করলে Homepage-এর একদম শুরুর slider-এ দেখাবে।",orderBy:"sort_order",folder:"banners",fields:[{key:"alt_text",label:"Banner Name / Alt Text",required:true},{key:"image_url",label:"Select Banner Image",type:"file",accept:"image/*",required:true},{key:"link_url",label:"Optional Link URL",placeholder:"https://..."},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url"]});
  }
  async function openNotifications() {
    setWorkspace("Push Notifications", "Notun Free Class / PDF / Teacher / Exam / Story add korle notification AUTOMATIC shob user er phone e jay. Onno kono custom notification pathate chaile niche likhe Send dao.");
    const host=$("workspace");
    // Sheshe pathano notification er folafol — koto phone e gelo, mot
    // koto phone subscribe kore ache. 0 ta phone mane keu bell chap diye
    // notification ON kore nai — tokhon karor phone ei jabe na.
    const statusBox = el("div", "panel"); statusBox.style.boxShadow = "none";
    function renderLast() {
      var last = (window.CMAPushBroadcast && window.CMAPushBroadcast.lastResult) ? window.CMAPushBroadcast.lastResult() : null;
      var html = "";
      if (!last) {
        html = "Ekhono ekhan theke kono notification pathano hoy ni. Pathanor por ekhane folafol dekhabe.";
      } else {
        var when = last.at ? new Date(last.at).toLocaleString("en-GB", { hour12: false }) : "";
        if (last.ok) {
          html = "<b>Sheshe pathano:</b> Web/PWA " + (last.sent || 0) + " ta phone e geche" + (last.failed ? " (" + last.failed + " ta fail)" : "") + " — mot " + (last.subscriptions != null ? last.subscriptions : "?") + " ta phone subscribe kore ache; APK (FCM) " + (last.fcm_sent || 0) + " ta phone e geche — mot " + (last.fcm_tokens != null ? last.fcm_tokens : "?") + " ta APK token. <small>(" + when + ")</small>";
          if (last.fcm_note) html += "<br><small>APK: " + last.fcm_note + "</small>";
          if (last.subscriptions === 0) html += "<br><b style='color:#C92A44'>Ekhono kono phone subscribe kore nai!</b> User der Account page theke bell (My Account card er upore dan kunay) chap diye notification ON korte hobe — na hole karo phone e notification jabe na.";
        } else {
          html = "<b>Sheshe pathano jayni:</b> " + pushFailReason(last.reason) + " <small>(" + when + ")</small>";
        }
      }
      statusBox.innerHTML = html;
    }
    renderLast();
    host.append(statusBox);
    const PRESETS=[
      ["New Features",   "New Features Are here",            "Let's explore it",                                  "?"],
      ["New class",      "Hey SSC/HSC/Admission batch",      "New class is here for you",                         "?page=online-ssc"],
      ["Course updated", "Course updated",                   "New class is here for you",                         "?page=online-ssc"],
      ["New PDF",        "New PDF is here",                  "Your guide chapter PDF is out now",                 "?page=guide"],
      ["New teachers",   "New teachers are here",            "Who is this? Let's visit",                          "?page=teachers"],
      ["Free class",     "Free class is here for you",       "Class 6/7/8/9/10/11-12 / SSC / HSC free class",     "?page=home"],
      ["Success story",  "Let's see another student's success story", "Get inspired - watch now",                 "?"],
      ["Nexa",           "Hello, I am Nexa",                 "Can I help you?",                                   "?page=demo-ai"],
      ["Exam",           "Are you ready?",                   "Your exam paper is waiting, prove yourself",        "?page=exam-choose"],
      ["Custom",         "",                                 "",                                                  "?"]
    ];
    const form=el("form","panel");form.style.boxShadow="none";
    const preset=selectControl(PRESETS.map((p,i)=>[String(i),p[0]]),"0",false);addField(form,"Template",preset);
    const title=addField(form,"Title",textControl("","Notification title"));
    const body=addField(form,"Message",areaControl("","Notification message"));
    const page=addField(form,"Kothay niye jabe (link)",textControl("?","?page=teachers"),"Faka/? mane home page");
    function fill(){const p=PRESETS[Number(preset.value)];title.value=p[1];body.value=p[2];page.value=p[3];}
    preset.addEventListener("change",fill);fill();
    const send=el("button","btn","Send to everyone");send.type="submit";form.append(send);host.append(form);
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      if(!title.value.trim()||!body.value.trim()){notify("Title ar Message dao","error");return;}
      if(!confirm("Shob user ke ei notification pathabe. Sure?"))return;
      send.disabled=true;
      try{
        const {data: bc, error}=await db().from("app_broadcasts").insert({title:title.value.trim(),body:body.value.trim(),page:page.value.trim()||"?"}).select("id").single();
        if(error)throw error;
        // Asol phone notification — Edge Function (send-push) ke call.
        // Age shudhu table e row jomto, keu phone e pathato na — eitai chilo asol bug.
        var pushRes = { ok: false, reason: "push-broadcast-missing" };
        if (window.CMAPushBroadcast) {
          pushRes = await window.CMAPushBroadcast.send({
            title: title.value.trim(), body: body.value.trim(),
            page: page.value.trim() || "?", broadcast_id: bc && bc.id
          });
        }
        if (pushRes.ok) {
          if ((pushRes.sent || 0) > 0) notify("Notification pathano hoyeche (" + pushRes.sent + " ta phone, mot " + (pushRes.subscriptions != null ? pushRes.subscriptions : "?") + " ta subscribe kore ache)", "success");
          else if (pushRes.subscriptions === 0) notify("Broadcast save hoyeche, kintu kono phone subscribe kore nai (0 ta phone) — age Account page theke bell chap diye notification ON koro, tarpor abar pathao.", "error");
          else notify("Broadcast save hoyeche, kintu 0 ta phone e gelo (" + (pushRes.failed || 0) + " ta fail) — abar try koro.", "error");
        } else notify("Broadcast save hoyeche, kintu phone e push jayni: " + pushFailReason(pushRes.reason), "error");
      }catch(err){notify("Pathano jayni: "+err.message,"error");}
      renderLast();
      send.disabled=false;
    });
  }
  // ---------- Point Management: Point Exchange + Point Value ----------
  // Management-er "Point Exchange" ekhon "Point Management" — vitor-e
  // 2-ta tab: (1) Point Exchange — redeem approve/cancel (ager system);
  // (2) Point Value — kun section-e koto point pawa jabe, oita bodlano.
  async function openPointManagement() {
    setWorkspace("Point Management", "Point Exchange (redeem approve / cancel) o Point Value (kun section-e koto point) — 2-ta ekhane.");
    const host = $("workspace");
    let tab = "exchange";
    const nav = el("div", "subnav");
    const body = el("div");
    host.append(nav, body);
    function renderNav() {
      nav.innerHTML = "";
      [["exchange", "Point Exchange"], ["value", "Point Value"]].forEach(function (t) {
        const b = el("button", "btn small" + (tab === t[0] ? "" : " ghost"), t[1]);
        b.type = "button";
        b.addEventListener("click", function () { tab = t[0]; renderNav(); renderBody(); });
        nav.appendChild(b);
      });
    }
    async function renderBody() {
      body.innerHTML = "";
      if (tab === "exchange") await renderPointExchange(body);
      else await renderPointValues(body);
    }
    renderNav();
    await renderBody();
  }

  // ---------- Point Value: kun section-e koto point ----------
  // 5-ta value bodlano jay (cma_point_settings table): video bundle,
  // post, comment, redeem minimum, redeem rate. Save korle shob jaygay
  // (video gift, post/comment claim, redeem form + RPC) notun value
  // kaj korbe. Exam (percent = point) ar Ranking gift fixed — bodlano
  // jay na, niche sudhu janano ache.
  async function renderPointValues(host) {
    host.append(el("div", "tiny", "Kun section-e koto point pawa jabe — ekhane bodle dile shob jaygay (video, post, comment, redeem) notun value kaj korbe."));
    const list = el("div");
    host.appendChild(list);
    list.append(el("div", "loading", "Point value load hocche…"));
    let rows;
    try {
      const res = await db().from("cma_point_settings").select("key,value,label").order("key");
      if (res.error) throw res.error;
      rows = res.data || [];
    } catch (e) {
      list.innerHTML = "";
      list.append(el("div", "empty", "Point value load kora jayni: " + (e.message || e) + " — SQL chalao: supabase/point-settings-setup.sql"));
      return;
    }
    const FIELDS = [
      { key: "video_points", label: "Video — puro video + comment korle", suffix: "point" },
      { key: "post_points", label: "Community post korle", suffix: "point" },
      { key: "comment_points", label: "Community comment korle", suffix: "point" },
      { key: "redeem_min_points", label: "Redeem minimum", suffix: "point" },
      { key: "redeem_points_per_taka", label: "Redeem — ৳1-er jonno", suffix: "point" }
    ];
    const byKey = {};
    rows.forEach(function (r) { byKey[r.key] = Number(r.value); });
    list.innerHTML = "";
    const inputs = {};
    FIELDS.forEach(function (f) {
      const row = el("div", "panel");
      row.style.boxShadow = "none";
      const lab = el("label", "", f.label);
      lab.style.display = "block";
      lab.style.fontWeight = "700";
      lab.style.marginBottom = "6px";
      const inp = document.createElement("input");
      inp.type = "number";
      inp.min = "1";
      inp.step = "1";
      inp.value = String(byKey[f.key] != null ? byKey[f.key] : "");
      inp.style.cssText = "width:140px;padding:10px 12px;border:1.5px solid #E8DEDD;border-radius:12px;font:inherit;font-size:15px;font-weight:800";
      inputs[f.key] = inp;
      row.append(lab, inp, el("span", "tiny", " " + f.suffix));
      list.appendChild(row);
    });
    const fixed = el("div", "panel");
    fixed.style.boxShadow = "none";
    fixed.innerHTML = "<b>Exam:</b> joto percent, toto point (100% = 100 point) — eta fixed niyom, bodlano jay na.<br><b>Ranking gift:</b> Top-3 gift-er point (50 / 100) gift option-e fixed.";
    list.appendChild(fixed);
    const save = el("button", "btn", "Save Point Value");
    save.type = "button";
    save.style.marginTop = "12px";
    save.addEventListener("click", async function () {
      const vals = {};
      for (const f of FIELDS) {
        const v = Math.floor(Number(inputs[f.key].value) || 0);
        if (v <= 0) { notify(f.label + " — 1 ba tar beshi point dao.", "err"); return; }
        vals[f.key] = v;
      }
      save.disabled = true;
      try {
        const upserts = Object.keys(vals).map(function (k) { return { key: k, value: vals[k] }; });
        const res = await db().from("cma_point_settings").upsert(upserts, { onConflict: "key" });
        if (res.error) throw res.error;
        if (window.CMAPoints && window.CMAPoints.refreshSettings) await window.CMAPoints.refreshSettings();
        notify("Point value save hoyeche — notun value ekhon theke kaj korbe.", "ok");
      } catch (e) {
        notify("Save kora jayni: " + (e.message || e), "err");
      }
      save.disabled = false;
    });
    list.appendChild(save);
  }

  // ---------- Point Exchange: redeem request approve / cancel ----------
  // Point Management-er 1st tab theke call hoy (host = tab-er body).
  async function renderPointExchange(host) {
    let filter = "all";
    async function load() {
      host.innerHTML = "";
      const filters = el("div", "subnav");
      [["all", "Shob"], ["pending", "Pending"], ["approved", "Approved"], ["cancelled", "Cancelled"]].forEach(function (f) {
        const b = el("button", "btn small" + (filter === f[0] ? "" : " ghost"), f[1]);
        b.type = "button";
        b.addEventListener("click", function () { filter = f[0]; load(); });
        filters.appendChild(b);
      });
      host.appendChild(filters);
      const list = el("div");
      host.appendChild(list);
      list.append(el("div", "loading", "Request load hocche…"));
      try {
        let q = db().from("cma_point_redeems").select("*").order("created_at", { ascending: false }).limit(50);
        if (filter !== "all") q = q.eq("status", filter);
        const { data, error } = await q;
        if (error) throw error;
        list.innerHTML = "";
        if (!data || !data.length) {
          list.append(el("div", "empty", "Kono redeem request nai."));
          return;
        }
        for (const r of data) {
          const card = el("div", "panel");
          card.style.boxShadow = "none";
          let balTxt = "";
          try {
            if (window.CMAPoints) {
              const bal = await window.CMAPoints.getUserBalance(r.user_id);
              balTxt = " • Balance: " + bal + " point";
            }
          } catch (e) {}
          const title = el("div", "", (r.user_name || "Student") + " • " + (r.user_email || ""));
          title.style.fontWeight = "800";
          const badgeColor = r.status === "approved" ? "#12684e" : r.status === "cancelled" ? "#a8242b" : "#8a6d00";
          const badgeText = r.status === "approved" ? "Approved" : r.status === "cancelled" ? "Cancelled" : "Pending";
          const meta = el("div", "tiny", r.points + " point  •  ৳" + r.taka + "  •  " + (r.method === "bkash" ? "bKash" : "Nagad") + "  •  " + r.number + "  •  " + new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + balTxt + "  •  ");
          const st = el("span", "", badgeText);
          st.style.color = badgeColor;
          st.style.fontWeight = "800";
          meta.appendChild(st);
          card.append(title, meta);
          if (r.status === "pending") {
            const acts = el("div", "actions");
            const okBtn = el("button", "btn", "Approve");
            okBtn.type = "button";
            const noBtn = el("button", "btn danger", "Cancel");
            noBtn.type = "button";
            okBtn.addEventListener("click", async function () {
              if (!confirm("৳" + r.taka + " " + (r.method === "bkash" ? "bKash" : "Nagad") + " (" + r.number + ") — taka pathiye diyecho to?")) return;
              okBtn.disabled = true; noBtn.disabled = true;
              try {
                const res = await db().rpc("decide_redeem", { p_redeem_id: r.id, p_approve: true });
                if (res.error) throw res.error;
                if (!res.data || !res.data.ok) throw new Error((res.data && res.data.error) || "Approve kora jayni");
                if (window.CMAPushBroadcast) {
                  await window.CMAPushBroadcast.send({
                    title: "Point Redeem Approved",
                    body: "Tomar " + r.points + " point redeem approve hoise — ৳" + r.taka + " tomar " + (r.method === "bkash" ? "bKash" : "Nagad") + " number-e pathano hocche.",
                    page: "?page=account",
                    user_id: r.user_id
                  });
                }
                notify("Approve hoyeche — user ke notification pathano hoyeche.", "ok");
                load();
              } catch (e) {
                notify("Approve kora jayni: " + (e.message || e), "err");
                okBtn.disabled = false; noBtn.disabled = false;
              }
            });
            noBtn.addEventListener("click", async function () {
              if (!confirm("Ei redeem request cancel korbe? Point user-er balance-e ferot jabe.")) return;
              okBtn.disabled = true; noBtn.disabled = true;
              try {
                const res = await db().rpc("decide_redeem", { p_redeem_id: r.id, p_approve: false });
                if (res.error) throw res.error;
                if (!res.data || !res.data.ok) throw new Error((res.data && res.data.error) || "Cancel kora jayni");
                if (window.CMAPushBroadcast) {
                  await window.CMAPushBroadcast.send({
                    title: "Point Redeem Cancelled",
                    body: "Tomar " + r.points + " point-er redeem request cancel hoise — point tomar balance-e ferot geche.",
                    page: "?page=account",
                    user_id: r.user_id
                  });
                }
                notify("Cancel hoyeche — point ferot geche, user ke notification pathano hoyeche.", "ok");
                load();
              } catch (e) {
                notify("Cancel kora jayni: " + (e.message || e), "err");
                okBtn.disabled = false; noBtn.disabled = false;
              }
            });
            acts.append(okBtn, noBtn);
            card.appendChild(acts);
          }
          list.appendChild(card);
        }
      } catch (error) {
        list.innerHTML = "";
        list.append(el("div", "empty", "Request load kora jayni: " + error.message + setupHint(error)));
      }
    }
    await load();
  }

  // ---------- Gift Management: Ranking Top-3 gift claim msg ----------
  // Student Top 3-e uthe gift claim korle (story video link, banner
  // profile, creator, discount) cma_gift_claims-e msg ashe. Admin
  // ekhane review kore status bodlay: Pending → Reviewed → Done.
  // Story video review kore Homepage-er "শিক্ষার্থীরা যা বলছে"
  // section-e add korte hoy; banner profile homepage banner-e.
  async function openGiftManagement() {
    setWorkspace("Gift Management", "Ranking Top-3 gift claim-er msg-gula ekhane ashe — story video review kore homepage-e add koro, banner profile homepage banner-e boshao.");
    const host = $("workspace");
    const GIFT_LABELS = { points50: "50 Points", creator: "Creator for 1 Day", points100: "100 Points", discount50: "50% Off Any Course", story: "Share Your Story", banner: "Profile on Banner" };
    let filter = "all";
    async function load() {
      host.innerHTML = "";
      const filters = el("div", "subnav");
      [["all", "Shob"], ["pending", "Pending"], ["reviewed", "Reviewed"], ["done", "Done"]].forEach(function (f) {
        const b = el("button", "btn small" + (filter === f[0] ? "" : " ghost"), f[1]);
        b.type = "button";
        b.addEventListener("click", function () { filter = f[0]; load(); });
        filters.appendChild(b);
      });
      host.appendChild(filters);
      const list = el("div");
      host.appendChild(list);
      list.append(el("div", "loading", "Gift claim load hocche…"));
      try {
        let q = db().from("cma_gift_claims").select("*").order("created_at", { ascending: false }).limit(50);
        if (filter !== "all") q = q.eq("status", filter);
        const { data, error } = await q;
        if (error) throw error;
        list.innerHTML = "";
        if (!data || !data.length) {
          list.append(el("div", "empty", "Kono gift claim nai."));
          return;
        }
        for (const r of data) {
          const card = el("div", "panel");
          card.style.boxShadow = "none";
          const title = el("div", "", (r.user_name || "Student") + " • ID: " + (r.member_id || "") + " • " + (r.user_email || ""));
          title.style.fontWeight = "800";
          const giftLabel = GIFT_LABELS[r.gift_type] || r.gift_type;
          const badgeColor = r.status === "done" ? "#12684e" : r.status === "reviewed" ? "#0369A1" : "#8a6d00";
          const badgeText = r.status === "done" ? "Done" : r.status === "reviewed" ? "Reviewed" : "Pending";
          const meta = el("div", "tiny", giftLabel + "  •  " + (r.class_no ? "Class " + r.class_no : "") + (r.subject ? " • " + r.subject : "") + (r.rank ? " • Rank #" + r.rank : "") + "  •  " + new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + "  •  ");
          const st = el("span", "", badgeText);
          st.style.color = badgeColor;
          st.style.fontWeight = "800";
          meta.appendChild(st);
          card.append(title, meta);
          const det = (r.details && typeof r.details === "object") ? r.details : {};
          if (r.gift_type === "story" && det.video_url) {
            const v = el("div", "tiny", "Video link: ");
            const a = el("a", "", det.video_url);
            a.href = safeUrl(det.video_url) || "#";
            a.target = "_blank";
            a.rel = "noopener";
            v.appendChild(a);
            card.appendChild(v);
            card.append(el("div", "tiny", "Video-ta review kore Homepage-er “শিক্ষার্থীরা যা বলছে” section-e add koro, tarpor Done mark koro."));
          } else if (r.gift_type === "banner") {
            card.append(el("div", "tiny", "Profile banner-e dekhate hobe — " + (r.user_name || "student") + " (Rank #" + (r.rank || "?") + "). Homepage banner-e profile add kore Done mark koro."));
          } else if (r.gift_type === "creator") {
            card.append(el("div", "tiny", "Creator gift claim — claim-er somoy theke 24 ghonta Creator Panel-e post korte parbe (auto)."));
          } else if (r.gift_type === "discount50") {
            card.append(el("div", "tiny", "50% off grant — paid course ashle course kinte gele ordhek dam apply hobe."));
          }
          if (r.user_id) {
            const p = el("div", "tiny", "");
            const pl = el("a", "", "Profile dekho");
            pl.href = "./?page=community-profile&userId=" + encodeURIComponent(r.user_id);
            pl.target = "_blank";
            pl.rel = "noopener";
            p.appendChild(pl);
            card.appendChild(p);
          }
          if (r.status !== "done") {
            const acts = el("div", "actions");
            if (r.status === "pending") {
              const rvBtn = el("button", "btn", "Reviewed");
              rvBtn.type = "button";
              rvBtn.addEventListener("click", async function () {
                rvBtn.disabled = true;
                try {
                  const res = await db().from("cma_gift_claims").update({ status: "reviewed" }).eq("id", r.id);
                  if (res.error) throw res.error;
                  notify("Reviewed mark kora hoyeche.", "ok");
                  load();
                } catch (e) {
                  notify("Update kora jayni: " + (e.message || e), "err");
                  rvBtn.disabled = false;
                }
              });
              acts.append(rvBtn);
            }
            const doneBtn = el("button", "btn", "Done");
            doneBtn.type = "button";
            doneBtn.addEventListener("click", async function () {
              doneBtn.disabled = true;
              try {
                const res = await db().from("cma_gift_claims").update({ status: "done" }).eq("id", r.id);
                if (res.error) throw res.error;
                notify("Done mark kora hoyeche.", "ok");
                load();
              } catch (e) {
                notify("Update kora jayni: " + (e.message || e), "err");
                doneBtn.disabled = false;
              }
            });
            acts.append(doneBtn);
            card.appendChild(acts);
          }
          list.appendChild(card);
        }
      } catch (error) {
        list.innerHTML = "";
        list.append(el("div", "empty", "Gift claim load kora jayni: " + error.message + setupHint(error)));
      }
    }
    await load();
  }

  async function openTeachers() {
    openListManager({area:"teachers",table:"cma_teachers",title:"Teacher Management",description:"Photo, Name, Subject, Number ও Community User ID দাও — Teacher নিজে থেকেই Homepage ও Teachers page দুই জায়গায় চলে যাবে।",orderBy:"sort_order",folder:"teachers",active:false,fields:[{key:"photo_url",label:"Teacher Photo",type:"file",accept:"image/*",required:true},{key:"name",label:"Teacher Name",required:true},{key:"subject",label:"Subject",required:true},{key:"phone",label:"Number (নম্বর)",type:"tel",placeholder:"যেমন: 01XXXXXXXXX",hint:"Teacher card-এর নম্বর row-এ দেখাবে; ফাঁকা থাকলে ওই row-এ দাগ দেখাবে।"},{key:"community_user_id",label:"Community User ID",placeholder:"না থাকলে ফাঁকা রাখো",validate:v=>!v||/^[0-9a-f]{8}$/i.test(v)||UUID.test(v)?"":"Community User ID সঠিক নয়। Profile-এর ৮ অক্ষরের Member ID দাও, অথবা ফাঁকা রাখো।",resolve:async v=>{if(!v||UUID.test(v))return v;const found=await findProfiles(v);if(found.length!==1)throw new Error("এই Member ID-এর কোনো user পাওয়া যায়নি।");return found[0].user_id;}},{key:"sort_order",type:"number",label:"Sort Order (ছোট সংখ্যা আগে দেখাবে; ফাঁকা/০ দিলে সবার শেষে বসবে)",placeholder:"যেমন: 1"}],transform:(p,record)=>Object.assign({show_on_homepage:true,show_on_teachers_page:true,is_active:true,community_user_id:p.community_user_id||null,phone:p.phone||null},{}),fileKeys:["photo_url"],itemTitle:r=>r.name,itemSub:r=>r.subject||""});
  }
  const videoError = v => window.CMAVideo.parse(v) ? "" : "ভিডিও লিংকটি চেনা যাচ্ছে না। YouTube ভিডিওর Share → Copy link থেকে লিংক দাও (Channel লিংক নয়)।";
  async function openStories() {
    openListManager({area:"stories",table:"student_stories",title:"শিক্ষার্থীরা যা বলছে",description:"YouTube video embed করো; ভিডিওটি Homepage testimonial carousel-এ দেখাবে।",orderBy:"sort_order",folder:"student-stories",fields:[{key:"title",label:"Story Title",required:true},{key:"student_name",label:"Student Name"},{key:"class_label",label:"Class / Batch"},{key:"video_url",label:"Video Embed URL",required:true,validate:videoError},{key:"thumbnail_url",label:"Video Thumbnail (optional)",type:"file",accept:"image/*"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["thumbnail_url"],itemSub:r=>[r.student_name,r.class_label].filter(Boolean).join(" • ")});
  }

  // Guide hierarchy: Guide post -> guide_items (Subjects) -> guide_chapters (Chapters + PDF)
  async function openGuides() {
    openListManager({area:"guides",table:"guide_posts",title:"Lecture Sheet",description:"Guide নাম, Thumbnail ও PDF তৈরি করো; চাইলে Subject/Chapter-এ আলাদা PDF-ও যোগ করতে পারো।",orderBy:"sort_order",folder:"guide",fields:[{key:"title",label:"Select Name / Guide Title",required:true},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Guide Thumbnail",type:"file",accept:"image/*",required:true},{key:"pdf_url",label:"PDF Upload (ঐচ্ছিক)",type:"file",accept:"application/pdf"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url","pdf_url"],itemSub:r=>r.pdf_url?"PDF যুক্ত আছে":"PDF যুক্ত হয়নি",beforeDelete:async post=>{const {data:subjects,error}=await db().from("guide_items").select("id,image_url,pdf_url").eq("post_id",post.id);if(error)throw error;for(const subject of (subjects||[])){const {data:chapters,error:ce}=await db().from("guide_chapters").select("image_url,pdf_url").eq("subject_id",subject.id);if(ce)throw ce;for(const ch of (chapters||[])){await removeFile(ch.image_url);await removeFile(ch.pdf_url);}const {error:de}=await db().from("guide_chapters").delete().eq("subject_id",subject.id);if(de)throw de;await removeFile(subject.image_url);await removeFile(subject.pdf_url);}const {error:di}=await db().from("guide_items").delete().eq("post_id",post.id);if(di)throw di;},childAction:{label:"Subjects",run:post=>openGuideSubjects(post)}});
  }
  async function openGuideSubjects(post) {
    openListManager({area:"guide-subjects",table:"guide_items",title:"Guide • "+post.title+" • Subjects",description:"এই Guide-এর subject name, thumbnail ও PDF যোগ করো। Subject-এ PDF দিলে সেটাই সরাসরি দেখাবে; Chapter ভাগ করতে চাইলে Chapters-এ যাও।",filter:{post_id:post.id},orderBy:"sort_order",folder:"guide-subjects",fields:[{key:"title",label:"Subject Name",required:true},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Subject Thumbnail",type:"file",accept:"image/*",required:true},{key:"pdf_url",label:"PDF Upload (ঐচ্ছিক)",type:"file",accept:"application/pdf"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url","pdf_url"],itemSub:r=>r.pdf_url?"PDF যুক্ত আছে":"PDF যুক্ত হয়নি",beforeDelete:async subject=>{const {data:chapters,error}=await db().from("guide_chapters").select("image_url,pdf_url").eq("subject_id",subject.id);if(error)throw error;for(const ch of (chapters||[])){await removeFile(ch.image_url);await removeFile(ch.pdf_url);}const {error:de}=await db().from("guide_chapters").delete().eq("subject_id",subject.id);if(de)throw de;},childAction:{label:"Chapters",run:subject=>openGuideChapters(post,subject)},backLabel:"Guide List",onBack:openGuides});
  }
  async function openGuideChapters(post,subject) {
    openListManager({area:"guide-chapters",table:"guide_chapters",title:"Guide • "+subject.title+" • Chapters",description:"Chapter Name, Thumbnail এবং PDF ফাইল যোগ করো।",filter:{subject_id:subject.id},orderBy:"sort_order",folder:"guide-chapters",fields:[{key:"title",label:"Chapter Name",required:true},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Chapter Thumbnail",type:"file",accept:"image/*",required:true},{key:"pdf_url",label:"PDF Upload",type:"file",accept:"application/pdf",required:true},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url","pdf_url"],itemSub:r=>r.pdf_url?"PDF যুক্ত আছে":"PDF যুক্ত হয়নি",backLabel:"Subject List",onBack:()=>openGuideSubjects(post)});
  }

  // ---------- Community user খোঁজা: Member ID (8), পুরো ID অথবা নাম ----------
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const memberId = id => String(id || "").slice(0, 8).toUpperCase();
  async function findProfiles(text) {
    const term = String(text || "").trim();
    let query = db().from("cma_community_profiles").select("user_id,full_name,avatar_url,institution");
    if (UUID.test(term)) query = query.eq("user_id", term.toLowerCase());
    else if (/^[0-9a-f]{8}$/i.test(term)) {
      const low = term.toLowerCase();
      query = query.gte("user_id", low + "-0000-0000-0000-000000000000").lte("user_id", low + "-ffff-ffff-ffff-ffffffffffff");
    } else query = query.ilike("full_name", "%" + term.replace(/[%_\\]/g, "\\$&") + "%");
    const { data, error } = await query.limit(30);
    if (error) throw error;
    return data || [];
  }
  async function profilesById(ids) {
    const map = {};
    if (!ids.length) return map;
    const { data, error } = await db().from("cma_community_profiles").select("user_id,full_name,avatar_url,institution").in("user_id", ids);
    if (error) throw error;
    (data || []).forEach(p => { map[p.user_id] = p; });
    return map;
  }
  // Member ID-te chaple oi user-er Community profile khule
  function memberLink(userId) {
    const a = el("a", "member-link", memberId(userId));
    a.href = "./?page=community-profile&userId=" + encodeURIComponent(userId);
    a.title = "Community profile দেখো";
    return a;
  }
  const nameOf = p => (p && p.full_name) || "নাম নেই";
  const setupHint = error => /cma_exam_results|schema cache|does not exist|row-level security/i.test(error.message || "")
    ? " (Supabase-এ supabase/admin-history-permission.sql run করা হয়েছে কি না দেখো।)" : "";
  function searchBar(placeholder, onSearch) {
    const form = el("form", "field"); const input = textControl("", placeholder, "search");
    const button = el("button", "btn small", "খোঁজো"); button.type = "submit";
    form.append(input, button);
    form.addEventListener("submit", event => { event.preventDefault(); onSearch(); });
    return { form, input };
  }
  function userRow(profile, userId, lines) {
    const item = el("article", "item");
    if (profile && profile.avatar_url && safeUrl(profile.avatar_url)) { const im = el("img"); im.src = profile.avatar_url; im.alt = ""; item.append(im); }
    const info = el("div", "info"); const idLine = el("small", "", "Member ID: "); idLine.append(memberLink(userId));
    info.append(el("b", "", nameOf(profile)), idLine);
    lines.forEach(line => info.append(el("small", "", line)));
    item.append(info); return item;
  }

  // ---------- Exam History ----------
  async function openExamHistory(state) {
    const view = state || { section: "", term: "", limit: 50 };
    setWorkspace("Result History", "কে কোন section থেকে পরীক্ষা দিয়েছে ও কত পেয়েছে। কার্ডের “Result Sheet” চাপলে সব উত্তর দেখা যাবে।");
    const host = $("workspace");
    const sections = ["Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Admission","Online Examination SSC","Online Examination HSC"];
    const select = selectControl(sections.map(s => [s, s]), view.section, false);
    const all = el("option", "", "সব Section"); all.value = ""; select.prepend(all); select.value = view.section;
    addField(host, "Section", select);
    const search = searchBar("নাম বা Member ID", () => { view.term = search.input.value.trim(); view.limit = 50; load(); });
    search.input.value = view.term; host.append(search.form);
    const list = el("div"); host.append(list);
    select.addEventListener("change", () => { view.section = select.value; view.limit = 50; load(); });

    let ticket = 0;
    async function load() {
      const mine = ++ticket;
      list.innerHTML = ""; list.append(el("div", "loading", "লোড হচ্ছে…"));
      try {
        let query = db().from("cma_exam_results").select("*").order("created_at", { ascending: false });
        if (view.section) query = query.eq("section", view.section);
        if (view.term) {
          const found = await findProfiles(view.term);
          query = query.in("user_id", found.map(p => p.user_id));
        }
        const { data, error } = await query.limit(view.limit);
        if (error) throw error;
        const rows = data || [];
        const people = await profilesById([...new Set(rows.map(r => r.user_id))]);
        if (mine !== ticket) return;
        list.innerHTML = "";
        if (!rows.length) { list.append(el("div", "empty", "কোনো পরীক্ষার result পাওয়া যায়নি।")); return; }
        rows.forEach(r => {
          const item = userRow(people[r.user_id], r.user_id, [
            r.section + " • " + r.exam_title,
            "পেয়েছে " + r.correct + "/" + r.total + " • " + new Date(r.created_at).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" })
          ]);
          const acts = el("div", "acts");
          acts.append(makeButton("Result Sheet", "soft small", () => openResultSheet(r, people[r.user_id], view)));
          item.append(acts); list.append(item);
        });
        if (rows.length === view.limit) list.append(makeButton("আরও দেখো", "ghost full", () => { view.limit += 50; load(); }));
      } catch (error) {
        if (mine !== ticket) return;
        list.innerHTML = ""; list.append(el("div", "empty", "ডেটা লোড করা যায়নি: " + error.message + setupHint(error)));
      }
    }
    await load();
  }
  function openResultSheet(r, profile, view) {
    setWorkspace("Result Sheet", r.section + " • " + r.exam_title);
    goUp = () => openExamHistory(view);
    const host = $("workspace");
    host.append(makeButton("← Result History", "ghost", goUp));
    const summary = el("section", "qcard");
    [["নাম", nameOf(profile)], ["Member ID", memberLink(r.user_id)], ["Section", r.section], ["Exam", r.exam_title],
     ["Score", r.correct + " / " + r.total + " (" + Math.round(r.correct * 100 / r.total) + "%)"],
     ["সঠিক • ভুল • বাদ", r.correct + " • " + r.wrong + " • " + r.skipped],
     ["সময় লেগেছে", Math.floor(r.seconds / 60) + " মিনিট " + (r.seconds % 60) + " সেকেন্ড"],
     ["তারিখ", new Date(r.created_at).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" })]
    ].forEach(([k, v]) => { const p = el("p"); const value = el("b"); value.append(v); p.append(el("span", "tiny", k + ": "), value); summary.append(p); });
    host.append(summary);
    (Array.isArray(r.answers) ? r.answers : []).forEach((a, i) => {
      const text = indexes => (indexes || []).map(n => safeText((a.options || [])[n])).join("; ");
      const right = (a.chosen || []).length && [...a.chosen].sort().join() === [...(a.correct || [])].sort().join();
      const card = el("section", "qcard");
      card.append(el("b", "", (i + 1) + ". " + safeText(a.question)));
      card.append(el("p", "", (!(a.chosen || []).length ? "— উত্তর দেয়নি" : (right ? "✅ " : "❌ ") + "উত্তর: " + text(a.chosen))));
      if (!right) card.append(el("p", "tiny", "সঠিক উত্তর: " + text(a.correct)));
      host.append(card);
    });
  }

  // ---------- Permission (multi-role) ----------
  const ROLE_NAMES = { admin: "Admin", creator: "Creator", developer: "Developer", moderator: "Moderator" };
  // Owner (Nirif, gamec7145@gmail.com) — shob permission ache kintu
  // Permission list/search-e kokhono dekhabe na (hidden).
  const OWNER_ID = "2aa21a22-e2ef-4d4e-9be1-fb84b1a97980";
  async function openPermissions() {
    setWorkspace("Permission", "User খুঁজে Admin বা Creator করো — ek account-e duitai dite parbe।");
    const host = $("workspace");
    const search = searchBar("Member ID বা নাম লিখো", () => runSearch());
    host.append(search.form);
    const results = el("div"); const current = el("div");
    host.append(results, el("div", "divider"), el("h3", "", "যাদের permission আছে"), current);
    let roles = {};

    async function setRole(userId, profile, role, add) {
      const who = nameOf(profile) + " (" + memberId(userId) + ")";
      if (!confirm(add ? who + " কে " + ROLE_NAMES[role] + " করবে?" : who + " এর " + (ROLE_NAMES[role] || role) + " permission সরাবে?")) return;
      try {
        let result;
        const table = db().from("community_creator_roles");
        if (add) result = await table.insert({ user_id: userId, role });
        else result = await table.delete().eq("user_id", userId).eq("role", role);
        if (result.error) throw result.error;
        await loadRoles();
        if (search.input.value.trim()) await runSearch();
        notify("Permission সেভ হয়েছে।", "ok");
      } catch (error) { notify("সেভ হয়নি: " + error.message + setupHint(error), "err"); }
    }
    function row(profile, userId) {
      const held = roles[userId] || [];
      const item = userRow(profile, userId, [held.length ? "এখন: " + held.map(r => ROLE_NAMES[r] || r).join(", ") : "কোনো permission নেই"]);
      const acts = el("div", "acts");
      // Shudhu Admin ar Creator dewa jabe — Developer/Moderator option nei.
      ["admin", "creator"].forEach(function (role) {
        if (held.includes(role)) acts.append(makeButton(ROLE_NAMES[role] + " সরাও", "danger small", () => setRole(userId, profile, role, false)));
        else acts.append(makeButton(ROLE_NAMES[role] + " করো", "soft small", () => setRole(userId, profile, role, true)));
      });
      // Age theke kono Developer/Moderator role thakle shudhu sorano jabe.
      held.forEach(function (role) {
        if (role !== "admin" && role !== "creator") acts.append(makeButton((ROLE_NAMES[role] || role) + " সরাও", "danger small", () => setRole(userId, profile, role, false)));
      });
      item.append(acts); return item;
    }
    async function loadRoles() {
      try {
        const { data, error } = await db().from("community_creator_roles").select("user_id,role");
        if (error) throw error;
        roles = {};
        (data || []).forEach(r => {
          if (r.user_id === OWNER_ID) return; // Owner hidden — list-e dekhabe na.
          if (!roles[r.user_id]) roles[r.user_id] = [];
          if (!roles[r.user_id].includes(r.role)) roles[r.user_id].push(r.role);
        });
        const people = await profilesById(Object.keys(roles));
        current.innerHTML = "";
        if (!Object.keys(roles).length) current.append(el("div", "empty", "এখনো কাউকে permission দেওয়া হয়নি।"));
        Object.keys(roles).forEach(id => current.append(row(people[id], id)));
      } catch (error) { current.innerHTML = ""; current.append(el("div", "empty", "ডেটা লোড করা যায়নি: " + error.message + setupHint(error))); }
    }
    async function runSearch() {
      const term = search.input.value.trim();
      results.innerHTML = "";
      if (!term) return;
      results.append(el("div", "loading", "খোঁজা হচ্ছে…"));
      try {
        const found = (await findProfiles(term)).filter(p => p.user_id !== OWNER_ID);
        results.innerHTML = "";
        if (!found.length) results.append(el("div", "empty", "কোনো user পাওয়া যায়নি। User-কে আগে একবার Community profile খুলতে হবে।"));
        found.forEach(p => results.append(row(p, p.user_id)));
      } catch (error) { results.innerHTML = ""; results.append(el("div", "empty", "খোঁজা যায়নি: " + error.message)); }
    }
    await loadRoles();
  }

  // ---------- Dashboard (Users / Result History / Click History) ----------
  function openDashboard() {
    setWorkspace("Dashboard", "Users, result history ar click history — shob ekhane.");
    const grid = el("div", "rowlist");
    grid.append(
      subTile("dash-users", openDashboardUsers, "👥", "Users", "Kun mail diye sign up/login korse, info o community ID"),
      subTile("dash-results", openExamHistory, "≡", "Result History", "Ke kon exam dise, koto peyeche — ager Online Porikkha"),
      subTile("dash-clicks", openClickHistory, "📊", "Click History", "Ke kun section-e click korse — graph")
    );
    $("workspace").append(grid);
  }

  // ---------- Dashboard > Users ----------
  async function openDashboardUsers() {
    setWorkspace("Users", "Kun mail diye sign up/login korse, tader info o community ID. ID-te chaple community profile khulbe.");
    const host = $("workspace");
    const search = searchBar("নাম, mail ba Member ID", () => render(search.input.value.trim().toLowerCase()));
    host.append(search.form);
    const list = el("div"); host.append(list);
    list.append(el("div", "loading", "লোড হচ্ছে…"));
    let all = [];
    const fmt = d => d ? new Date(d).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" }) : "—";
    const fmtDob = d => {
      if (!d) return "—";
      const dt = new Date(d + "T00:00:00");
      if (isNaN(dt.getTime())) return d;
      return dt.toLocaleDateString("bn-BD", { dateStyle: "medium" });
    };
    function render(term) {
      list.innerHTML = "";
      const rows = !term ? all : all.filter(u =>
        (u.name || "").toLowerCase().includes(term) ||
        (u.email || "").toLowerCase().includes(term) ||
        (u.id || "").toLowerCase().includes(term) ||
        (u.dob || "").includes(term) ||
        memberId(u.id).toLowerCase().includes(term));
      if (!rows.length) { list.append(el("div", "empty", term ? "Kono user mileni." : "Kono user pawa jayni.")); return; }
      rows.forEach(u => {
        const lines = ["Mail: " + (u.email || "—")];
        if (u.dob) lines.push("Date of Birth: " + fmtDob(u.dob));
        if (u.institution) lines.push("প্রতিষ্ঠান: " + u.institution);
        if (u.created_at) lines.push("Sign up: " + fmt(u.created_at) + (u.last_sign_in_at ? " • Last login: " + fmt(u.last_sign_in_at) : ""));
        list.append(userRow(u.profile, u.id, lines));
      });
    }
    try {
      // 1) Mail + sign up/login: Auth Admin API (list-users Edge Function).
      // Function deploy na thakle shudhu profile info dekhabe.
      let emailById = {};
      let authStatus = "call hoy nai";
      try {
        const session = await db().auth.getSession();
        const token = session && session.data && session.data.session ? session.data.session.access_token : "";
        if (!token) authStatus = "Login session pawa jayni — abar login koro";
        else {
          const r = await fetch("https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/list-users", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
            body: JSON.stringify({ per_page: 200 }),
          });
          if (r.ok) {
            const j = await r.json();
            (j.users || []).forEach(u => { emailById[u.id] = u; });
            authStatus = "OK";
          } else authStatus = "list-users HTTP " + r.status + " — function deploy check koro";
        }
      } catch (e) { authStatus = "list-users error: " + (e.message || e); }
      // 2) Community profile: nam, institution, avatar, date of birth.
      // DOB column ekhono toiri hoy nai (SQL run hoy nai) — tokhon
      // DOB chara abar cheshta koro, jate Users section na theme.
      let profs = null;
      let perr = null;
      {
        const r = await db().from("cma_community_profiles").select("user_id,full_name,avatar_url,institution,date_of_birth").order("full_name", { ascending: true }).limit(500);
        profs = r.data; perr = r.error;
        if (perr && /date_of_birth|column does not exist|42703/i.test(perr.message || "")) {
          const r2 = await db().from("cma_community_profiles").select("user_id,full_name,avatar_url,institution").order("full_name", { ascending: true }).limit(500);
          profs = r2.data; perr = r2.error;
        }
      }
      if (perr) throw perr;
      const profById = {}; (profs || []).forEach(p => { profById[p.user_id] = p; });
      // 3) Exam activity: koyta exam dise, shesh kobe.
      const { data: ex } = await db().from("cma_exam_results").select("user_id,created_at").order("created_at", { ascending: false }).limit(2000);
      const examCount = {}, lastExam = {};
      (ex || []).forEach(r => { examCount[r.user_id] = (examCount[r.user_id] || 0) + 1; if (!lastExam[r.user_id]) lastExam[r.user_id] = r.created_at; });
      const ids = [...new Set([...Object.keys(emailById), ...(profs || []).map(p => p.user_id), ...Object.keys(examCount)])];
      all = ids.map(id => ({
        id,
        profile: profById[id] || null,
        name: profById[id] ? profById[id].full_name : "",
        email: emailById[id] ? emailById[id].email : null,
        institution: profById[id] ? profById[id].institution : null,
        dob: profById[id] ? profById[id].date_of_birth : null,
        created_at: emailById[id] ? emailById[id].created_at : null,
        last_sign_in_at: emailById[id] ? emailById[id].last_sign_in_at : null,
        exams: examCount[id] || 0,
        lastExam: lastExam[id] || null,
      }));
      all.sort((a, b) => {
        if (a.created_at && b.created_at) return new Date(b.created_at) - new Date(a.created_at);
        return (a.name || "").localeCompare(b.name || "");
      });
      // Kotha theke koto data ashlo — khali dekhale karon-ta ekhanei bojha jabe.
      const statusLine = el("p", "tiny", "Auth theke: " + Object.keys(emailById).length + " jon • Community profile: " + (profs || []).length + " ta");
      host.insertBefore(statusLine, list);
      if (authStatus !== "OK") {
        const note = el("div", "notice info", "Mail asheni — " + authStatus + ".");
        host.insertBefore(note, list);
      }
      render("");
    } catch (error) {
      list.innerHTML = "";
      list.append(el("div", "empty", "User list load hoy nai: " + error.message));
    }
  }

  // ---------- Dashboard > Click History (topic drill-down) ----------
  async function openClickHistory() {
    setWorkspace("Click History", "Topic choose koro — tarpor vitore giye dekho ke koto click korse.");
    const host = $("workspace");
    const barWrap = el("div", "field");
    const barLabel = el("label", "", "Topic choose koro");
    const select = el("select");
    [["overview", "Overview — shob section"], ["free", "Free Classes"], ["exam", "Online Exam"], ["game", "Game Changer 2.0"], ["community", "Community"]].forEach(([v, t]) => {
      const o = el("option", "", t); o.value = v; select.append(o);
    });
    barWrap.append(barLabel, select);
    const body = el("div");
    host.append(barWrap, body);
    select.addEventListener("change", () => load(select.value));

    const since30 = new Date(Date.now() - 30 * 864e5).toISOString();
    const fmtN = n => Number(n || 0).toLocaleString("en-US");
    const clickErr = error => /does not exist|42P01|PGRST205/i.test(error.message || "") ? " — supabase/click-history-setup.sql Supabase-e run kora hoy nai." : "";

    function chipGroup(items, getActive, onPick) {
      const wrap = el("div", "actions");
      function draw() {
        wrap.innerHTML = "";
        items.forEach(([v, t]) => wrap.append(makeButton(t, v === getActive() ? "soft" : "ghost", () => { onPick(v); draw(); })));
      }
      draw();
      return wrap;
    }
    function itemRow(title, sub, count) {
      const row = el("div", "item");
      const info = el("div", "info");
      info.append(el("b", "", title));
      if (sub) info.append(el("small", "", sub));
      row.append(info, el("b", "", fmtN(count) + " click"));
      return row;
    }
    async function clickRows() {
      const { data, error } = await db().from("cma_click_events").select("section,item,label,created_at").gte("created_at", since30).order("created_at", { ascending: false }).limit(2000);
      if (error) throw error;
      return data || [];
    }

    async function load(topic) {
      body.innerHTML = "";
      body.append(el("div", "loading", "লোড হচ্ছে…"));
      try {
        if (topic === "overview") await showOverview();
        else if (topic === "free") await showFree();
        else if (topic === "exam") await showExam();
        else if (topic === "game") await showGame();
        else if (topic === "community") await showCommunity();
      } catch (error) {
        body.innerHTML = "";
        body.append(el("div", "empty", "Load hoy nai: " + error.message + clickErr(error)));
      }
    }

    // Din-wise click line chart — click barle up, komle down (SVG, kono library na).
    function dayChart(rows, days) {
      const buckets = [];
      const now = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        buckets.push({ key: d.toDateString(), label: d.getDate() + "/" + (d.getMonth() + 1), count: 0 });
      }
      const map = {}; buckets.forEach(b => { map[b.key] = b; });
      rows.forEach(r => { const k = new Date(r.created_at).toDateString(); if (map[k]) map[k].count++; });
      const max = Math.max(1, ...buckets.map(b => b.count));
      const W = 340, H = 150, PL = 6, PR = 6, PT = 16, PB = 22;
      const xs = i => PL + (i * (W - PL - PR)) / Math.max(1, buckets.length - 1);
      const ys = c => PT + (H - PT - PB) * (1 - c / max);
      const pts = buckets.map((b, i) => xs(i).toFixed(1) + "," + ys(b.count).toFixed(1)).join(" ");
      const area = PL + "," + ys(0) + " " + pts + " " + xs(buckets.length - 1).toFixed(1) + "," + ys(0);
      const step = days > 7 ? 5 : 1;
      let labels = "", dots = "";
      buckets.forEach((b, i) => {
        if (i % step === 0 || i === buckets.length - 1) {
          labels += '<text x="' + xs(i).toFixed(1) + '" y="' + (H - 6) + '" font-size="10" fill="#64748B" text-anchor="middle">' + b.label + "</text>";
        }
        dots += '<circle cx="' + xs(i).toFixed(1) + '" cy="' + ys(b.count).toFixed(1) + '" r="3.5" fill="#1D4ED8"><title>' + b.label + ": " + b.count + ' click</title></circle>';
        if (days <= 7 && b.count > 0) {
          labels += '<text x="' + xs(i).toFixed(1) + '" y="' + (ys(b.count) - 6).toFixed(1) + '" font-size="10" font-weight="700" fill="#0B1F4D" text-anchor="middle">' + b.count + "</text>";
        }
      });
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.style.cssText = "width:100%;height:auto;display:block";
      svg.innerHTML =
        '<polygon points="' + area + '" fill="#1D4ED8" fill-opacity="0.10"/>' +
        '<polyline points="' + pts + '" fill="none" stroke="#1D4ED8" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<line x1="' + PL + '" y1="' + ys(max) + '" x2="' + (W - PR) + '" y2="' + ys(max) + '" stroke="#E2E8F0" stroke-width="1"/>' +
        '<text x="' + PL + '" y="' + (ys(max) - 4) + '" font-size="10" fill="#64748B">Max ' + max + "</text>" +
        dots + labels;
      const wrap = el("div");
      wrap.style.cssText = "background:#F8FAFF;border:1px solid #E2E8F0;border-radius:16px;padding:12px 8px 4px;margin:10px 0";
      wrap.append(svg);
      return wrap;
    }

    async function showOverview() {
      const rows = await clickRows();
      let days = 7;
      body.innerHTML = "";
      const totalLine = el("p", "tiny", "Moat " + fmtN(rows.length) + " click • goto 30 din");
      const chartHost = el("div");
      function renderChart() {
        chartHost.innerHTML = "";
        if (rows.length) chartHost.append(dayChart(rows, days));
      }
      body.append(totalLine);
      body.append(chipGroup([["7", "7 din"], ["30", "30 din"]], () => String(days), v => { days = Number(v); renderChart(); }));
      body.append(chartHost);
      renderChart();
      if (!rows.length) { body.append(el("div", "empty", "Kono click data nai — tracking chalu howar por theke jombe.")); return; }
      const counts = {};
      rows.forEach(r => { counts[r.section] = (counts[r.section] || 0) + 1; });
      const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
      const max = sorted.length ? sorted[0][1] : 0;
      sorted.forEach(([sec, n]) => {
        const row = el("div", "item");
        const info = el("div", "info");
        info.append(el("b", "", sec));
        const bar = el("div"); bar.style.cssText = "height:10px;background:#E8EFFF;border-radius:999px;margin-top:6px;overflow:hidden";
        const fill = el("div"); fill.style.cssText = "height:100%;background:#1D4ED8;border-radius:999px;width:" + Math.max(2, Math.round(n * 100 / max)) + "%";
        bar.append(fill); info.append(bar);
        row.append(info, el("b", "", fmtN(n))); body.append(row);
      });
    }

    async function showFree() {
      const [videos, rows] = await Promise.all([
        db().from("free_videos").select("id,title,batch").eq("is_homepage", true).eq("is_active", true).order("sort_order", { ascending: true }),
        clickRows(),
      ]);
      if (videos.error) throw videos.error;
      const vids = videos.data || [];
      const counts = {};
      rows.forEach(r => {
        if (r.section !== "Free Classes") return;
        if (r.item && r.item.indexOf("free:") === 0) counts[r.item.slice(5)] = (counts[r.item.slice(5)] || 0) + 1;
        else if (r.label) {
          const hit = vids.find(v => r.label.indexOf(v.title) >= 0 || v.title.indexOf(r.label) >= 0);
          if (hit) counts[hit.id] = (counts[hit.id] || 0) + 1;
        }
      });
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      body.innerHTML = "";
      body.append(el("p", "tiny", "Homepage Free Classes video • Moat " + fmtN(total) + " click • goto 30 din"));
      if (!vids.length) { body.append(el("div", "empty", "Homepage-e kono Free Classes video nai.")); return; }
      vids.forEach(v => body.append(itemRow(v.title, (v.batch || "").toUpperCase() + " • Video", counts[v.id] || 0)));
    }

    async function showExam() {
      const [posts, rows, results] = await Promise.all([
        db().from("class_prep_mcq_posts").select("id,program,subject,title").eq("is_active", true),
        clickRows(),
        db().from("cma_exam_results").select("exam_title,created_at").order("created_at", { ascending: false }).limit(2000),
      ]);
      if (posts.error) throw posts.error;
      const list = posts.data || [];
      const classes = [...new Set(list.map(p => p.program))].sort();
      const className = p => /^class-(\d+)$/.test(p) ? "Class " + p.replace("class-", "") : String(p).toUpperCase();
      let pickedClass = classes[0] || null, pickedSubject = null;
      body.innerHTML = "";
      if (!list.length) { body.append(el("div", "empty", "Kono exam post nai.")); return; }
      const classWrap = el("div"); const subjWrap = el("div"); const out = el("div");
      body.append(el("p", "tiny", "Class choose koro, tarpor subject — oi subject-e koto click ar koto jon exam dise dekhabe."), classWrap, subjWrap, out);
      classWrap.append(chipGroup(classes.map(c => [c, className(c)]), () => pickedClass, c => { pickedClass = c; renderSubjects(); }));
      function renderSubjects() {
        subjWrap.innerHTML = ""; out.innerHTML = "";
        const subjects = [...new Set(list.filter(p => p.program === pickedClass).map(p => p.subject))].sort();
        pickedSubject = subjects[0] || null;
        subjWrap.append(chipGroup(subjects.map(s => [s, s]), () => pickedSubject, s => { pickedSubject = s; renderResult(); }));
        renderResult();
      }
      function renderResult() {
        out.innerHTML = "";
        const subjectPosts = list.filter(p => p.program === pickedClass && p.subject === pickedSubject);
        const titles = subjectPosts.map(p => p.title);
        let clicks = 0;
        rows.forEach(r => {
          if (r.section !== "Online Exam") return;
          if (r.item && (titles.indexOf(r.item) >= 0 || r.item === pickedSubject)) clicks++;
          else if (r.label && (titles.indexOf(r.label) >= 0 || r.label === pickedSubject)) clicks++;
        });
        const attempts = (results.data || []).filter(x => titles.indexOf(x.exam_title) >= 0).length;
        const card = el("section", "qcard");
        card.append(el("h3", "", className(pickedClass) + " • " + pickedSubject));
        card.append(el("p", "", "Click: " + fmtN(clicks) + " • Exam dise: " + fmtN(attempts) + " jon"));
        out.append(card);
        subjectPosts.forEach(p => {
          let c = 0;
          rows.forEach(r => { if (r.section === "Online Exam" && (r.item === p.title || r.label === p.title)) c++; });
          const a = (results.data || []).filter(x => x.exam_title === p.title).length;
          out.append(itemRow(p.title, "Exam dise: " + fmtN(a) + " jon", c));
        });
      }
      renderSubjects();
    }

    async function showGame() {
      const rows = await clickRows();
      const counts = { SSC: 0, HSC: 0, Admission: 0 };
      rows.forEach(r => {
        if (r.section !== "Game Changer 2.0") return;
        const key = ["SSC", "HSC", "Admission"].find(k => r.item === k || r.label === k);
        if (key) counts[key]++;
      });
      const total = counts.SSC + counts.HSC + counts.Admission;
      let picked = "SSC";
      body.innerHTML = "";
      body.append(el("p", "tiny", "Moat " + fmtN(total) + " click • goto 30 din"));
      const out = el("div");
      body.append(chipGroup([["SSC", "SSC"], ["HSC", "HSC"], ["Admission", "Admission"]], () => picked, k => { picked = k; render(); }), out);
      function render() {
        out.innerHTML = "";
        const card = el("section", "qcard");
        card.append(el("h3", "", picked));
        card.append(el("p", "", "Click: " + fmtN(counts[picked])));
        out.append(card);
      }
      render();
    }

    async function showCommunity() {
      const [posts, comments, reacts] = await Promise.all([
        db().from("cma_community_posts").select("id", { count: "exact", head: true }),
        db().from("cma_community_comments").select("id", { count: "exact", head: true }),
        db().from("cma_community_reactions").select("id", { count: "exact", head: true }),
      ]);
      if (posts.error) throw posts.error;
      if (comments.error) throw comments.error;
      if (reacts.error) throw reacts.error;
      const counts = { Post: posts.count || 0, Comment: comments.count || 0, React: reacts.count || 0 };
      let picked = "Post";
      body.innerHTML = "";
      const out = el("div");
      body.append(el("p", "tiny", "Asli post/comment/react-er hisab — click na, sotti joto bar kora hoyeche."), chipGroup([["Post", "Post"], ["Comment", "Comment"], ["React", "React"]], () => picked, k => { picked = k; render(); }), out);
      function render() {
        out.innerHTML = "";
        const card = el("section", "qcard");
        card.append(el("h3", "", picked));
        card.append(el("p", "", "Moat: " + fmtN(counts[picked]) + " ta"));
        out.append(card);
      }
      render();
    }

    await load("overview");
  }

  function subTile(area, action, ico, label, sub) {
    const b = el("button", "tile wide"); b.type = "button";
    // Direct handler (no data-area): workspace clicks bubble to TWO delegated
    // listeners, so a data-area tile here would open its workspace twice.
    b.addEventListener("click", () => { currentArea = area; markBottomNav(area); action(); });
    const tx = el("span"); tx.append(el("b", "", label), el("small", "", sub));
    b.append(el("span", "ico", ico), tx);
    return b;
  }
  function openManagement() {
    setWorkspace("Management", "Banner, teacher, notification, point ar permission — shob ekhane.");
    const grid = el("div", "rowlist");
    grid.append(
      subTile("banners", openBanners, "▧", "Banner Management", "Homepage banner upload, sorting, delete"),
      subTile("teachers", openTeachers, "♙", "Teachers", "Homepage ও Teachers page"),
      subTile("notifications", openNotifications, "", "Notifications", "Phone e push notification pathao"),
      subTile("point-management", openPointManagement, "৳", "Point Management", "Point Exchange o Point Value — kun section-e koto point"),
      subTile("gift-management", openGiftManagement, "✦", "Gift Management", "Ranking Top-3 gift claim — story video, banner profile"),
      subTile("course-management", openCourseManagement, "▣", "Course Management", "SSC, HSC, Admission — Value o Entry code"),
      subTile("permissions", openPermissions, "✓", "Permission", "Admin ও Creator যোগ করো"),
      subTile("coaching", openCoaching, "🏫", "Coaching Management", "Batch, student, monthly fee o receipt")
    );
    $("workspace").append(grid);
  }
  // ---------- Course Management: SSC/HSC/Admission Value + Entry code ----------
  // Admin ekhane 3-ta course-er Value (price, ৳) set/edit kore,
  // ar Input new code-te course select kore 6-digit code add kore.
  // Student course-e dhukar somoy (Entry pin field-e) oi code-ta
  // likhle tobei entry pabe (check_course_code RPC diye check hoy).
  async function openCourseManagement() {
    setWorkspace("Course Management", "SSC, HSC, Admission — course-er Value (price) o Entry code manage koro.");
    const host = $("workspace");
    const COURSES = [
      { key: "ssc", label: "SSC" },
      { key: "hsc", label: "HSC" },
      { key: "admission", label: "Admission" }
    ];
    const LABEL = { ssc: "SSC", hsc: "HSC", admission: "Admission" };

    function styledInput(placeholder) {
      const inp = el("input");
      inp.type = "text";
      inp.placeholder = placeholder || "";
      inp.style.cssText = "min-height:44px;padding:10px 14px;border:1px solid #d9dce3;border-radius:12px;font:inherit;font-size:15px;flex:1;min-width:140px;";
      return inp;
    }

    async function load() {
      host.innerHTML = "";
      host.append(el("div", "loading", "Course Management load hocche…"));
      try {
        const { data: settings, error: sErr } = await db().from("cma_course_settings").select("course,value").order("course");
        if (sErr) throw sErr;
        const { data: codes, error: cErr } = await db().from("cma_course_codes").select("*").eq("is_active", true).order("created_at", { ascending: false }).limit(200);
        if (cErr) throw cErr;

        host.innerHTML = "";
        const valueByCourse = {};
        (settings || []).forEach(s => { valueByCourse[s.course] = s.value; });

        // ----- 1) Course Value -----
        const valuePanel = el("div", "panel");
        const valueTitle = el("div", "", "Course Value (Price)");
        valueTitle.style.fontWeight = "800";
        valueTitle.style.fontSize = "17px";
        valuePanel.append(valueTitle, el("div", "tiny", "Prottek course-er Value (৳) set koro — pore edit kora jabe।"));
        COURSES.forEach(c => {
          const row = el("div");
          row.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;";
          const lab = el("div", "", c.label);
          lab.style.cssText = "font-weight:800;min-width:90px;";
          const inp = styledInput("Value (৳)");
          inp.type = "number";
          inp.min = "0";
          inp.step = "1";
          inp.value = (valueByCourse[c.key] ?? 0);
          const save = el("button", "btn small", "Save");
          save.type = "button";
          save.addEventListener("click", async () => {
            const v = Number(inp.value);
            if (isNaN(v) || v < 0) { notify("Value-ta thik na — 0 ba tar beshi number dao।", "error"); return; }
            save.disabled = true;
            const { error } = await db().from("cma_course_settings").upsert({ course: c.key, value: v, updated_at: new Date().toISOString() }, { onConflict: "course" });
            save.disabled = false;
            if (error) { notify("Value save hoy nai: " + (error.message || "error"), "error"); return; }
            notify(c.label + " course-er Value ৳" + v + " save hoise।", "success");
            load();
          });
          const cur = el("div", "tiny", "এখন: ৳" + (valueByCourse[c.key] ?? 0));
          row.append(lab, inp, save, cur);
          valuePanel.appendChild(row);
        });
        host.appendChild(valuePanel);

        // ----- 2) Input new code -----
        const codePanel = el("div", "panel");
        const codeTitle = el("div", "", "Input New Code");
        codeTitle.style.fontWeight = "800";
        codeTitle.style.fontSize = "17px";
        codePanel.append(codeTitle, el("div", "tiny", "Course select kore 6-digit code dao, tarpor Add koro। Student oi code-ta Entry pin-e likhle course-e dhukte parbe।"));
        const formRow = el("div");
        formRow.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;";
        const sel = el("select");
        sel.style.cssText = "min-height:44px;padding:10px 12px;border:1px solid #d9dce3;border-radius:12px;font:inherit;font-size:15px;";
        COURSES.forEach(c => {
          const o = el("option", "", c.label);
          o.value = c.key;
          sel.appendChild(o);
        });
        const codeInp = styledInput("6-digit code (যেমন: 123456)");
        codeInp.inputMode = "numeric";
        codeInp.maxLength = 6;
        const addBtn = el("button", "btn", "Add");
        addBtn.type = "button";
        addBtn.addEventListener("click", async () => {
          const code = codeInp.value.trim();
          if (!/^[0-9]{6}$/.test(code)) { notify("Code-ta 6-digit number hote hobe (যেমন: 123456)।", "error"); return; }
          addBtn.disabled = true;
          const { error } = await db().from("cma_course_codes").insert({ course: sel.value, code });
          addBtn.disabled = false;
          if (error) {
            if (/duplicate|unique/i.test(error.message || "")) notify("Ei code-ta " + LABEL[sel.value] + " course-er jonno agei add kora ache।", "error");
            else notify("Code add hoy nai: " + (error.message || "error"), "error");
            return;
          }
          notify(LABEL[sel.value] + " course-er jonno code " + code + " add hoise।", "success");
          codeInp.value = "";
          load();
        });
        formRow.append(sel, codeInp, addBtn);
        codePanel.appendChild(formRow);
        host.appendChild(codePanel);

        // ----- 3) Entry codes list -----
        const listPanel = el("div", "panel");
        const listTitle = el("div", "", "Entry Codes");
        listTitle.style.fontWeight = "800";
        listTitle.style.fontSize = "17px";
        listPanel.append(listTitle);
        if (!codes || !codes.length) {
          listPanel.append(el("div", "empty", "Ekhono kono code add kora hoy nai।"));
        } else {
          COURSES.forEach(c => {
            const group = (codes || []).filter(x => x.course === c.key);
            if (!group.length) return;
            const gTitle = el("div", "", c.label + " — " + group.length + "ta code");
            gTitle.style.cssText = "font-weight:800;margin-top:14px;";
            listPanel.appendChild(gTitle);
            group.forEach(r => {
              const row = el("div");
              row.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;";
              const codeTxt = el("div", "", r.code);
              codeTxt.style.cssText = "font-weight:800;font-size:18px;letter-spacing:2px;";
              const meta = el("div", "tiny", new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
              const del = el("button", "btn small danger", "Delete");
              del.type = "button";
              del.addEventListener("click", async () => {
                if (!confirm("Code " + r.code + " (" + c.label + ") delete korbo?")) return;
                const { error } = await db().from("cma_course_codes").delete().eq("id", r.id);
                if (error) { notify("Delete hoy nai: " + (error.message || "error"), "error"); return; }
                notify("Code " + r.code + " delete hoise।", "success");
                load();
              });
              row.append(codeTxt, meta, del);
              listPanel.appendChild(row);
            });
          });
        }
        host.appendChild(listPanel);
      } catch (e) {
        console.error("Course Management load failed:", e);
        host.innerHTML = "";
        host.append(el("div", "empty", "Course Management load hoy nai। Database setup (course-management-setup.sql) run kora ache kina dekho।"));
      }
    }
    load();
  }
  function openVideoManagement() {
    setWorkspace("Video Management", "Homepage video, Game Changer o Free Class — shob video content ekhane.");
    const grid = el("div", "rowlist");
    grid.append(
      subTile("game-changer", openGameChanger, "◈", "Game Changer 2.0", "SSC, HSC and Admission content"),
      subTile("free-home", openFreeHomeManager, "▷", "Free Classes", "Homepage video cards and comments page"),
      subTile("stories", openStories, "▣", "শিক্ষার্থীরা যা বলছে", "Homepage testimonial videos")
    );
    $("workspace").append(grid);
  }


  // ---------- OE • Question Paper Builder (SB-style) ----------
  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  const bn = n => String(n).split("").map(c => /\d/.test(c) ? BN_DIGITS[Number(c)] : c).join("");
  const pqEsc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const PAPER_TEMPLATES = [["classic", "সাদা-কালো ক্লাসিক"], ["band", "রঙিন ব্যান্ড"], ["box", "বক্স হেডার"], ["board", "বোর্ড স্টাইল"], ["side", "সাইড বার"], ["ribbon", "রিবন"], ["frame", "ফ্রেম"]];
  const PAPER_COLORS = ["#111111", "#1D4ED8", "#2563EB", "#15803D", "#0F766E", "#9F1239", "#7C3AED", "#C2410C"];
  const PAPER_SETS = ["ক", "খ", "গ", "ঘ"];
  const PAPER_OPT_LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ", "ছ", "জ"];

  function paperSeed(str) {
    let h = 2166136261; const s = String(str || "ক");
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function paperShuffle(arr, seed) {
    const a = arr.slice(); let t = seed >>> 0;
    const rnd = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
    return a;
  }
  // Set onujayi proshno + option-er krom (seeded — eki set-e eki order).
  // Set ক = ager krom-i; খ/গ/ঘ = shuffle. Option shob set-ei shuffle hoy.
  function paperOrderedQuestions(p) {
    const qs = (p.questions || []).filter(q => q.include !== false);
    const seed = paperSeed(p.set + "|" + p.examName);
    const qIdx = p.set === "ক" ? qs.map((q, i) => i) : paperShuffle(qs.map((q, i) => i), seed);
    return qIdx.map((qi, pos) => {
      const q = qs[qi];
      const oIdx = paperShuffle(q.options.map((o, oi) => oi), seed + pos * 97 + 13);
      const options = oIdx.map(oi => q.options[oi]);
      const ans = Array.isArray(q.answer) ? q.answer.map(a => oIdx.indexOf(Number(a))) : oIdx.indexOf(Number(q.answer));
      return { question: q.question, options, answer: ans, multiple: !!q.multiple, explanation: q.explanation || "", source: q.source || "" };
    });
  }
  function paperSubjectName(p) {
    if (p.kind === "admission") { const s = ADMISSION_SUBJECTS.find(s => s[0] === p.subject); return s ? s[1] : p.subject; }
    const s = classSubjectOptions(p.classNo, p.groupKey).find(o => o[0] === p.subject);
    return s ? s[1] : p.subject;
  }
  function paperClassLabel(p) {
    if (p.kind === "admission") { const g = GROUPS.find(g => g[0] === p.groupKey); return "Admission • " + (g ? g[1] : ""); }
    return (CLASS_NAMES[p.classNo] || ("Class " + p.classNo)) + (p.groupKey ? " • " + ((GROUPS.find(g => g[0] === p.groupKey) || ["", ""])[1]) : "");
  }

  // Paper-er CSS — preview, print (PDF) ar DOCX — eki string, ek jayga theke.
  const PAPER_CSS = [
    ".pq-paper{font-family:'Hind Siliguri','Noto Sans Bengali',sans-serif;color:#111;background:#fff;padding:6mm 8mm;font-size:13px;line-height:1.55;--pq:#111}",
    ".pq-paper *{box-sizing:border-box}",
    ".pq-head{text-align:center;border-bottom:2px solid var(--pq);padding-bottom:8px;margin-bottom:12px}",
    ".pq-head img{height:42px}",
    ".pq-inst{font-size:20px;font-weight:800;color:var(--pq)}",
    ".pq-exam{font-weight:800;font-size:16px;margin-top:6px;color:#0B1F4D}",
    ".pq-sub{font-size:13px;color:#444}",
    ".pq-meta{display:flex;justify-content:space-between;font-size:12px;margin-top:6px;flex-wrap:wrap;gap:4px 12px}",
    ".pq-q{margin:10px 0}",
    ".pq-qtext{font-weight:600}",
    ".pq-opts{display:grid;gap:4px 14px;margin-top:4px}",
    ".pq-opts-1{grid-template-columns:1fr}",
    ".pq-opts-2{grid-template-columns:1fr 1fr}",
    ".pq-opts-4{grid-template-columns:repeat(4,1fr)}",
    ".pq-opt{font-size:13px}",
    ".pq-opt b{color:var(--pq)}",
    ".pq-correct{color:#15803D;font-weight:700}",
    ".pq-src{font-size:11px;color:#64748B;background:#F1F5F9;border-radius:6px;padding:1px 6px;display:inline-block;margin-top:3px}",
    ".pq-exp{font-size:12px;color:#334155;background:#F8FAFC;border-left:3px solid var(--pq);padding:4px 8px;margin-top:4px}",
    ".pq-key{margin-top:14px;border-top:2px solid var(--pq);padding-top:8px;page-break-before:always}",
    ".pq-key h3{margin:0 0 6px;color:var(--pq)}",
    ".pq-key div{font-size:13px;padding:2px 0}",
    ".pq-band .pq-head{background:var(--pq);color:#fff;border-bottom:none;padding:10px;border-radius:8px}",
    ".pq-band .pq-head .pq-inst{color:#fff}",
    ".pq-band .pq-head .pq-sub{color:#E2E8F0}",
    ".pq-band .pq-head .pq-exam{color:#fff}",
    ".pq-box .pq-head{border:2px solid var(--pq);border-radius:10px;padding:10px}",
    ".pq-board{border:3px double var(--pq);padding:8mm 10mm}",
    ".pq-board .pq-head{border-bottom:3px double var(--pq)}",
    ".pq-side{border-left:8px solid var(--pq)}",
    ".pq-ribbon .pq-head{background:linear-gradient(135deg,var(--pq),#7C3AED);color:#fff;border:none;padding:10px;border-radius:0 0 24px 24px}",
    ".pq-ribbon .pq-head .pq-inst{color:#fff}",
    ".pq-ribbon .pq-head .pq-sub{color:#E2E8F0}",
    ".pq-ribbon .pq-head .pq-exam{color:#fff}",
    ".pq-frame{border:4px solid var(--pq);padding:8mm 9mm}",
    ".pq-frame .pq-head{border-bottom:1px solid var(--pq)}",
    "@media print{.pq-paper{padding:0}}"
  ].join("\n");

  function paperKeyHTML(qs) {
    let s = '<div class="pq-key"><h3>উত্তরপত্র</h3>';
    qs.forEach((q, i) => {
      const ans = Array.isArray(q.answer) ? q.answer.map(a => PAPER_OPT_LETTERS[a]).join(", ") : PAPER_OPT_LETTERS[q.answer];
      s += "<div>" + bn(i + 1) + ". (" + ans + ")</div>";
    });
    return s + "</div>";
  }
  function paperHTML(p) {
    const qs = paperOrderedQuestions(p);
    const h = p.header;
    let head = '<div class="pq-head">';
    if (h.institution) head += '<img src="https://change-makaer-academy.vercel.app/header-logo.png" alt="CMA"><div class="pq-inst">Change Maker Academy</div>';
    head += '<div class="pq-exam">' + pqEsc(p.examName) + '</div>';
    if (h.classSubject) head += '<div class="pq-sub">' + pqEsc(paperClassLabel(p)) + ' • ' + pqEsc(paperSubjectName(p)) + (p.chapterName ? ' • ' + pqEsc(p.chapterName) : '') + '</div>';
    head += '<div class="pq-meta">';
    if (h.time) head += '<span>সময়: ' + (p.timeH ? bn(p.timeH) + ' ঘণ্টা ' : '') + bn(p.timeM) + ' মিনিট</span>';
    if (h.marks) head += '<span>পূর্ণমান: ' + bn(p.fullMarks) + '</span>';
    if (h.set) head += '<span>সেট: ' + p.set + '</span>';
    if (h.code) head += '<span>বিষয় কোড: ' + pqEsc(String(p.subject || "").toUpperCase()) + '</span>';
    if (h.source && p.sourceLine) head += '<span>উৎস: ' + pqEsc(p.sourceLine) + '</span>';
    head += '</div></div>';
    let body = "";
    if (p.formatMode === "answers-only") {
      body += paperKeyHTML(qs);
    } else {
      qs.forEach((q, i) => {
        body += '<div class="pq-q"><div class="pq-qtext">' + bn(i + 1) + '. ' + pqEsc(q.question) + '</div>';
        const layout = p.optionLayout === "auto" ? (q.options.every(o => (o || "").length <= 28) ? "2" : "1") : p.optionLayout;
        body += '<div class="pq-opts pq-opts-' + layout + '">';
        q.options.forEach((o, oi) => {
          const correct = Array.isArray(q.answer) ? q.answer.includes(oi) : q.answer === oi;
          body += '<div class="pq-opt' + ((p.formatMode === "with-answers" && correct) ? ' pq-correct' : '') + '">(' + PAPER_OPT_LETTERS[oi] + ') ' + pqEsc(o) + ((p.formatMode === "with-answers" && correct) ? ' ✓' : '') + '</div>';
        });
        body += '</div>';
        if (p.sourceShow && q.source) body += '<span class="pq-src">📌 ' + pqEsc(q.source) + '</span>';
        if (p.explain && q.explanation) body += '<div class="pq-exp">ব্যাখ্যা: ' + pqEsc(q.explanation) + '</div>';
        body += '</div>';
      });
      if (p.formatMode === "separate") body += paperKeyHTML(qs);
    }
    return '<div class="pq-paper pq-' + p.template + '" style="--pq:' + p.color + '">' + head + body + '</div>';
  }

  function paperFileName(p, ext) {
    const base = ("CMA-" + p.examName + "-" + (p.kind === "admission" ? "Admission" : "Class" + p.classNo) + "-Set" + p.set).replace(/[^\w\u0980-\u09FF-]+/g, "-").replace(/-+/g, "-");
    return base + "." + ext;
  }
  function printPaper(html, title) {
    const w = window.open("", "_blank");
    if (!w) { notify("Popup block hoyeche — browser-e popup allow koro, tarpor abar chapo.", "err"); return; }
    w.document.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + pqEsc(title) + "</title><style>@page{size:A4;margin:14mm}body{margin:0}" + PAPER_CSS + "</style></head><body>" + html + "</body></html>");
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }
  function downloadDoc(html, filename) {
    const doc = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + pqEsc(filename) + '</title><style>' + PAPER_CSS + '</style></head><body>' + html + '</body></html>';
    const blob = new Blob(["﻿", doc], { type: "application/msword" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  let pptxGenPromise = null;
  function loadPptxGen() {
    if (window.PptxGenJS) return Promise.resolve(window.PptxGenJS);
    if (!pptxGenPromise) {
      pptxGenPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/gh/gitbrent/pptxgenjs@3.12.0/dist/pptxgen.bundle.js";
        s.onload = () => resolve(window.PptxGenJS);
        s.onerror = () => reject(new Error("PptxGenJS load hoy nai — net check koro."));
        document.head.appendChild(s);
      });
    }
    return pptxGenPromise;
  }
  async function downloadSlides(p) {
    const PptxGenJS = await loadPptxGen();
    const qs = paperOrderedQuestions(p);
    const pptx = new PptxGenJS();
    pptx.defineLayout({ name: "WIDE", width: 13.33, height: 7.5 }); pptx.layout = "WIDE";
    const title = pptx.addSlide();
    title.background = { color: p.color.replace("#", "") };
    title.addText("Change Maker Academy", { x: 0.5, y: 0.6, w: 12.33, fontSize: 20, color: "FFFFFF", bold: true });
    title.addText(p.examName, { x: 0.5, y: 1.6, w: 12.33, fontSize: 36, color: "FFFFFF", bold: true });
    title.addText(paperClassLabel(p) + " • " + paperSubjectName(p) + (p.chapterName ? " • " + p.chapterName : ""), { x: 0.5, y: 2.8, w: 12.33, fontSize: 18, color: "FFFFFF" });
    title.addText("সময়: " + (p.timeH ? p.timeH + " ঘণ্টা " : "") + p.timeM + " মিনিট   •   পূর্ণমান: " + p.fullMarks + "   •   সেট: " + p.set, { x: 0.5, y: 3.6, w: 12.33, fontSize: 16, color: "FFFFFF" });
    qs.forEach((q, i) => {
      const s = pptx.addSlide();
      s.addText("প্রশ্ন " + (i + 1), { x: 0.5, y: 0.4, w: 12.33, fontSize: 16, color: p.color.replace("#", ""), bold: true });
      s.addText(q.question, { x: 0.5, y: 0.9, w: 12.33, fontSize: 24, bold: true });
      const lines = q.options.map((o, oi) => {
        const correct = Array.isArray(q.answer) ? q.answer.includes(oi) : q.answer === oi;
        return { text: "(" + PAPER_OPT_LETTERS[oi] + ") " + o + ((p.formatMode === "with-answers" && correct) ? " ✓" : ""), options: { color: (p.formatMode === "with-answers" && correct) ? "15803D" : "111111", bold: (p.formatMode === "with-answers" && correct) } };
      });
      s.addText(lines, { x: 0.7, y: 2.2, w: 12, fontSize: 20, lineSpacingMultiple: 1.6 });
      if (p.explain && q.explanation) s.addText("ব্যাখ্যা: " + q.explanation, { x: 0.5, y: 6.4, w: 12.33, fontSize: 14, color: "475569" });
    });
    if (p.formatMode === "separate" || p.formatMode === "answers-only") {
      const k = pptx.addSlide();
      k.addText("উত্তরপত্র", { x: 0.5, y: 0.4, w: 12.33, fontSize: 28, color: p.color.replace("#", ""), bold: true });
      const rows = qs.map((q, i) => (i + 1) + ". (" + (Array.isArray(q.answer) ? q.answer.map(a => PAPER_OPT_LETTERS[a]).join(", ") : PAPER_OPT_LETTERS[q.answer]) + ")");
      k.addText(rows.join("\n"), { x: 0.7, y: 1.2, w: 12, fontSize: 18, lineSpacingMultiple: 1.5 });
    }
    await pptx.writeFile({ fileName: paperFileName(p, "pptx") });
  }

  async function openPaperBuilder() {
    const p = {
      kind: "class", format: "pdf", classNo: "8", groupKey: "", subject: "", chapter: "", chapterName: "",
      examName: "ক্লাস টেস্ট", sourceLine: "", questions: [], postId: null,
      timeH: 0, timeM: 20, fullMarks: 0,
      header: { institution: true, classSubject: true, time: true, marks: true, set: true, code: true, source: true },
      template: "classic", color: "#111111",
      formatMode: "questions", sourceShow: true, optionLayout: "auto", set: "ক", explain: false
    };
    let step = 1;
    const editor = questionEditor([]);
    let bank = [], bankSel = new Set(), bankLoadedFor = "";
    setWorkspace("Home • প্রশ্ন বানান", "প্রশ্নপত্র বানাও — PDF/DOCX/স্লাইড ডাউনলোড + Online Exam-এ আপলোড।");
    const host = $("workspace");
    goUp = () => { if (step > 1) { step--; render(); } /* step 1 = Home, ar pichone jawa jay na */ };
    function stepsBar() {
      const names = ["১. বানান", "২. প্রশ্ন", "৩. ডিজাইন", "৪. ফরম্যাট", "৫. প্রিভিউ"];
      const bar = el("div", "pq-steps");
      names.forEach((n, i) => {
        const c = el("div", "pq-step" + (i + 1 === step ? " on" : (i + 1 < step ? " done" : "")), n);
        if (i + 1 < step) { c.style.cursor = "pointer"; c.addEventListener("click", () => { step = i + 1; render(); }); }
        bar.append(c);
      });
      return bar;
    }
    function segRow(label, options, current, onPick) {
      const wrap = el("div");
      wrap.append(el("div", "tiny", label));
      const row = el("div", "pq-seg");
      options.forEach(([v, t]) => row.append(makeButton(t, v === current ? "" : "ghost", () => onPick(v))));
      wrap.append(row); return wrap;
    }
    function render() {
      host.innerHTML = "";
      $("backDashboard").style.display = step === 1 ? "none" : "";
      host.append(stepsBar());
      if (step === 1) renderStep1();
      else if (step === 2) renderStep2();
      else if (step === 3) renderStep3();
      else if (step === 4) renderStep4();
      else renderStep5();
    }

    function renderStep1() {
      const body = el("div"); host.append(body);
      body.append(el("h3", "", "⚡ এখনই প্রশ্ন বানান"));
      body.append(segRow("কী বানাবেন", [["pdf", "📄 PDF"], ["docx", "📝 DOCX"], ["slides", "🖥️ স্লাইড"]], p.format, v => { p.format = v; render(); }));
      body.append(segRow("কোন পরীক্ষা", [["class", "Class 6–12"], ["admission", "Admission"]], p.kind, v => { p.kind = v; p.subject = ""; p.groupKey = ""; render(); }));
      if (p.kind === "class") {
        const cls = addField(body, "শ্রেণি", selectControl(Object.entries(CLASS_NAMES), p.classNo, false));
        cls.addEventListener("change", () => { p.classNo = cls.value; p.groupKey = ""; p.subject = ""; render(); });
        const needsGroup = Number(p.classNo) >= 9;
        const grp = addField(body, "বিভাগ (Class 9–12)", selectControl([["", "গ্রুপ নির্বাচন করো"], ...GROUPS], p.groupKey));
        grp.disabled = !needsGroup;
        grp.addEventListener("change", () => { p.groupKey = grp.value; p.subject = ""; render(); });
        const subj = addField(body, "বিষয়", selectControl(classSubjectOptions(p.classNo, p.groupKey), p.subject));
        subj.addEventListener("change", () => { p.subject = subj.value; });
      } else {
        const grp = addField(body, "Select Group", selectControl(GROUPS, p.groupKey));
        grp.addEventListener("change", () => { p.groupKey = grp.value; p.subject = ""; render(); });
        const opts = ADMISSION_SUBJECTS.filter(s => s[2] === "all" || s[2] === p.groupKey).map(s => [s[0], s[1]]);
        const subj = addField(body, "Select Subject", selectControl(opts, p.subject));
        subj.addEventListener("change", () => { p.subject = subj.value; });
      }
      const ch = addField(body, "Chapter Number", textControl(p.chapter, "যেমন: ১"));
      ch.addEventListener("input", () => { p.chapter = ch.value; });
      const chn = addField(body, "Chapter Name", textControl(p.chapterName, "অধ্যায়ের নাম"));
      chn.addEventListener("input", () => { p.chapterName = chn.value; });
      const ex = addField(body, "পরীক্ষার নাম", textControl(p.examName, "যেমন: ক্লাস টেস্ট"));
      ex.addEventListener("input", () => { p.examName = ex.value; });
      const actions = el("div", "actions");
      actions.append(makeButton("অধ্যায় বেছে প্রশ্ন বানান →", "full", async () => {
        if (!p.subject) return notify("বিষয় নির্বাচন করো।", "err");
        if (p.kind === "class" && Number(p.classNo) >= 9 && !p.groupKey) return notify("Class 9–12-এর জন্য বিভাগ নির্বাচন করো।", "err");
        if (p.kind === "admission" && !p.groupKey) return notify("Admission-এর জন্য গ্রুপ নির্বাচন করো।", "err");
        if (!p.chapter.trim() || !p.chapterName.trim()) return notify("Chapter number আর নাম দাও।", "err");
        if (!p.examName.trim()) return notify("পরীক্ষার নাম দাও।", "err");
        step = 2; await loadBank(); render();
      }));
      actions.append(makeButton("আগের প্রশ্নপত্র দেখো / এডিট করো", "ghost full", () => openMCQManager(p.kind)));
      body.append(actions);
    }

    async function loadBank() {
      const key = p.kind + "|" + p.subject + "|" + p.chapter;
      if (bankLoadedFor === key) return;
      bankLoadedFor = key; bank = []; bankSel = new Set();
      const table = p.kind === "admission" ? "admission_mcq_posts" : "class_prep_mcq_posts";
      const { data, error } = await db().from(table).select("id,title,subject,chapter,chapter_name,questions").eq("subject", p.subject);
      if (error) { notify("ব্যাংক লোড হয়নি: " + error.message, "err"); return; }
      (data || []).forEach(row => {
        (row.questions || []).forEach((q, qi) => {
          if (!q.question || !Array.isArray(q.options)) return;
          bank.push({ key: row.id + ":" + qi, question: q.question, options: q.options.slice(), multiple: !!q.multiple, answer: q.answer, explanation: q.explanation || "", source: row.chapter_name || row.title || "", include: true });
        });
      });
    }

    function renderStep2() {
      const body = el("div"); host.append(body);
      body.append(el("h3", "", "প্রশ্ন বাছাই"));
      body.append(el("p", "tiny", paperClassLabel(p) + " • " + paperSubjectName(p) + (p.chapterName ? " • " + p.chapterName : "") + " — ব্যাংকে " + bn(bank.length) + "টি প্রশ্ন আছে।"));
      const countLine = el("p", "tiny", "");
      const search = textControl("", "🔍 প্রশ্নের লেখা দিয়ে খুঁজুন");
      const tools = el("div", "actions");
      const allBtn = makeButton("সব বাছাই", "soft", () => { bank.forEach(q => bankSel.add(q.key)); drawBank(search.value); updateCount(); });
      const autoN = textControl("10", "সংখ্যা", "number"); autoN.style.maxWidth = "90px";
      const autoBtn = makeButton("⚡ অটো বাছাই", "soft", () => {
        const n = Math.max(1, Number(autoN.value) || 0);
        paperShuffle(bank.filter(q => !bankSel.has(q.key)), Date.now() % 100000).slice(0, n).forEach(q => bankSel.add(q.key));
        drawBank(search.value); updateCount();
      });
      tools.append(allBtn, autoN, autoBtn);
      const listHost = el("div");
      function updateCount() {
        const fresh = editor.getQuestions().filter(q => q.question.trim()).length;
        countLine.textContent = "নির্বাচিত: " + bn(bankSel.size) + "টি ব্যাংক প্রশ্ন" + (fresh ? " + " + bn(fresh) + "টি নতুন প্রশ্ন" : "") + " • মোট " + bn(bankSel.size + fresh) + "টি";
      }
      function drawBank(filter) {
        listHost.innerHTML = "";
        const shown = bank.filter(q => !filter || q.question.toLowerCase().includes(filter.toLowerCase()));
        if (!shown.length) { listHost.append(el("div", "empty", bank.length ? "খুঁজে কিছু মিললো না।" : "এই বিষয়ে ব্যাংকে এখনো কোনো প্রশ্ন নেই — নিচে নতুন প্রশ্ন যোগ করো।")); return; }
        shown.forEach(q => {
          const row = el("div", "pq-bank-row");
          const top = el("label", "checkrow");
          const cb = el("input"); cb.type = "checkbox"; cb.checked = bankSel.has(q.key);
          cb.addEventListener("change", () => { if (cb.checked) bankSel.add(q.key); else bankSel.delete(q.key); updateCount(); });
          top.append(cb, document.createTextNode(" " + q.question));
          row.append(top);
          const opts = el("div", "pq-opts pq-opts-2");
          q.options.forEach((o, oi) => {
            const correct = Array.isArray(q.answer) ? q.answer.includes(oi) : q.answer === oi;
            opts.append(el("div", "pq-opt" + (correct ? " pq-correct" : ""), "(" + PAPER_OPT_LETTERS[oi] + ") " + o + (correct ? " ✓" : "")));
          });
          row.append(opts);
          if (q.source) row.append(el("span", "pq-src", "📌 " + q.source));
          listHost.append(row);
        });
      }
      search.addEventListener("input", () => drawBank(search.value));
      body.append(countLine, search, tools, listHost);
      drawBank("");
      body.append(el("h3", "", "নতুন প্রশ্ন যোগ করো"));
      body.append(el("p", "tiny", "বর্তমান system-ই — এখানে প্রশ্ন লিখো, অপশন দাও, সঠিক উত্তর চিহ্নিত করো।"));
      body.append(editor.element);
      updateCount();
      const actions = el("div", "actions");
      actions.append(makeButton("← আগের ধাপ", "ghost", () => { step = 1; render(); }));
      actions.append(makeButton("ডিজাইন →", "", () => {
        const fresh = editor.getQuestions();
        for (let i = 0; i < fresh.length; i++) {
          const q = fresh[i];
          if (!q.question || q.options.some(x => !x)) return notify("নতুন প্রশ্ন " + bn(i + 1) + "-এর প্রশ্ন ও সব অপশন পূরণ করো।", "err");
          const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
          if (!answers.length || answers.some(x => !Number.isInteger(x) || x < 0 || x >= q.options.length)) return notify("নতুন প্রশ্ন " + bn(i + 1) + "-এর সঠিক উত্তর নির্বাচন করো।", "err");
        }
        p.questions = [...bank.filter(q => bankSel.has(q.key)), ...fresh.map(q => ({ ...q, source: "নতুন প্রশ্ন", include: true }))];
        if (!p.questions.length) return notify("অন্তত ১টি প্রশ্ন বাছাই করো বা নতুন প্রশ্ন যোগ করো।", "err");
        if (!p.fullMarks) p.fullMarks = p.questions.length;
        step = 3; render();
      }));
      body.append(actions);
    }

    function renderStep3() {
      const body = el("div"); host.append(body);
      body.append(el("h3", "", "🎨 ডিজাইন বাছাই"));
      const h = addField(body, "ঘণ্টা", textControl(p.timeH, "0", "number"));
      h.addEventListener("input", () => { p.timeH = Number(h.value) || 0; });
      const m = addField(body, "মিনিট", textControl(p.timeM, "20", "number"));
      m.addEventListener("input", () => { p.timeM = Number(m.value) || 0; });
      const fm = addField(body, "পূর্ণমান", textControl(p.fullMarks, "প্রশ্ন সংখ্যা", "number"));
      fm.addEventListener("input", () => { p.fullMarks = Number(fm.value) || 0; });
      body.append(el("h3", "", "হেডারে কী থাকবে"));
      [["institution", "প্রতিষ্ঠানের নাম"], ["classSubject", "শ্রেণি / বিষয়"], ["time", "সময়"], ["marks", "পূর্ণমান"], ["set", "সেট"], ["code", "বিষয় কোড"], ["source", "উৎস (বোর্ড/সাল)"]].forEach(([k, label]) => {
        const c = checkboxLine(label, p.header[k]);
        c.input.addEventListener("change", () => { p.header[k] = c.input.checked; });
        body.append(c.line);
      });
      const src = addField(body, "উৎস (বোর্ড/সাল)", textControl(p.sourceLine, "যেমন: ঢাকা বোর্ড ২০২৪"));
      src.addEventListener("input", () => { p.sourceLine = src.value; });
      body.append(el("h3", "", "ডিজাইন (PDF আর DOCX দুটোতেই একই)"));
      const grid = el("div", "pq-tpl-grid");
      PAPER_TEMPLATES.forEach(([key, name]) => {
        const card = el("div", "pq-tpl-card" + (p.template === key ? " on" : ""));
        card.append(el("div", "mock"), el("small", "", name));
        card.addEventListener("click", () => { p.template = key; render(); });
        grid.append(card);
      });
      body.append(grid);
      body.append(el("h3", "", "রং (হেডার, বর্ডার, প্রশ্নের নম্বর)"));
      const sw = el("div", "pq-swatches");
      PAPER_COLORS.forEach(c => {
        const s = el("div", "pq-sw" + (p.color === c ? " on" : ""), p.color === c ? "✓" : "");
        s.style.background = c;
        s.addEventListener("click", () => { p.color = c; render(); });
        sw.append(s);
      });
      body.append(sw);
      const actions = el("div", "actions");
      actions.append(makeButton("← আগের ধাপ", "ghost", () => { step = 2; render(); }));
      actions.append(makeButton("ফরম্যাট →", "", () => { step = 4; render(); }));
      body.append(actions);
    }

    function renderStep4() {
      const body = el("div"); host.append(body);
      body.append(el("h3", "", "🧩 প্রশ্ন ফরম্যাটিং"));
      body.append(segRow("প্রশ্ন ও উত্তর", [["questions", "শুধু প্রশ্ন"], ["with-answers", "উত্তরসহ প্রশ্ন"], ["answers-only", "শুধু উত্তর"], ["separate", "প্রশ্ন + আলাদা উত্তরপত্র"]], p.formatMode, v => { p.formatMode = v; render(); }));
      body.append(segRow("উৎস", [["show", "উৎসসহ"], ["hide", "উৎস ছাড়া"]], p.sourceShow ? "show" : "hide", v => { p.sourceShow = v === "show"; render(); }));
      body.append(segRow("অপশন সাজানো (MCQ)", [["auto", "অটো"], ["4", "৪ কলাম"], ["2", "২ কলাম"], ["1", "১ কলাম"]], p.optionLayout, v => { p.optionLayout = v; render(); }));
      body.append(segRow("সেট (প্রতি সেটে প্রশ্ন ও অপশনের ক্রম আলাদা)", PAPER_SETS.map(s => [s, s]), p.set, v => { p.set = v; render(); }));
      const ex = checkboxLine("প্রশ্নের নিচে ব্যাখ্যা দেখাও", p.explain);
      ex.input.addEventListener("change", () => { p.explain = ex.input.checked; });
      body.append(ex.line);
      const actions = el("div", "actions");
      actions.append(makeButton("← আগের ধাপ", "ghost", () => { step = 3; render(); }));
      actions.append(makeButton("✓ প্রিভিউ দেখুন →", "", () => { step = 5; render(); }));
      body.append(actions);
    }

    function renderStep5() {
      if (!document.getElementById("pq-style")) {
        const st = document.createElement("style"); st.id = "pq-style"; st.textContent = PAPER_CSS; document.head.appendChild(st);
      }
      const body = el("div"); host.append(body);
      body.append(el("h3", "", "প্রিভিউ — " + p.examName + " (" + bn(p.questions.length) + "টি প্রশ্ন)"));
      if (p.postId) {
        const ok = el("div", "notice", "✓ Online Exam-এ আপলোড হয়েছে — " + paperClassLabel(p) + " • " + paperSubjectName(p) + "। আবার আপলোড করলে একই পোস্ট আপডেট হবে।");
        body.append(ok);
        const okActs = el("div", "actions");
        okActs.append(makeButton("প্রশ্নপত্র দেখো", "ghost", () => openMCQManager(p.kind)));
        okActs.append(makeButton("আরেকটা বানাও", "soft", () => openPaperBuilder()));
        body.append(okActs);
      }
      const wrap = el("div", "pq-preview-wrap");
      wrap.innerHTML = paperHTML(p);
      body.append(wrap);
      const actions = el("div", "pq-actions");
      const dlLabel = p.format === "pdf" ? "⬇ PDF ডাউনলোড" : p.format === "docx" ? "⬇ DOCX ডাউনলোড" : "⬇ স্লাইড ডাউনলোড";
      actions.append(makeButton("← ফরম্যাট", "ghost", () => { step = 4; render(); }));
      actions.append(makeButton(dlLabel, "", async () => {
        const html = paperHTML(p);
        if (p.format === "pdf") printPaper(html, p.examName);
        else if (p.format === "docx") { downloadDoc(html, paperFileName(p, "doc")); notify("DOCX ডাউনলোড হচ্ছে।", "ok"); }
        else {
          try { await downloadSlides(p); notify("স্লাইড ডাউনলোড হচ্ছে।", "ok"); }
          catch (e) { notify("স্লাইড হয়নি: " + e.message, "err"); }
        }
      }));
      const upBtn = makeButton(p.postId ? "⬆ আবার আপলোড — আপডেট করো" : "⬆ Upload — Online Exam-এ পাঠাও", "", async () => {
        upBtn.disabled = true;
        try { await uploadPaper(p); render(); }
        catch (e) { notify("আপলোড হয়নি: " + e.message, "err"); upBtn.disabled = false; }
      });
      actions.append(upBtn);
      body.append(actions);
    }

    async function uploadPaper(p) {
      const qs = (p.questions || []).filter(q => q.include !== false).map(q => ({
        question: q.question, options: q.options, multiple: !!q.multiple, answer: q.answer,
        ...(q.explanation ? { explanation: q.explanation } : {})
      }));
      if (!qs.length) throw new Error("কোনো প্রশ্ন নেই।");
      const totalMin = Math.max(1, (Number(p.timeH) || 0) * 60 + (Number(p.timeM) || 0));
      const row = {
        title: p.examName.trim(), caption: (p.chapterName || "") + " • " + paperSubjectName(p),
        subject: p.subject, chapter: String(p.chapter || "").trim(), chapter_name: p.chapterName.trim(),
        duration: totalMin, questions: qs, image_url: "header-logo.png", sort_order: 0, is_active: true
      };
      if (p.kind === "admission") row.group_key = p.groupKey;
      else { row.program = "class-" + p.classNo; row.class_no = Number(p.classNo); row.group_key = p.groupKey || null; }
      const table = p.kind === "admission" ? "admission_mcq_posts" : "class_prep_mcq_posts";
      let result;
      if (p.postId) result = await db().from(table).update(row).eq("id", p.postId);
      else result = await db().from(table).insert(row).select("id").single();
      if (result.error) throw result.error;
      if (!p.postId && result.data && result.data.id) p.postId = result.data.id;
      if (window.CMAPushBroadcast) {
        window.CMAPushBroadcast.fromSave({ table, title: row.title, isNew: !p.postId }).then(function (r) {
          if (r && !r.ok && !r.skipped && !r.deduped) notify("Save hoyeche, kintu notification jayni: " + pushFailReason(r.reason), "error");
        });
      }
      notify("Online Exam-এ গেছে — " + paperClassLabel(p) + " • " + paperSubjectName(p) + " (" + bn(qs.length) + "টি প্রশ্ন)।", "ok");
    }

    render();
  }

  // ---------- Shared helpers ----------
  function printWindow(title, bodyHTML) {
    const w = window.open("", "_blank");
    if (!w) { notify("Popup block hoyeche — browser-e popup allow koro.", "err"); return; }
    w.document.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + pqEsc(title) + "</title><style>body{font-family:'Hind Siliguri',sans-serif;color:#0f172a;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #94a3b8;padding:6px 8px;font-size:14px}.b{display:inline-block;width:20px;height:20px;border:1.5px solid #334155;border-radius:50%;text-align:center;line-height:18px;font-size:11px;font-weight:700;margin-right:6px}</style></head><body>" + bodyHTML + "</body></html>");
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  }
  function sqlMissingHint(error) {
    const msg = error && error.message ? error.message : "";
    return /does not exist|relation|42P01|PGRST205/i.test(msg) ? " — notun table ekhono Supabase-e run kora hoy nai." : "";
  }

  // ---------- Coaching Management (Batch / Student / Fee — Hazira nai) ----------
  async function openCoaching() {
    setWorkspace("Coaching Management", "Batch, student, monthly fee o receipt — Hazira ekhane nai.");
    const host = $("workspace");
    const tabs = el("div", "actions");
    const body = el("div");
    host.append(tabs, body);
    let tab = "batch", batches = [], batchId = "", students = [];

    function renderTabs() {
      tabs.innerHTML = "";
      [["batch", "Batch"], ["student", "Student"], ["fee", "Fee o Receipt"]].forEach(([k, label]) => {
        tabs.append(makeButton(label, tab === k ? "" : "ghost", () => { tab = k; renderTabs(); loadTab(); }));
      });
    }
    function batchOptions() { return batches.map(b => [b.id, b.name + " • " + (b.class_name || "") + " • " + (b.subject || "")]); }
    async function loadBatches() {
      try {
        const { data, error } = await db().from("cma_batches").select("*").order("created_at", { ascending: false });
        if (error) throw error;
        batches = data || [];
        if (batchId && !batches.some(b => b.id === batchId)) batchId = "";
        if (!batchId && batches.length) batchId = batches[0].id;
      } catch (error) { notify("Batch load hoy nai: " + error.message + sqlMissingHint(error), "err"); batches = []; }
    }
    async function loadTab() {
      body.innerHTML = "";
      if (tab === "batch") return renderBatchTab();
      if (tab === "student") return renderStudentTab();
      return renderFeeTab();
    }
    function renderBatchTab() {
      const card = el("section", "qcard");
      card.append(el("h3", "", "Notun Batch"));
      const nameI = textControl("", "Batch-er nam — jemon: SSC Batch A");
      const classI = textControl("", "Class — jemon: 10");
      const subjectI = textControl("", "Subject — jemon: Physics");
      const feeI = textControl("", "Monthly fee (৳)", "number");
      addField(card, "Batch-er nam", nameI);
      addField(card, "Class", classI);
      addField(card, "Subject", subjectI);
      addField(card, "Monthly fee (৳)", feeI);
      card.append(makeButton("Batch toiri koro", "", async () => {
        const name = nameI.value.trim();
        if (!name) return notify("Batch-er nam likho.", "err");
        try {
          const { error } = await db().from("cma_batches").insert({ name, class_name: classI.value.trim() || null, subject: subjectI.value.trim() || null, monthly_fee: Number(feeI.value) || 0, created_by: currentUser ? currentUser.id : null });
          if (error) throw error;
          notify("Batch toiri hoyeche.", "ok");
          await loadBatches(); loadTab();
        } catch (error) { notify("Batch hoy nai: " + error.message + sqlMissingHint(error), "err"); }
      }));
      body.append(card);
      const list = el("div"); body.append(list);
      if (!batches.length) { list.append(el("div", "empty", "Ekhono kono batch nei.")); return; }
      batches.forEach(b => {
        const item = el("article", "item");
        const info = el("div", "info");
        info.append(el("b", "", b.name));
        info.append(el("small", "", (b.class_name ? "Class " + b.class_name + " • " : "") + (b.subject || "") + " • ৳" + (b.monthly_fee || 0) + "/month"));
        item.append(info);
        const acts = el("div", "acts");
        acts.append(makeButton("ডিলিট", "danger small", async () => {
          if (!confirm("Ei batch + tar shob student/fee delete hobe. Korbe?")) return;
          const { error } = await db().from("cma_batches").delete().eq("id", b.id);
          if (error) notify("Delete hoy nai: " + error.message, "err");
          else { notify("Batch delete hoyeche.", "ok"); await loadBatches(); loadTab(); }
        }));
        item.append(acts); list.append(item);
      });
    }
    async function renderStudentTab() {
      await loadBatches();
      if (!batches.length) { body.append(el("div", "empty", "Age Batch tab theke ekta batch banao.")); return; }
      const batchSel = selectControl(batchOptions(), batchId, false);
      batchSel.addEventListener("change", () => { batchId = batchSel.value; loadStudents(); });
      addField(body, "Batch", batchSel);
      const card = el("section", "qcard");
      card.append(el("h3", "", "Notun Student"));
      const nameI = textControl("", "Student-er nam");
      const phoneI = textControl("", "Phone — jemon: 01XXXXXXXXX", "tel");
      const rollI = textControl("", "Roll");
      addField(card, "Nam", nameI);
      addField(card, "Phone", phoneI);
      addField(card, "Roll", rollI);
      card.append(makeButton("Student jog koro", "", async () => {
        const name = nameI.value.trim();
        if (!name) return notify("Student-er nam likho.", "err");
        try {
          const { error } = await db().from("cma_batch_students").insert({ batch_id: batchId, name, phone: phoneI.value.trim() || null, roll: rollI.value.trim() || null, created_by: currentUser ? currentUser.id : null });
          if (error) throw error;
          notify("Student jog hoyeche.", "ok");
          nameI.value = ""; phoneI.value = ""; rollI.value = "";
          loadStudents();
        } catch (error) { notify("Student jog hoy nai: " + error.message + sqlMissingHint(error), "err"); }
      }));
      body.append(card);
      const list = el("div"); body.append(list);
      async function loadStudents() {
        list.innerHTML = ""; list.append(el("div", "loading", "লোড হচ্ছে…"));
        try {
          const { data, error } = await db().from("cma_batch_students").select("*").eq("batch_id", batchId).order("created_at", { ascending: true });
          if (error) throw error;
          students = data || [];
          list.innerHTML = "";
          if (!students.length) { list.append(el("div", "empty", "Ei batch-e ekhono kono student nei.")); return; }
          students.forEach(s => {
            const item = el("article", "item");
            const info = el("div", "info");
            info.append(el("b", "", s.name + (s.roll ? " (Roll " + s.roll + ")" : "")));
            info.append(el("small", "", s.phone || "Phone deowa nai"));
            item.append(info);
            const acts = el("div", "acts");
            acts.append(makeButton("ডিলিট", "danger small", async () => {
              if (!confirm(s.name + "-ke delete korbe?")) return;
              const { error: de } = await db().from("cma_batch_students").delete().eq("id", s.id);
              if (de) notify("Delete hoy nai: " + de.message, "err"); else { notify("Student delete hoyeche.", "ok"); loadStudents(); }
            }));
            item.append(acts); list.append(item);
          });
        } catch (error) { list.innerHTML = ""; list.append(el("div", "empty", "Student load hoy nai: " + error.message + sqlMissingHint(error))); }
      }
      await loadStudents();
    }
    async function renderFeeTab() {
      await loadBatches();
      if (!batches.length) { body.append(el("div", "empty", "Age Batch tab theke ekta batch banao.")); return; }
      const batchSel = selectControl(batchOptions(), batchId, false);
      addField(body, "Batch", batchSel);
      const studentSel = selectControl([], "");
      addField(body, "Student", studentSel);
      const card = el("section", "qcard");
      card.append(el("h3", "", "Fee Joma"));
      const monthI = textControl(new Date().toISOString().slice(0, 7), "YYYY-MM", "month");
      const amountI = textControl("", "Amount (৳)", "number");
      const methodSel = selectControl([["bkash", "bKash"], ["nagad", "Nagad"], ["cash", "Cash"]], "bkash", false);
      addField(card, "Month", monthI);
      addField(card, "Amount (৳)", amountI);
      addField(card, "Method", methodSel);
      card.append(makeButton("Fee joma dao + Receipt banao", "", async () => {
        const sid = studentSel.value;
        const amount = Number(amountI.value);
        if (!sid) return notify("Student select koro.", "err");
        if (!amount || amount <= 0) return notify("Sothik amount likho.", "err");
        const st = students.find(s => String(s.id) === sid);
        const receiptNo = "CMA-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + String(Date.now()).slice(-4);
        try {
          const { error } = await db().from("cma_fee_payments").insert({
            batch_id: batchId, student_id: sid, student_name: st ? st.name : "",
            month: monthI.value || new Date().toISOString().slice(0, 7),
            amount, method: methodSel.value, receipt_no: receiptNo,
            created_by: currentUser ? currentUser.id : null
          });
          if (error) throw error;
          notify("Fee joma hoyeche — Receipt: " + receiptNo, "ok");
          amountI.value = "";
          loadPayments();
        } catch (error) { notify("Fee joma hoy nai: " + error.message + sqlMissingHint(error), "err"); }
      }));
      body.append(card);
      const list = el("div"); body.append(list);
      const totalLine = el("p", "hint", "");
      body.append(totalLine);
      async function loadStudentsForFee() {
        try {
          const { data, error } = await db().from("cma_batch_students").select("*").eq("batch_id", batchId).order("name", { ascending: true });
          if (error) throw error;
          students = data || [];
          studentSel.innerHTML = "";
          const empty = el("option", "", "নির্বাচন করো"); empty.value = ""; studentSel.append(empty);
          students.forEach(s => { const o = el("option", "", s.name + (s.roll ? " (Roll " + s.roll + ")" : "")); o.value = String(s.id); studentSel.append(o); });
        } catch (error) { notify("Student load hoy nai: " + error.message, "err"); }
      }
      async function loadPayments() {
        list.innerHTML = ""; list.append(el("div", "loading", "লোড হচ্ছে…"));
        try {
          const { data, error } = await db().from("cma_fee_payments").select("*").eq("batch_id", batchId).order("created_at", { ascending: false }).limit(50);
          if (error) throw error;
          const rows = data || [];
          const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
          totalLine.textContent = "Ei batch-e moat joma (last 50): ৳" + total;
          list.innerHTML = "";
          if (!rows.length) { list.append(el("div", "empty", "Ekhono kono fee joma hoy nai.")); return; }
          rows.forEach(p => {
            const item = el("article", "item");
            const info = el("div", "info");
            info.append(el("b", "", (p.student_name || "Student") + " — ৳" + p.amount));
            info.append(el("small", "", (p.month || "") + " • " + (p.method || "") + " • Receipt: " + p.receipt_no + " • " + new Date(p.created_at).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" })));
            item.append(info);
            const acts = el("div", "acts");
            acts.append(makeButton("Receipt", "soft small", () => {
              const b = batches.find(x => x.id === batchId);
              printWindow("Receipt " + p.receipt_no,
                "<h2>Change Maker Academy — Fee Receipt</h2><p><b>Receipt No:</b> " + pqEsc(p.receipt_no) + "<br><b>Batch:</b> " + pqEsc(b ? b.name : "") + "<br><b>Student:</b> " + pqEsc(p.student_name || "") + "<br><b>Month:</b> " + pqEsc(p.month || "") + "<br><b>Method:</b> " + pqEsc(p.method || "") + "</p><h3>Amount: ৳" + pqEsc(p.amount) + "</h3><p>Tarikh: " + new Date(p.created_at).toLocaleString("bn-BD") + "</p><p>Signature: ______________________</p>");
            }));
            acts.append(makeButton("ডিলিট", "danger small", async () => {
              if (!confirm("Ei fee record delete korbe?")) return;
              const { error: de } = await db().from("cma_fee_payments").delete().eq("id", p.id);
              if (de) notify("Delete hoy nai: " + de.message, "err"); else { notify("Fee record delete hoyeche.", "ok"); loadPayments(); }
            }));
            item.append(acts); list.append(item);
          });
        } catch (error) { list.innerHTML = ""; list.append(el("div", "empty", "Fee load hoy nai: " + error.message + sqlMissingHint(error))); }
      }
      batchSel.addEventListener("change", async () => { batchId = batchSel.value; await loadStudentsForFee(); loadPayments(); });
      await loadStudentsForFee();
      await loadPayments();
    }
    renderTabs();
    await loadBatches();
    await loadTab();
  }

  function markBottomNav(key) {
    document.querySelectorAll(".bottom-nav [data-area]").forEach(b => b.classList.toggle("active", b.dataset.area === key));
  }

  $("workspace").addEventListener("click", event => {
    const tile=event.target.closest("[data-area]"); if(!tile)return;
    const key=tile.dataset.area; currentArea=key;
    markBottomNav(key);

    if(key==="go-video")openVideoManagement();
    if(key==="dashboard")openDashboard();
    if(key==="management")openManagement();
    if(key==="oe")openPaperBuilder();
    if(key==="coaching")openCoaching();
    if(key==="banners")openBanners();
    if(key==="class-exams")openMCQManager("class");
    if(key==="game-changer")openGameChanger();
    if(key==="free-home")openFreeHomeManager();
    if(key==="teachers")openTeachers();
    if(key==="stories")openStories();
    if(key==="guides")openGuides();
    if(key==="permissions")openPermissions();
    if(key==="notifications")openNotifications();
    if(key==="point-management"||key==="point-exchange")openPointManagement();
    if(key==="gift-management")openGiftManagement();
    if(key==="course-management")openCourseManagement();
  });
  document.addEventListener("click", event => {
    const tile=event.target.closest("[data-area]"); if(!tile)return;
    const key=tile.dataset.area; currentArea=key;
    markBottomNav(key);

    if(key==="go-video")openVideoManagement();
    if(key==="dashboard")openDashboard();
    if(key==="management")openManagement();
    if(key==="oe")openPaperBuilder();
    if(key==="coaching")openCoaching();
    if(key==="banners")openBanners();
    if(key==="class-exams")openMCQManager("class");
    if(key==="game-changer")openGameChanger();
    if(key==="free-home")openFreeHomeManager();
    if(key==="teachers")openTeachers();
    if(key==="stories")openStories();
    if(key==="guides")openGuides();
    if(key==="permissions")openPermissions();
    if(key==="notifications")openNotifications();
    if(key==="point-management"||key==="point-exchange")openPointManagement();
    if(key==="gift-management")openGiftManagement();
    if(key==="course-management")openCourseManagement();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
