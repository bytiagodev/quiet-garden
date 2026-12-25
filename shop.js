// Hours by weekday, Sunday first: [opens, closes], or null for a closed day.
const HOURS = [null, null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 14]];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function doorSign(now) {
  const today = HOURS[now.getDay()];
  if (today && now.getHours() >= today[0] && now.getHours() < today[1]) return { open: true, text: `Open until ${today[1]}:00` };
  if (today && now.getHours() < today[0]) return { open: false, text: `Closed. Opens today at ${today[0]}:00` };
  for (let i = 1; i <= 7; i++) {
    const day = (now.getDay() + i) % 7;
    if (HOURS[day]) return { open: false, text: `Closed. Opens ${i === 1 ? "tomorrow" : "on " + DAYS[day]} at ${HOURS[day][0]}:00` };
  }
}

const euros = (cents) => "€" + (cents % 100 ? (cents / 100).toFixed(2) : cents / 100);
const total = (basket, goods) => Object.entries(basket).reduce((sum, [id, n]) => sum + goods[id].cents * n, 0);

function start() {
  document.documentElement.classList.add("js");
  const $ = (id) => document.getElementById(id);
  const goods = {};
  document.querySelectorAll("[data-cents]").forEach((el) => {
    goods[el.dataset.id] = { name: el.dataset.name, cents: Number(el.dataset.cents), stock: Number(el.dataset.stock) || 99 };
  });

  const sign = doorSign(new Date());
  $("sign").textContent = sign.text;
  $("sign").classList.toggle("open", sign.open);

  let basket = {};
  try {
    const saved = JSON.parse(localStorage.getItem("quiet-garden-basket")) || {};
    for (const id in saved) if (goods[id] && saved[id] >= 1) basket[id] = Math.min(goods[id].stock, Math.floor(saved[id]));
  } catch { /* storage is off or damaged: start with an empty basket */ }

  function draw() {
    const ids = Object.keys(basket);
    $("count").textContent = ids.reduce((n, id) => n + basket[id], 0);
    $("lines").replaceChildren(...ids.map((id) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = goods[id].name;
      const amount = document.createElement("span");
      amount.className = "amount";
      for (const [step, label] of [[-1, "One less"], [1, "One more"]]) {
        const b = document.createElement("button");
        b.textContent = step < 0 ? "−" : "+";
        b.setAttribute("aria-label", `${label}: ${goods[id].name}`);
        b.dataset.step = step; b.dataset.for = id;
        b.disabled = step > 0 && basket[id] >= goods[id].stock;
        amount.append(b);
        if (step < 0) { const n = document.createElement("b"); n.textContent = basket[id]; amount.append(n); }
      }
      const cost = document.createElement("span");
      cost.textContent = euros(goods[id].cents * basket[id]);
      li.append(name, amount, cost);
      return li;
    }));
    $("total").textContent = ids.length ? `Total ${euros(total(basket, goods))}` : "Your basket is empty.";
    $("pay").hidden = !ids.length;
    if (!ids.length) $("pay-note").textContent = "";
    try { localStorage.setItem("quiet-garden-basket", JSON.stringify(basket)); } catch { /* the basket still works until the page closes */ }
  }

  let timer;
  function say(text) {
    $("toast").textContent = text;
    $("toast").classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").classList.remove("on"), 2600);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (e.target.tagName === "DIALOG") return e.target.close(); // a click on the dark area around it
    if (!b) return;
    if (b.dataset.open) { $("pay-note").textContent = ""; $(b.dataset.open).showModal(); }
    if (b.dataset.add) {
      const id = b.dataset.add;
      const full = basket[id] === goods[id].stock;
      if (!full) basket[id] = (basket[id] || 0) + 1;
      draw();
      say(full && goods[id].stock === 1 ? "There is only one, and it is in your basket." : `In your basket: ${goods[id].name}.`);
    }
    if ("close" in b.dataset) b.closest("dialog").close();
    if (b.dataset.step) {
      const { step, for: id } = b.dataset;
      basket[id] = Math.min(goods[id].stock, basket[id] + Number(step));
      if (basket[id] <= 0) delete basket[id];
      draw();
      ($("lines").querySelector(`[data-for="${id}"][data-step="${step}"]`) || $("basket").querySelector(".close")).focus();
    }
    if (b.id === "pay") $("pay-note").textContent = "This is as far as it goes. Quiet Garden is an invented shop, so there is nothing to pay.";
  });

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = $("email").value.trim() && $("email").validity.valid;
    $("email").setAttribute("aria-invalid", String(!ok));
    $("note").textContent = ok
      ? "Thank you, but the shop is invented and so is the letter. Your address was not sent anywhere."
      : "Write your email like this: name@example.com";
    if (ok) $("form").reset(); else $("email").focus();
  });

  draw();
}

if (typeof document !== "undefined") start();
if (typeof module !== "undefined") module.exports = { doorSign, euros, total };
