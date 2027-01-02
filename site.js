/* SETUP: paste the Web3Forms access key between the quotes. It is safe for this key to be public. */
const ACCESS_KEY = "f9198af8-49fb-4a39-a04b-76987fa71ea1";
const EMAIL = "info@peterobami.com";

// Hidden field that catches automated spam
document.querySelectorAll("form.send").forEach(f => f.insertAdjacentHTML("beforeend", '<input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">'));

// Backup: opens the visitor's own email app with their message filled in
function byEmail(f, d) {
  f.querySelector(".alt")?.remove();
  const body = Object.entries(d).map(([k, v]) => `${k.replaceAll("_", " ")}: ${v}`).join("\n");
  const a = document.createElement("a");
  a.className = "btn line alt"; a.textContent = "Send it by email";
  a.href = `mailto:${EMAIL}?subject=${encodeURIComponent(f.dataset.kind + " from peterobami.com")}&body=${encodeURIComponent(body)}`;
  f.querySelector(".msg").after(a);
}

document.querySelectorAll("form.send").forEach(f => f.addEventListener("submit", async e => {
  e.preventDefault();
  const m = f.querySelector(".msg"), b = f.querySelector("button");
  const d = Object.fromEntries([...new FormData(f)].filter(([, v]) => v !== ""));
  if (d._honey) return;
  b.disabled = true; m.textContent = "Sending…";
  try {
    if (!ACCESS_KEY) throw new Error("no access key set");
    const r = await fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: {"Content-Type": "application/json", Accept: "application/json"},
      body: JSON.stringify({access_key: ACCESS_KEY, subject: `${f.dataset.kind} from peterobami.com`, from_name: "peterobami.com", ...d})
    });
    const j = await r.json();
    if (!r.ok || !j.success) throw new Error(j.message);
    f.reset(); f.querySelector(".alt")?.remove(); m.textContent = "Thank you. Your message has been received.";
  } catch (err) {
    console.warn("Form not sent:", err.message);
    m.textContent = `The form couldn’t send this. Use the button below, or email ${EMAIL}. Your message is still here.`;
    byEmail(f, d);
  }
  b.disabled = false;
}));

// Close the phone menu after choosing a link
document.querySelector("header details")?.addEventListener("click", e => { if (e.target.closest("a")) e.currentTarget.open = false; });

// Newsletter form from Sender. Loads when the visitor gets near it; the site's own form appears if it cannot load.
const nl = document.querySelector(".sender-form-field");
if (nl) {
  const backup = () => { if (!nl.childElementCount) { nl.remove(); document.getElementById("nlb").hidden = false; } };
  const load = () => {
    window.Sender = "sender";
    window.sender = window.sender || function () { (window.sender.q = window.sender.q || []).push(arguments); };
    window.sender.l = 1 * new Date();
    window.sender.on = function (event, callback) { const s = window.sender; s.listeners = s.listeners || {}; (s.listeners[event] = s.listeners[event] || []).push(callback); };
    const s = document.createElement("script");
    s.async = true; s.src = "https://cdn.sender.net/accounts_resources/universal.js"; s.onerror = backup;
    document.head.append(s);
    window.sender("d98ee45fb82841");
    setTimeout(backup, 10000);
  };
  const near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { near.disconnect(); load(); } }, {rootMargin: "900px"});
  near.observe(nl);
}

// Movement: the journey line draws as you scroll and the statement fills in. Skipped if the visitor has turned animations off.
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  document.querySelectorAll(".say p").forEach(p => {
    const t = p.textContent; p.textContent = "";
    t.split(" ").forEach((w, i) => { if (i) p.append(" "); const s = document.createElement("span"); s.textContent = w; p.append(s); });
  });
  const lines = [...document.querySelectorAll(".jy ol")], says = [...document.querySelectorAll(".say p")], root = document.documentElement;
  let busy = false;
  const draw = () => {
    busy = false;
    const end = innerHeight + scrollY >= root.scrollHeight - 4;
    for (const o of lines) {
      const r = o.getBoundingClientRect(), y = end ? r.height : Math.max(0, Math.min(r.height, innerHeight * .72 - r.top));
      o.style.setProperty("--d", y / r.height);
      for (const li of o.children) li.classList.toggle("on", li.offsetTop <= y);
    }
    for (const p of says) {
      const r = p.getBoundingClientRect(), k = end ? 1 : (innerHeight * .88 - r.top) / (innerHeight * .42), n = p.children.length;
      [...p.children].forEach((s, i) => s.classList.toggle("on", k >= (i + 1) / n));
    }
  };
  const ask = () => { if (!busy) { busy = true; requestAnimationFrame(draw); } };
  root.classList.add("mo"); draw();
  addEventListener("scroll", ask, {passive: true}); addEventListener("resize", ask);
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in2"); seen.unobserve(e.target); } }), {threshold: .4});
  document.querySelectorAll(".pg article").forEach(a => seen.observe(a));
}

// Visitor counts: Cloudflare Web Analytics, on the live site only. The privacy page has a button to opt out.
const counted = () => { try { return localStorage.getItem("no-count") !== "1"; } catch { return true; } };
if (/(^|\.)peterobami\.com$/.test(location.hostname) && counted()) {
  const s = document.createElement("script");
  s.type = "module"; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", '{"token": "7d91050cd6d64da9ab4936bfe1126b62"}');
  document.body.append(s);
}
const nc = document.getElementById("nocount");
if (nc) {
  const show = () => {
    nc.textContent = counted() ? "Don’t count my visits" : "Count my visits again";
    document.getElementById("nocount-msg").textContent = counted() ? "" : "Your visits on this browser are not counted.";
  };
  nc.hidden = false; show();
  nc.addEventListener("click", () => {
    try { counted() ? localStorage.setItem("no-count", "1") : localStorage.removeItem("no-count"); show(); }
    catch { document.getElementById("nocount-msg").textContent = "Your browser would not save this choice."; }
  });
}
