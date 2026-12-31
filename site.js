/* SETUP: every form on the site sends to this one address.
   Use https://formsubmit.co/ajax/ followed by the code FormSubmit emails you. */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/peterobami@histolyte.com";

// Hidden field that catches automated spam
document.querySelectorAll("form.send").forEach(f => f.insertAdjacentHTML("beforeend", '<input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">'));

document.querySelectorAll("form.send").forEach(f => f.addEventListener("submit", async e => {
  e.preventDefault();
  const m = f.querySelector(".msg"), b = f.querySelector("button");
  if (!FORM_ENDPOINT) { m.textContent = "This form isn’t connected yet, so nothing was sent. Please use the calendar link to get in touch."; return; }
  const d = new FormData(f); d.append("form", f.dataset.kind);
  d.append("_subject", `${f.dataset.kind} from peterobami.com`); d.append("_template", "table");
  b.disabled = true; m.textContent = "Sending…";
  try {
    const r = await fetch(FORM_ENDPOINT, {method: "POST", body: d, headers: {Accept: "application/json"}});
    const j = await r.json();
    if (!r.ok || String(j.success) === "false") throw 0;
    f.reset(); m.textContent = "Thank you. Your message has been received.";
  } catch { m.textContent = "That didn’t send. Please try again, or use the calendar link."; }
  b.disabled = false;
}));
