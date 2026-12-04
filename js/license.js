/* Лицензийн түлхүүр шалгах (ECDSA P-256 гарын үсэг).
 * Програмд зөвхөн нийтийн түлхүүр байна; шинэ түлхүүрийг зөвхөн эзэмшигчийн
 * нууц түлхүүр бүхий тусдаа генератор үүсгэнэ. */
const License = (() => {
  const PUBLIC_KEY = {"kty":"EC","crv":"P-256","x":"_eYvluLuvO4A5uWChaMRjRescUsX5Gmtfp8x6CKS5QU","y":"Lp_POJ0cAz8ILs669548M_Rq7z5H6H0Whf6q8DMnA5U"};
  const PREFIX = "BUTEEL-";
  const b64uToBytes = s => {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return Uint8Array.from(atob(s), c => c.charCodeAt(0));
  };
  const today = () => new Date().toISOString().slice(0, 10);

  async function verify(key) {
    try {
      key = String(key || "").trim().replace(/\s+/g, "");
      if (!key.startsWith(PREFIX)) return null;
      const [p, s] = key.slice(PREFIX.length).split(".");
      if (!p || !s) return null;
      const pk = await crypto.subtle.importKey("jwk", PUBLIC_KEY, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pk, b64uToBytes(s), new TextEncoder().encode(p));
      if (!ok) return null;
      const info = JSON.parse(new TextDecoder().decode(b64uToBytes(p)));
      return { name: info.n || "", until: info.e || "", issued: info.i || "", key };
    } catch { return null; }
  }
  const expired = lic => !!(lic.until && lic.until < today());

  function overlay(msg) {
    return new Promise(resolve => {
      const el = document.createElement("div");
      el.id = "licOverlay";
      el.innerHTML = `<div class="lic-box">
        <div class="lic-art" aria-hidden="true">🔑</div>
        <h2>Лицензийн түлхүүр оруулна уу</h2>
        <p class="muted">Програмыг ашиглахын тулд эзэмшигчээс авсан лицензийн түлхүүрээ доор хуулж тавина уу.</p>
        <textarea id="licInput" rows="4" placeholder="BUTEEL-..."></textarea>
        <p id="licMsg" class="lic-msg">${msg || ""}</p>
        <button class="btn primary" id="licOk">Идэвхжүүлэх</button>
      </div>`;
      document.body.appendChild(el);
      const input = el.querySelector("#licInput");
      input.focus();
      el.querySelector("#licOk").addEventListener("click", async () => {
        const lic = await verify(input.value);
        const m = el.querySelector("#licMsg");
        if (!lic) { m.textContent = "Түлхүүр буруу байна. Бүтнээр нь, зай алдалгүй хуулсан эсэхээ шалгана уу."; return; }
        if (expired(lic)) { m.textContent = `Энэ түлхүүрийн хугацаа ${lic.until}-нд дууссан байна.`; return; }
        await DB.setKV("license", lic.key);
        el.remove();
        resolve(lic);
      });
    });
  }

  /* Хүчинтэй лиценз байхгүй бол түлхүүр асууж, хүчинтэй болтол хүлээнэ */
  async function ensure() {
    const saved = await DB.getKV("license");
    const lic = saved && await verify(saved);
    if (lic && !expired(lic)) return lic;
    return overlay(lic ? `Лицензийн хугацаа ${lic.until}-нд дууссан байна. Шинэ түлхүүр оруулна уу.` : "");
  }

  async function change() {
    return overlay("Шинэ лицензийн түлхүүрээ оруулна уу.");
  }

  return { verify, ensure, change, expired };
})();
