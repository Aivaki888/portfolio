/**
 * Портфолио: правьте цены и контакты здесь.
 * telegram — логин без @ и без https://t.me/
 * Заявка с формы уходит на email.
 * Когда логин указан, в контактах появляется Telegram.
 */
const SITE = {
  name: "Иван Харитонов",
  telegram: "PUT_YOUR_USERNAME",
  email: "ivanharitonov158@gmail.com",
  phoneDisplay: "",
  phoneHref: "",
  hours: "по будням, 10:00–19:00 мск",
};

const PACKAGES = {
  landing: {
    id: "landing",
    name: "Заявка",
    offerName: "Лендинг «Заявка»",
    price: 39000,
    days: 10,
    revisions: 2,
    support: 14,
  },
  site: {
    id: "site",
    name: "Компания",
    offerName: "Сайт компании «Компания»",
    price: 79000,
    days: 18,
    revisions: 3,
    support: 30,
  },
  shop: {
    id: "shop",
    name: "Магазин",
    offerName: "Интернет-магазин «Магазин»",
    price: 149000,
    days: 25,
    revisions: 3,
    support: 30,
  },
};

const ADDONS = {
  copy: { landing: 8000, site: 16000, shop: 12000 },
  rush: 1.4,
  logo: 12000,
  extraPage: 8000,
  crm: 10000,
  payLanding: 8000,
  lang: 15000,
};

const BANNED_TELEGRAM = new Set([
  "PUT_YOUR_USERNAME",
  "username",
  "yourname",
  "your_telegram",
  "telegram",
]);

const BANNED_EMAIL = new Set([
  "you@email.com",
  "email@example.com",
  "name@domain.com",
]);

let lastEstimate = null;
let lastMessage = "";

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

function formatRub(value) {
  return `${new Intl.NumberFormat("ru-RU").format(value)}\u00A0₽`;
}

function daysLabel(n) {
  return `${n} ${plural(n, "рабочий день", "рабочих дня", "рабочих дней")}`;
}

function supportLabel(n) {
  return `${n} ${plural(n, "день", "дня", "дней")}`;
}

function revisionsLabel(n) {
  return `${n} ${plural(n, "круг", "круга", "кругов")} правок`;
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function cleanTelegram(value) {
  const name = String(value || "").trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{5,32}$/.test(name)) return "";
  if (BANNED_TELEGRAM.has(name)) return "";
  return name;
}

function cleanEmail(value) {
  const email = String(value || "").trim();
  if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) return "";
  if (BANNED_EMAIL.has(email.toLowerCase())) return "";
  return email;
}

function cleanPhone(href, display) {
  const phoneHref = String(href || "").trim();
  if (!/^\+[0-9]{10,15}$/.test(phoneHref)) return null;
  const phoneDisplay = String(display || "").trim() || phoneHref;
  return { href: phoneHref, display: phoneDisplay };
}

function applyMeta() {
  const text = `Портфолио Ивана Харитонова: лендинги, сайты компаний и небольшие магазины. Пакеты ${formatRub(PACKAGES.landing.price)}, ${formatRub(PACKAGES.site.price)} и ${formatRub(PACKAGES.shop.price)}. Сумма и срок фиксируются до оплаты.`;
  document.title = `${SITE.name} — портфолио разработчика сайтов и цены`;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", text);
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) ogDescription.setAttribute("content", text);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", document.title);
  document.querySelectorAll("[data-bind='name']").forEach((node) => {
    node.textContent = SITE.name;
  });
  const mono = document.querySelector(".mono");
  if (mono && SITE.name.trim()) mono.textContent = SITE.name.trim().charAt(0);
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  const hours = document.getElementById("hours");
  if (hours) {
    hours.textContent = `Отвечаю ${SITE.hours}. Если напишете позже, отвечу в ближайшее рабочее окно.`;
  }
}

function applyFills() {
  const map = {
    "landing.price": formatRub(PACKAGES.landing.price),
    "site.price": formatRub(PACKAGES.site.price),
    "shop.price": formatRub(PACKAGES.shop.price),
    "landing.days": daysLabel(PACKAGES.landing.days),
    "site.days": daysLabel(PACKAGES.site.days),
    "shop.days": daysLabel(PACKAGES.shop.days),
    "landing.revisions": revisionsLabel(PACKAGES.landing.revisions),
    "site.revisions": revisionsLabel(PACKAGES.site.revisions),
    "shop.revisions": revisionsLabel(PACKAGES.shop.revisions),
    "landing.support": supportLabel(PACKAGES.landing.support),
    "site.support": supportLabel(PACKAGES.site.support),
    "shop.support": supportLabel(PACKAGES.shop.support),
    range: `${formatRub(PACKAGES.landing.price)} – ${formatRub(PACKAGES.shop.price)}`,
    "addon.copy": `${formatRub(ADDONS.copy.landing)} / ${formatRub(ADDONS.copy.site)} / ${formatRub(ADDONS.copy.shop)}`,
    "addon.logo": formatRub(ADDONS.logo),
    "addon.page": formatRub(ADDONS.extraPage),
    "addon.crm": `от ${formatRub(ADDONS.crm)}`,
    "addon.lang": `от ${formatRub(ADDONS.lang)}`,
    "addon.pay": formatRub(ADDONS.payLanding),
    "addon.rush": String(ADDONS.rush).replace(".", ","),
  };

  document.querySelectorAll("[data-fill]").forEach((node) => {
    const value = map[node.dataset.fill];
    if (value != null) node.textContent = value;
  });
}

function renderContacts() {
  const telegram = cleanTelegram(SITE.telegram);
  const email = cleanEmail(SITE.email);
  const phone = cleanPhone(SITE.phoneHref, SITE.phoneDisplay);
  const list = document.getElementById("contact-list");
  const items = [];

  if (telegram) {
    items.push(`<li><a href="https://t.me/${telegram}" target="_blank" rel="noopener noreferrer">Telegram @${esc(telegram)}</a></li>`);
  }
  if (email) {
    items.push(`<li><a href="mailto:${esc(email)}">${esc(email)}</a></li>`);
  }
  if (phone) {
    items.push(`<li><a href="tel:${phone.href}">${esc(phone.display)}</a></li>`);
  }
  if (list) list.innerHTML = items.join("");

  const submitMain = document.getElementById("submit-main");
  const hint = document.getElementById("send-hint");
  const mailButton = document.getElementById("submit-mail");
  if (mailButton) mailButton.hidden = true;
  if (email && submitMain) {
    submitMain.textContent = "Отправить заявку";
    if (hint) hint.textContent = "Заявка придёт на почту. Отвечу по будням, 10:00–19:00 мск.";
  } else if (telegram) {
    if (submitMain) submitMain.textContent = "Открыть заявку в Telegram";
    if (hint) hint.textContent = `Заявка откроется в Telegram @${telegram}. Копия текста останется в буфере обмена.`;
  } else if (submitMain) {
    submitMain.textContent = "Скопировать текст заявки";
  }
}

function currentKind() {
  const input = document.querySelector('#calc input[name="kind"]:checked');
  return input ? input.value : "site";
}

function renderEstimate() {
  const kind = currentKind();
  const materialsInput = document.querySelector('#calc input[name="materials"]:checked');
  const timingInput = document.querySelector('#calc input[name="timing"]:checked');
  const copyInput = document.getElementById("need-copy");
  const checkInput = document.getElementById("check");
  if (!materialsInput || !timingInput || !copyInput || !checkInput) return;

  const materials = materialsInput.value;
  const rush = timingInput.value === "rush";
  const copy = copyInput.checked;
  const check = Number(checkInput.value) || 20000;
  const hypothesis = kind === "unsure";
  const pkg = PACKAGES[hypothesis ? "site" : kind];
  const copyPrice = ADDONS.copy[pkg.id];
  const subtotal = pkg.price + (copy ? copyPrice : 0);
  const total = rush ? Math.round((subtotal * ADDONS.rush) / 1000) * 1000 : subtotal;
  const days = rush ? Math.max(6, Math.round(pkg.days * 0.7)) : pkg.days;
  const daysText = rush ? `около ${daysLabel(days)}` : daysLabel(days);

  const checkLabel = document.getElementById("check-label");
  if (checkLabel) checkLabel.textContent = formatRub(check);

  const copyPriceNode = document.querySelector("[data-copy-price]");
  if (copyPriceNode) copyPriceNode.textContent = `+${formatRub(copyPrice)}`;

  const materialsNote = document.getElementById("materials-note");
  if (materialsNote) {
    const noteText = materials === "none"
      ? "Тексты можно добавить опцией ниже. Фото беру ваши, стоковые или закладываю съёмку отдельно."
      : materials === "part"
        ? "Соберу структуру из того, что уже есть, и отмечу, каких фактов не хватает."
        : "";
    materialsNote.hidden = !noteText;
    materialsNote.textContent = noteText;
  }

  const lines = [];
  if (copy || rush) {
    lines.push({ label: `Пакет «${pkg.name}»`, value: formatRub(pkg.price) });
    if (copy) lines.push({ label: "Тексты", value: formatRub(copyPrice) });
    if (rush) lines.push({ label: `Срочность ×${String(ADDONS.rush).replace(".", ",")}`, value: `+${formatRub(total - subtotal)}` });
  }

  const notes = [];
  if (hypothesis) {
    notes.push("Пока считаю пакет «Компания» как средний ориентир. На созвоне можно перейти на лендинг или магазин.");
  }
  if (copy) notes.push("Тексты под ключ входят в сумму.");
  else if (materials === "none") notes.push("Тексты в сумму не входят. Добавьте опцию или заложите свои формулировки.");
  else if (materials === "part") notes.push("Часть текстов ваша. Я соберу из них страницу и покажу пробелы.");
  else notes.push("Тексты и фото в этой сумме считаю вашими.");
  if (materials !== "full") notes.push("Съёмка, если своих кадров нет, считается отдельно.");
  if (rush) notes.push("Срочную дату подтверждаю до оплаты: ближайший слот может быть занят.");

  const leads = Math.max(1, Math.ceil(total / check));
  const leadsHalf = Math.max(1, Math.ceil(total / (check * 0.5)));
  const payback = `При среднем чеке ${formatRub(check)} сумма отбивается за ${leads} ${plural(leads, "заказ", "заказа", "заказов")} по выручке. При марже 50% заложите примерно ${leadsHalf} ${plural(leadsHalf, "заказ", "заказа", "заказов")}.`;

  const kicker = document.getElementById("result-kicker");
  const name = document.getElementById("result-name");
  const price = document.getElementById("result-price");
  const daysNode = document.getElementById("result-days");
  const fine = document.getElementById("result-fine");
  const paybackNode = document.getElementById("result-payback");
  if (kicker) kicker.textContent = hypothesis ? "Ориентир, пока формат не выбран" : "Рекомендуемый пакет";
  if (name) name.textContent = pkg.name;
  if (price) price.textContent = formatRub(total);
  if (daysNode) daysNode.textContent = daysText;
  if (paybackNode) paybackNode.textContent = payback;
  if (fine) {
    fine.textContent = copy || rush
      ? "Выше цены пакета из-за выбранных опций. В письменной смете будет эта сумма, если состав не изменится."
      : "Совпадает с ценой пакета. Письменная смета после созвона зафиксирует эту сумму при том же составе.";
  }

  fillList(document.getElementById("result-break"), lines);
  fillList(document.getElementById("result-notes"), notes);

  lastEstimate = {
    kind,
    name: pkg.name,
    price: total,
    daysLabel: daysText,
  };
  updateFormEstimate();
}

function fillList(list, items) {
  if (!list) return;
  list.replaceChildren();
  items.forEach((item) => {
    const li = document.createElement("li");
    if (typeof item === "string") {
      li.textContent = item;
    } else {
      const label = document.createElement("span");
      const value = document.createElement("b");
      label.textContent = item.label;
      value.textContent = item.value;
      li.append(label, value);
    }
    list.append(li);
  });
  list.hidden = items.length === 0;
}

function updateFormEstimate() {
  const node = document.getElementById("form-estimate");
  if (!node || !lastEstimate) return;
  node.textContent = `К заявке приложится ориентир калькулятора: «${lastEstimate.name}», ${formatRub(lastEstimate.price)}, ${lastEstimate.daysLabel}.`;
}

function initSelectButtons() {
  document.querySelectorAll("[data-select]").forEach((node) => {
    node.addEventListener("click", () => {
      const id = node.dataset.select;
      const radio = document.querySelector(`#calc input[name="kind"][value="${id}"]`);
      if (radio) radio.checked = true;
      const need = document.getElementById("need");
      if (need && [...need.options].some((option) => option.value === id)) need.value = id;
      renderEstimate();
    });
  });

  const useEstimate = document.getElementById("use-estimate");
  if (useEstimate) {
    useEstimate.addEventListener("click", () => {
      if (!lastEstimate) return;
      const value = lastEstimate.kind === "unsure" ? "unsure" : lastEstimate.kind;
      const need = document.getElementById("need");
      if (need && [...need.options].some((option) => option.value === value)) need.value = value;
      updateFormEstimate();
    });
  }
}

function setError(input, message) {
  const field = input.closest(".field");
  if (!field) return;
  const error = field.querySelector(".err");
  if (message) {
    field.classList.add("is-error");
    if (error) {
      error.hidden = false;
      error.textContent = message;
    }
    input.setAttribute("aria-invalid", "true");
  } else {
    field.classList.remove("is-error");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    input.removeAttribute("aria-invalid");
  }
}

function validateForm() {
  const name = document.getElementById("fname");
  const contact = document.getElementById("fcontact");
  const nameOk = name.value.trim().length >= 2;
  const contactOk = contact.value.trim().length >= 3;
  setError(name, nameOk ? "" : "Напишите, как к вам обращаться.");
  setError(contact, contactOk ? "" : "Оставьте Telegram или телефон.");
  if (!nameOk) {
    name.focus();
    return false;
  }
  if (!contactOk) {
    contact.focus();
    return false;
  }
  return true;
}

function buildMessage() {
  const name = document.getElementById("fname").value.trim();
  const contact = document.getElementById("fcontact").value.trim();
  const need = document.getElementById("need");
  const needLabel = need.options[need.selectedIndex].text;
  let comment = document.getElementById("fcomment").value.trim();
  if (comment.length > 400) comment = `${comment.slice(0, 400)}…`;

  const lines = [
    "Здравствуйте! Хочу обсудить сайт.",
    `Меня зовут ${name}.`,
    `Связь: ${contact}.`,
    `Формат: ${needLabel}.`,
  ];
  if (comment) lines.push(`Задача: ${comment}`);
  if (lastEstimate) {
    lines.push(`Ориентир калькулятора: пакет «${lastEstimate.name}», ${formatRub(lastEstimate.price)}, ${lastEstimate.daysLabel}.`);
  }
  lines.push("Жду, подходит ли формат и когда можно созвониться.");
  return lines.join("\n");
}

async function sendApplication(payload) {
  const email = cleanEmail(SITE.email);
  if (!email) return { ok: false };
  const params = new URLSearchParams();
  params.set("_subject", `Заявка на сайт — ${payload.name}`);
  params.set("_template", "table");
  params.set("_captcha", "false");
  params.set("Имя", payload.name);
  params.set("Связь", payload.contact);
  params.set("Формат", payload.need);
  if (payload.comment) params.set("Задача", payload.comment);
  if (payload.estimate) params.set("Смета", payload.estimate);
  params.set("Сообщение", payload.message);
  const reply = cleanEmail(payload.contact);
  if (reply) params.set("_replyto", reply);

  const response = await fetch(`https://formsubmit.co/ajax/${email}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: params.toString(),
  });
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  const ok = response.ok && (data.success === true || data.success === "true");
  return { ok, message: typeof data.message === "string" ? data.message : "" };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function initForm() {
  const form = document.getElementById("brief");
  const success = document.getElementById("success");
  if (!form || !success) return;

  form.addEventListener("input", (event) => {
    const field = event.target.closest(".field");
    if (!field || !field.classList.contains("is-error")) return;
    const input = field.querySelector("input, select, textarea");
    if (input && input.value.trim()) setError(input, "");
  });

  const showSuccess = (text) => {
    const successText = document.getElementById("success-text");
    const preview = document.getElementById("success-pre");
    const telegramLink = document.getElementById("success-tg");
    const mailLink = document.getElementById("success-mail");
    if (preview) preview.textContent = lastMessage;
    if (telegramLink) telegramLink.hidden = true;
    if (mailLink) mailLink.hidden = true;
    if (successText) successText.textContent = text;
    form.hidden = true;
    success.hidden = false;
    const title = document.getElementById("success-title");
    if (title) title.focus();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value.trim()) return;

    lastMessage = buildMessage();
    const email = cleanEmail(SITE.email);
    const name = document.getElementById("fname").value.trim();
    const contact = document.getElementById("fcontact").value.trim();
    const need = document.getElementById("need");
    const needLabel = need.options[need.selectedIndex].text;
    let comment = document.getElementById("fcomment").value.trim();
    if (comment.length > 400) comment = `${comment.slice(0, 400)}…`;
    const estimate = lastEstimate
      ? `пакет «${lastEstimate.name}», ${formatRub(lastEstimate.price)}, ${lastEstimate.daysLabel}`
      : "";

    if (email) {
      const submitMain = document.getElementById("submit-main");
      const hint = document.getElementById("send-hint");
      if (submitMain) {
        submitMain.disabled = true;
        submitMain.textContent = "Отправляю…";
      }
      let result = { ok: false, message: "" };
      try {
        result = await sendApplication({ name, contact, need: needLabel, comment, estimate, message: lastMessage });
      } catch {
        result = { ok: false, message: "" };
      }
      if (submitMain) {
        submitMain.disabled = false;
        submitMain.textContent = "Отправить заявку";
      }
      if (!result.ok) {
        if (hint) hint.textContent = "Не получилось отправить. Проверьте интернет и нажмите ещё раз.";
        return;
      }
      showSuccess("Заявка отправлена. Отвечу в ближайшее рабочее окно.");
      return;
    }

    const telegram = cleanTelegram(SITE.telegram);
    const successText = document.getElementById("success-text");
    const preview = document.getElementById("success-pre");
    const telegramLink = document.getElementById("success-tg");
    if (preview) preview.textContent = lastMessage;
    if (telegramLink) telegramLink.hidden = true;

    if (telegram && telegramLink) {
      const href = `https://t.me/${telegram}?text=${encodeURIComponent(lastMessage)}`;
      telegramLink.href = href;
      telegramLink.hidden = false;
      const copied = await copyText(lastMessage);
      if (successText) {
        successText.textContent = copied
          ? "Открываю Telegram с текстом заявки. Если окно не появилось, нажмите кнопку ниже. Копия также в буфере."
          : "Открываю Telegram с текстом заявки. Если окно не появилось, нажмите кнопку ниже.";
      }
      window.open(href, "_blank", "noopener,noreferrer");
    } else {
      const copied = await copyText(lastMessage);
      if (successText) {
        successText.textContent = copied
          ? "Текст заявки скопирован. Вставьте его в Telegram или почту."
          : "Не удалось скопировать автоматически. Текст ниже можно выделить вручную.";
      }
    }

    form.hidden = true;
    success.hidden = false;
    const title = document.getElementById("success-title");
    if (title) title.focus();
  });

  const edit = document.getElementById("edit-brief");
  if (edit) {
    edit.addEventListener("click", () => {
      success.hidden = true;
      form.hidden = false;
      const name = document.getElementById("fname");
      if (name) name.focus();
    });
  }

  const copyAgain = document.getElementById("copy-again");
  if (copyAgain) copyAgain.addEventListener("click", () => copyText(lastMessage));

  const need = document.getElementById("need");
  if (need) need.addEventListener("change", updateFormEstimate);
}

function initNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const label = toggle.querySelector("span");

  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (label) label.textContent = "Меню";
  };
  const openNav = () => {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    if (label) label.textContent = "Закрыть";
  };

  toggle.addEventListener("click", () => {
    if (nav.classList.contains("is-open")) closeNav();
    else openNav();
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNav();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
}

function initScroll() {
  const progress = document.getElementById("progress");
  const onScroll = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`;
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initSpy() {
  const links = [...document.querySelectorAll("#site-nav a")];
  const items = links
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section);
  if (!items.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute("aria-current"));
      const current = links.find((link) => link.getAttribute("href") === `#${entry.target.id}`);
      if (current) current.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

  items.forEach(({ section }) => observer.observe(section));
}

function initMobileBar() {
  const watch = [document.querySelector(".hero"), document.getElementById("contact"), document.querySelector(".footer")].filter(Boolean);
  if (!watch.length || !("IntersectionObserver" in window)) return;
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    document.body.classList.toggle("bar-off", visible.size > 0);
  }, { threshold: 0.08 });
  watch.forEach((node) => observer.observe(node));
}

function injectLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${SITE.name} — разработка сайтов`,
    areaServed: "RU",
    currenciesAccepted: "RUB",
    makesOffer: Object.values(PACKAGES).map((pkg) => ({
      "@type": "Offer",
      name: pkg.offerName,
      price: String(pkg.price),
      priceCurrency: "RUB",
    })),
  };
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

function initReveal() {
  const nodes = document.querySelectorAll(".section, .hero-shelf, .quote-band");
  if (!nodes.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  nodes.forEach((node) => observer.observe(node));
}

function init() {
  applyMeta();
  applyFills();
  renderContacts();
  initNav();
  initScroll();
  initReveal();
  initSpy();
  initSelectButtons();
  renderEstimate();
  initForm();
  initMobileBar();
  injectLd();
  const calc = document.getElementById("calc");
  if (calc) {
    calc.addEventListener("input", renderEstimate);
    calc.addEventListener("change", renderEstimate);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
