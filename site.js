/* SETUP: every form on the site sends to this one address.
   Use https://formsubmit.co/ajax/ followed by the code FormSubmit emails you. */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/peterobami@histolyte.com";

// Hidden field that catches automated spam
document.querySelectorAll("form.send").forEach(f => f.insertAdjacentHTML("beforeend", '<input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">'));

// Backup: posts the same details through FormSubmit's own page
function otherWay(f) {
  if (f.querySelector(".alt")) return;
  const a = document.createElement("button");
  a.type = "button"; a.className = "btn line alt"; a.textContent = "Send another way";
  a.addEventListener("click", () => {
    if (!f.reportValidity()) return;
    f.action = FORM_ENDPOINT.replace("/ajax/", "/"); f.method = "POST";
    for (const [n, v] of [["form", f.dataset.kind], ["_subject", `${f.dataset.kind} from peterobami.com`], ["_template", "table"], ["_next", location.origin + "/"]]) {
      const i = f.querySelector(`input[name="${n}"]`) || f.appendChild(Object.assign(document.createElement("input"), {type: "hidden", name: n}));
      i.value = v;
    }
    f.submit();
  });
  f.querySelector(".msg").after(a);
}

document.querySelectorAll("form.send").forEach(f => f.addEventListener("submit", async e => {
  e.preventDefault();
  const m = f.querySelector(".msg"), b = f.querySelector("button:not(.alt)");
  if (!FORM_ENDPOINT) { m.textContent = "This form isn’t connected yet, so nothing was sent. Please use the calendar link to get in touch."; return; }
  const d = new FormData(f); d.append("form", f.dataset.kind);
  d.append("_subject", `${f.dataset.kind} from peterobami.com`); d.append("_template", "table");
  b.disabled = true; m.textContent = "Sending…";
  try {
    const r = await fetch(FORM_ENDPOINT, {method: "POST", body: d, headers: {Accept: "application/json"}});
    const j = await r.json();
    if (!r.ok || String(j.success) === "false") throw new Error(j.message || "");
    f.reset(); f.querySelector(".alt")?.remove(); m.textContent = "Thank you. Your message has been received.";
  } catch (err) {
    console.warn("Form not sent:", err.message);
    m.textContent = /activat/i.test(err.message)
      ? "This form is waiting for its owner to confirm it by email, so your message was not sent."
      : "That didn’t send. Your message is still here. Please use the button below to send it another way.";
    otherWay(f);
  }
  b.disabled = false;
}));
