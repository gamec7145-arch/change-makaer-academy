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
    $("loginView").classList.toggle("hide", view !== "login");
    $("dashboardView").classList.toggle("hide", view !== "dashboard");
    $("workspaceView").classList.toggle("hide", view !== "workspace");
    $("logoutBtn").classList.toggle("hide", view === "login");
  }
  function setWorkspace(title, description) {
    $("workspaceTitle").textContent = title;
    $("workspaceDesc").textContent = description || "";
    $("workspace").innerHTML = "";
    showView("workspace");
    goUp = () => showView("dashboard");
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

    showView("dashboard");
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
  $("backDashboard").addEventListener("click", () => { currentArea = ""; showView("dashboard"); notify(""); markBottomNav("go-home"); });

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
    if (config.backLabel) actions.append(makeButton("← " + config.backLabel, "ghost", config.onBack || (() => showView("dashboard"))));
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
      answer: Array.isArray(q.answer) ? q.answer.map(Number) : (q.answer == null ? 0 : Number(q.answer))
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
        cards.append(card);
      });
    }
    const add = makeButton("+ Add Question", "soft", () => { questions.push({ question:"", options:["","","",""], multiple:false, answer:0 }); draw(); });
    wrap.append(cards, add); draw();
    return { element: wrap, getQuestions: () => questions.map(q => ({ question:q.question.trim(), options:q.options.map(x => String(x || "").trim()), multiple:!!q.multiple, answer:q.multiple ? q.answer.map(Number) : Number(q.answer) })) };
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
  // ---------- Point Exchange: redeem request approve / cancel ----------
  async function openPointExchange() {
    setWorkspace("Point Exchange", "Student ra point redeem chaile ekhane request ashe — taka pathiye Approve, ba Cancel koro (cancel korle point ferot jabe).");
    const host = $("workspace");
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

  async function openTeachers() {
    openListManager({area:"teachers",table:"cma_teachers",title:"Teacher Management",description:"Photo, Name, Subject ও Community User ID দাও — Teacher নিজে থেকেই Homepage ও Teachers page দুই জায়গায় চলে যাবে।",orderBy:"sort_order",folder:"teachers",active:false,fields:[{key:"photo_url",label:"Teacher Photo",type:"file",accept:"image/*",required:true},{key:"name",label:"Teacher Name",required:true},{key:"subject",label:"Subject",required:true},{key:"community_user_id",label:"Community User ID",placeholder:"না থাকলে ফাঁকা রাখো",validate:v=>!v||/^[0-9a-f]{8}$/i.test(v)||UUID.test(v)?"":"Community User ID সঠিক নয়। Profile-এর ৮ অক্ষরের Member ID দাও, অথবা ফাঁকা রাখো।",resolve:async v=>{if(!v||UUID.test(v))return v;const found=await findProfiles(v);if(found.length!==1)throw new Error("এই Member ID-এর কোনো user পাওয়া যায়নি।");return found[0].user_id;}},{key:"sort_order",type:"number",label:"Sort Order (ছোট সংখ্যা আগে দেখাবে; ফাঁকা/০ দিলে সবার শেষে বসবে)",placeholder:"যেমন: 1"}],transform:(p,record)=>Object.assign({show_on_homepage:true,show_on_teachers_page:true,is_active:true,community_user_id:p.community_user_id||null},{}),fileKeys:["photo_url"],itemTitle:r=>r.name,itemSub:r=>r.subject||""});
  }
  const videoError = v => window.CMAVideo.parse(v) ? "" : "ভিডিও লিংকটি চেনা যাচ্ছে না। YouTube ভিডিওর Share → Copy link থেকে লিংক দাও (Channel লিংক নয়)।";
  async function openStories() {
    openListManager({area:"stories",table:"student_stories",title:"শিক্ষার্থীরা যা বলছে",description:"YouTube video embed করো; ভিডিওটি Homepage testimonial carousel-এ দেখাবে।",orderBy:"sort_order",folder:"student-stories",fields:[{key:"title",label:"Story Title",required:true},{key:"student_name",label:"Student Name"},{key:"class_label",label:"Class / Batch"},{key:"video_url",label:"Video Embed URL",required:true,validate:videoError},{key:"thumbnail_url",label:"Video Thumbnail (optional)",type:"file",accept:"image/*"},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["thumbnail_url"],itemSub:r=>[r.student_name,r.class_label].filter(Boolean).join(" • ")});
  }

  // Guide hierarchy: Guide post -> guide_items (Subjects) -> guide_chapters (Chapters + PDF)
  async function openGuides() {
    openListManager({area:"guides",table:"guide_posts",title:"Lecture Sheet",description:"Guide নাম ও Thumbnail তৈরি করো; এরপর Subject, Chapter এবং PDF যোগ করো।",orderBy:"sort_order",folder:"guide",fields:[{key:"title",label:"Select Name / Guide Title",required:true},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Guide Thumbnail",type:"file",accept:"image/*",required:true},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url"],beforeDelete:async post=>{const {data:subjects,error}=await db().from("guide_items").select("id,image_url,pdf_url").eq("post_id",post.id);if(error)throw error;for(const subject of (subjects||[])){const {data:chapters,error:ce}=await db().from("guide_chapters").select("image_url,pdf_url").eq("subject_id",subject.id);if(ce)throw ce;for(const ch of (chapters||[])){await removeFile(ch.image_url);await removeFile(ch.pdf_url);}const {error:de}=await db().from("guide_chapters").delete().eq("subject_id",subject.id);if(de)throw de;await removeFile(subject.image_url);await removeFile(subject.pdf_url);}const {error:di}=await db().from("guide_items").delete().eq("post_id",post.id);if(di)throw di;},childAction:{label:"Subjects",run:post=>openGuideSubjects(post)}});
  }
  async function openGuideSubjects(post) {
    openListManager({area:"guide-subjects",table:"guide_items",title:"Guide • "+post.title+" • Subjects",description:"এই Guide-এর subject name ও thumbnail যোগ করো।",filter:{post_id:post.id},orderBy:"sort_order",folder:"guide-subjects",fields:[{key:"title",label:"Subject Name",required:true},{key:"description",label:"Description",type:"textarea"},{key:"image_url",label:"Subject Thumbnail",type:"file",accept:"image/*",required:true},{key:"sort_order",label:"Sort Order",type:"number",defaultValue:0}],fileKeys:["image_url"],beforeDelete:async subject=>{const {data:chapters,error}=await db().from("guide_chapters").select("image_url,pdf_url").eq("subject_id",subject.id);if(error)throw error;for(const ch of (chapters||[])){await removeFile(ch.image_url);await removeFile(ch.pdf_url);}const {error:de}=await db().from("guide_chapters").delete().eq("subject_id",subject.id);if(de)throw de;},childAction:{label:"Chapters",run:subject=>openGuideChapters(post,subject)},backLabel:"Guide List",onBack:openGuides});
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

  // ---------- Permission ----------
  const ROLE_NAMES = { admin: "Admin", creator: "Creator", developer: "Developer", moderator: "Moderator" };
  async function openPermissions() {
    setWorkspace("Permission", "User খুঁজে Admin বা Creator করো — তারা Community-র Creator Panel-এ post করতে পারবে।");
    const host = $("workspace");
    const search = searchBar("Member ID বা নাম লিখো", () => runSearch());
    host.append(search.form);
    const results = el("div"); const current = el("div");
    host.append(results, el("div", "divider"), el("h3", "", "যাদের permission আছে"), current);
    let roles = {};

    async function setRole(userId, profile, role) {
      const old = roles[userId];
      const who = nameOf(profile) + " (" + memberId(userId) + ")";
      if (!confirm(role ? who + " কে " + ROLE_NAMES[role] + " করবে?" : who + " এর " + (ROLE_NAMES[old] || old) + " permission সরাবে?")) return;
      try {
        let result;
        const table = db().from("community_creator_roles");
        if (!role) result = await table.delete().eq("user_id", userId);
        else if (old) result = await table.update({ role }).eq("user_id", userId);
        else result = await table.insert({ user_id: userId, role });
        if (result.error) throw result.error;
        await loadRoles();
        if (search.input.value.trim()) await runSearch();
        notify("Permission সেভ হয়েছে।", "ok");
      } catch (error) { notify("সেভ হয়নি: " + error.message + setupHint(error), "err"); }
    }
    function row(profile, userId) {
      const role = roles[userId];
      const item = userRow(profile, userId, [role ? "এখন: " + (ROLE_NAMES[role] || role) : "কোনো permission নেই"]);
      const acts = el("div", "acts");
      if (role !== "admin") acts.append(makeButton("Admin করো", "soft small", () => setRole(userId, profile, "admin")));
      if (role !== "creator") acts.append(makeButton("Creator করো", "soft small", () => setRole(userId, profile, "creator")));
      if (role) acts.append(makeButton("সরাও", "danger small", () => setRole(userId, profile, null)));
      item.append(acts); return item;
    }
    async function loadRoles() {
      try {
        const { data, error } = await db().from("community_creator_roles").select("user_id,role");
        if (error) throw error;
        roles = {}; (data || []).forEach(r => { roles[r.user_id] = r.role; });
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
        const found = await findProfiles(term);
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
    const grid = el("div", "grid");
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
    function render(term) {
      list.innerHTML = "";
      const rows = !term ? all : all.filter(u =>
        (u.name || "").toLowerCase().includes(term) ||
        (u.email || "").toLowerCase().includes(term) ||
        (u.id || "").toLowerCase().includes(term) ||
        memberId(u.id).toLowerCase().includes(term));
      if (!rows.length) { list.append(el("div", "empty", term ? "Kono user mileni." : "Kono user pawa jayni.")); return; }
      rows.forEach(u => {
        const lines = ["Mail: " + (u.email || "—")];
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
      // 2) Community profile: nam, institution, avatar.
      const { data: profs, error: perr } = await db().from("cma_community_profiles").select("user_id,full_name,avatar_url,institution").order("full_name", { ascending: true }).limit(500);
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
    const b = el("button", "tile"); b.type = "button";
    // Direct handler (no data-area): workspace clicks bubble to TWO delegated
    // listeners, so a data-area tile here would open its workspace twice.
    b.addEventListener("click", () => { currentArea = area; markBottomNav(area); action(); });
    const tx = el("span"); tx.append(el("b", "", label), el("small", "", sub));
    b.append(el("span", "ico", ico), tx);
    return b;
  }
  function openManagement() {
    setWorkspace("Management", "Banner, teacher, notification, point ar permission — shob ekhane.");
    const grid = el("div", "grid");
    grid.append(
      subTile("banners", openBanners, "▧", "Banner Management", "Homepage banner upload, sorting, delete"),
      subTile("teachers", openTeachers, "♙", "Teachers", "Homepage ও Teachers page"),
      subTile("notifications", openNotifications, "", "Notifications", "Phone e push notification pathao"),
      subTile("point-exchange", openPointExchange, "৳", "Point Exchange", "Point redeem request approve / cancel koro"),
      subTile("permissions", openPermissions, "✓", "Permission", "Admin ও Creator যোগ করো"),
      subTile("coaching", openCoaching, "🏫", "Coaching Management", "Batch, student, monthly fee o receipt")
    );
    $("workspace").append(grid);
  }
  function openVideoManagement() {
    setWorkspace("Video Management", "Homepage video, Game Changer o Free Class — shob video content ekhane.");
    const grid = el("div", "grid");
    grid.append(
      subTile("game-changer", openGameChanger, "◈", "Game Changer 2.0", "SSC, HSC and Admission content"),
      subTile("free-home", openFreeHomeManager, "▷", "Free Classes", "Homepage video cards and comments page"),
      subTile("stories", openStories, "▣", "শিক্ষার্থীরা যা বলছে", "Homepage testimonial videos")
    );
    $("workspace").append(grid);
  }


  // ---------- Shared helpers ----------
  function printWindow(title, bodyHTML) {
    const w = window.open("", "_blank");
    if (!w) { notify("Popup block hoyeche — browser-e popup allow koro.", "err"); return; }
    w.document.write("<!DOCTYPE html><html><head><meta charset='utf-8'><title>" + title + "</title><style>body{font-family:'Hind Siliguri',sans-serif;color:#0f172a;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #94a3b8;padding:6px 8px;font-size:14px}.b{display:inline-block;width:20px;height:20px;border:1.5px solid #334155;border-radius:50%;text-align:center;line-height:18px;font-size:11px;font-weight:700;margin-right:6px}</style></head><body>" + bodyHTML + "</body></html>");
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
                "<h2>Change Maker Academy — Fee Receipt</h2><p><b>Receipt No:</b> " + p.receipt_no + "<br><b>Batch:</b> " + (b ? b.name : "") + "<br><b>Student:</b> " + (p.student_name || "") + "<br><b>Month:</b> " + (p.month || "") + "<br><b>Method:</b> " + (p.method || "") + "</p><h3>Amount: ৳" + p.amount + "</h3><p>Tarikh: " + new Date(p.created_at).toLocaleString("bn-BD") + "</p><p>Signature: ______________________</p>");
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
    if(key==="go-home"){currentArea="";showView("dashboard");notify("");}
    if(key==="go-video")openVideoManagement();
    if(key==="dashboard")openDashboard();
    if(key==="management")openManagement();
    if(key==="oe")openMCQManager("class");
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
    if(key==="point-exchange")openPointExchange();
  });
  document.addEventListener("click", event => {
    const tile=event.target.closest("[data-area]"); if(!tile)return;
    const key=tile.dataset.area; currentArea=key;
    markBottomNav(key);
    if(key==="go-home"){currentArea="";showView("dashboard");notify("");}
    if(key==="go-video")openVideoManagement();
    if(key==="dashboard")openDashboard();
    if(key==="management")openManagement();
    if(key==="oe")openMCQManager("class");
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
    if(key==="point-exchange")openPointExchange();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
