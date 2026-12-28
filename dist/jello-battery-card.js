/* jello-battery-card v1.8 - animated battery card / card animat pentru baterii (Home Assistant Lovelace) */
const DEF = { language: "auto", name_mode: "scale", model: "classic", layout: "vertical", theme: "auto", columns: 2, idle_threshold: 20, min_soc: 10,
  low: 20, mid: 50, color_low: "#ff4d5e", color_mid: "#ffb020", color_high: "#21d07a", animations: true };

const ENTITY_KEYS = ["soc", "power", "state", "voltage", "current", "temperature", "health", "cycles", "charged", "discharged"];
const STATS = ENTITY_KEYS.slice(3);

const I18N = {
  en: {
    soc: "SOC (%)", power: "Power (W / kW)", state: "State (optional)", voltage: "Voltage", current: "Current",
    temperature: "Temperature", health: "Health (SOH)", cycles: "Cycles", charged: "Charged today", discharged: "Discharged today",
    battery: "Battery", level: "Battery level", unknown: "unknown",
    charging: "Charging", discharging: "Discharging", idle: "Idle", full: "Full", unavailable: "Unavailable", not_charging: "Not charging",
    full_in: "Full in", to_in: (p, t) => `Down to ${p}% in ${t}`,
    title: "Title", language: "Language", model: "Battery model", name_mode: "Long name (single line)", layout: "Layout", theme: "Theme",
    columns: "Columns", height: "Battery height (px, empty = default)", low: "Low level threshold (%)", mid: "Medium level threshold (%)",
    min_soc: "Minimum SOC when discharging (%)", idle_threshold: "Idle below (W)", color_low: "Low level color (#hex)",
    color_mid: "Medium level color (#hex)", color_high: "Good level color (#hex)", animations: "Animations", name: "Name",
    capacity: "Capacity (kWh)", invert_power: "Invert power sign (positive = discharging)",
    classic: "Classic", rect: "Rectangular", phone: "Phone", scale: "Shrink text", scroll: "Scrolling animation", ellipsis: "Cut with …",
    vertical: "Vertical battery", horizontal: "Horizontal battery", auto_theme: "Follow HA theme", neon: "Dark neon", glass: "Gradient",
    auto_lang: "Automatic", same: "Same as card", remove: "Remove battery", add: "+ Add battery" },
  ro: {
    soc: "SOC (%)", power: "Putere (W / kW)", state: "Stare (opțional)", voltage: "Tensiune", current: "Curent",
    temperature: "Temperatură", health: "Sănătate (SOH)", cycles: "Cicluri", charged: "Încărcat azi", discharged: "Descărcat azi",
    battery: "Baterie", level: "Nivel baterie", unknown: "necunoscut",
    charging: "Se încarcă", discharging: "Se descarcă", idle: "În repaus", full: "Plină", unavailable: "Indisponibilă", not_charging: "Nu se încarcă",
    full_in: "Plină în", to_in: (p, t) => `La ${p}% în ${t}`,
    title: "Titlu", language: "Limbă", model: "Model baterie", name_mode: "Nume lung (un singur rând)", layout: "Aspect", theme: "Temă",
    columns: "Coloane", height: "Înălțime baterie (px, gol = implicit)", low: "Prag nivel scăzut (%)", mid: "Prag nivel mediu (%)",
    min_soc: "SOC minim la descărcare (%)", idle_threshold: "Sub câți W e în repaus", color_low: "Culoare nivel scăzut (#hex)",
    color_mid: "Culoare nivel mediu (#hex)", color_high: "Culoare nivel bun (#hex)", animations: "Animații", name: "Nume",
    capacity: "Capacitate (kWh)", invert_power: "Inversează semnul puterii (pozitiv = descărcare)",
    classic: "Clasic", rect: "Dreptunghiular", phone: "Telefon", scale: "Micșorează textul", scroll: "Derulare animată", ellipsis: "Taie cu …",
    vertical: "Baterie verticală", horizontal: "Baterie orizontală", auto_theme: "După tema HA", neon: "Neon întunecat", glass: "Gradient",
    auto_lang: "Automat", same: "Ca restul cardului", remove: "Șterge bateria", add: "+ Adaugă baterie" } };

// limba aleasa in card, altfel limba din Home Assistant
const langOf = (config, hass) => {
  const l = config?.language && config.language !== "auto" ? config.language
    : hass?.locale?.language || hass?.language || navigator.language || "en";
  return l.toLowerCase().startsWith("ro") ? "ro" : "en";
};

const hex2rgb = c => Array.isArray(c) ? `rgb(${c.join(",")})` : c;

const modeFromState = v => {
  const t = String(v ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  if (["charging", "on", "incarcare", "se_încarcă"].includes(t)) return "charging";
  if (["discharging", "descarcare", "se_descarcă"].includes(t)) return "discharging";
  return "idle";
};

class JelloBatteryCard extends HTMLElement {
  static getConfigElement() { return document.createElement("jello-battery-card-editor"); }
  static getStubConfig(hass) {
    const soc = Object.keys(hass?.states || {}).find(id =>
      id.startsWith("sensor.") && hass.states[id].attributes.device_class === "battery");
    return { type: "custom:jello-battery-card", batteries: [{ name: I18N[langOf(null, hass)].battery, soc: soc || "" }] };
  }

  setConfig(config) {
    if (!config) throw new Error("Missing configuration");
    this._config = { ...DEF, ...config, batteries: config.batteries?.length ? config.batteries : [{}] };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._build();
    if (this._hass) this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._config && langOf(this._config, hass) !== this._lang) this._build();
    this._update();
  }
  getCardSize() {
    const c = this._config;
    return Math.ceil(c.batteries.length / c.columns) * Math.ceil(((c.height || (c.layout === "vertical" ? 200 : 96)) + 150) / 50);
  }

  _build() {
    const c = this._config;
    this._lang = langOf(c, this._hass);
    const t = I18N[this._lang];
    const wave = `<svg class="wave" viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M0 6 Q25 0 50 6 T100 6 T150 6 T200 6 V12 H0Z"/></svg>`;
    this.shadowRoot.innerHTML = `
<style>
  ha-card{padding:16px;container-type:inline-size;overflow:hidden}
  ha-card.neon{background:#0d1324;color:#eaf2ff;--primary-text-color:#eaf2ff;--secondary-text-color:#8fa3c7}
  ha-card.glass{background:linear-gradient(145deg,rgba(90,130,255,.18),rgba(33,208,122,.10)),var(--card-background-color)}
  h2{margin:0 0 12px;font-size:18px;font-weight:600}
  .grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:20px min(20px,2cqw)}
  .bat{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;text-align:center;container-type:inline-size;color:var(--primary-text-color);--col:#21d07a}
  .name{width:100%;font-weight:600;font-size:15px;line-height:20px;height:20px;white-space:nowrap;overflow:hidden}
  .name span{display:block;overflow:hidden;text-overflow:ellipsis}
  .name.scroll span{display:inline-block;overflow:visible;animation:scroll var(--dur) ease-in-out infinite alternate}
  @keyframes scroll{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--shift))}}
  .shell{position:relative;width:120px;height:200px;flex:none;zoom:var(--z,1);border:4px solid color-mix(in srgb,var(--col) 55%,var(--secondary-text-color));
    border-radius:22px;padding:5px;box-sizing:border-box;cursor:pointer;margin-top:10px;transition:border-color .6s}
  .shell:focus-visible{outline:3px solid var(--primary-color)}
  .shell::before{content:"";position:absolute;left:50%;top:-13px;width:42px;height:9px;transform:translateX(-50%);
    border-radius:6px 6px 0 0;background:color-mix(in srgb,var(--col) 55%,var(--secondary-text-color))}
  .inner{position:relative;height:100%;border-radius:14px;overflow:hidden;background:rgba(127,127,127,.14)}
  .fill{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(90deg,var(--col),color-mix(in srgb,var(--col) 65%,#fff),var(--col));
    transition:height 1.2s ease,width 1.2s ease}
  .wave{position:absolute;left:0;bottom:calc(100% - 1px);width:200%;height:10px;fill:var(--col);animation:wave 3s linear infinite}
  .bubbles{position:absolute;inset:0;overflow:hidden}
  .bubbles i{position:absolute;bottom:-10px;width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.65);opacity:0}
  .charging .bubbles i{animation:rise 2.4s ease-in infinite}
  .discharging .bubbles i{animation:fall 2.8s ease-in infinite}
  .bubbles i:nth-child(1){left:14%}.bubbles i:nth-child(2){left:34%;animation-delay:.9s!important}
  .bubbles i:nth-child(3){left:55%;animation-delay:.3s!important}.bubbles i:nth-child(4){left:72%;animation-delay:1.5s!important}
  .bubbles i:nth-child(5){left:86%;animation-delay:2s!important}
  .cells{position:absolute;inset:0;background:repeating-linear-gradient(to top,transparent 0 calc(20% - 3px),var(--card-background-color,#fff) calc(20% - 3px) 20%);opacity:.35}
  .pct{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
    font-size:32px;font-weight:700;text-shadow:0 0 6px var(--card-background-color,#fff),0 0 3px var(--card-background-color,#fff)}
  .neon .cells{background-image:repeating-linear-gradient(to top,transparent 0 calc(20% - 3px),#0d1324 calc(20% - 3px) 20%)}
  .neon .pct{text-shadow:0 0 8px #000,0 0 3px #000}
  .neon .shell{box-shadow:0 0 18px color-mix(in srgb,var(--col) 60%,transparent)}
  .drops{position:absolute;left:0;right:0;top:0;bottom:0;display:none;pointer-events:none;transition:bottom 1.2s ease}
  .charging .drops{display:block}
  .drops i{position:absolute;top:-16px;width:10px;height:10px;margin-top:0;border-radius:0 50% 50% 50%;background:var(--col);
    rotate:45deg;opacity:0;animation:drop 1.5s cubic-bezier(.5,0,1,.6) infinite}
  .drops i:nth-child(1){left:22%}.drops i:nth-child(2){left:48%;animation-delay:.5s}.drops i:nth-child(3){left:73%;animation-delay:1s}
  @keyframes drop{0%{top:-16px;opacity:0;scale:.6}15%{opacity:1;scale:1}90%{opacity:1}100%{top:calc(100% - 8px);opacity:0;scale:1.3}}
  .horizontal .drops{left:0;bottom:0!important;transition:left 1.2s ease}
  .horizontal .drops i{rotate:135deg;animation-name:drop-h}
  .horizontal .drops i:nth-child(1){left:auto;top:18%}.horizontal .drops i:nth-child(2){left:auto;top:45%}.horizontal .drops i:nth-child(3){left:auto;top:72%}
  @keyframes drop-h{0%{left:100%;opacity:0;scale:.6}15%{opacity:1;scale:1}90%{opacity:1}100%{left:-4px;opacity:0;scale:1.3}}
  .bolt{font-size:20px;line-height:1;min-height:20px}
  .charging .bolt{animation:pulse 1.2s ease-in-out infinite}
  .low .shell{animation:alarm 1.4s ease-in-out infinite}
  .status{padding:4px min(12px,5cqw);border-radius:20px;font-size:clamp(9px,13cqw,13px);font-weight:600;background:color-mix(in srgb,var(--col) 22%,transparent)}
  .power{font-size:22px;font-weight:700}
  .eta{font-size:12px;color:var(--secondary-text-color);min-height:15px;text-align:center}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,70px),1fr));gap:6px;width:100%}
  .stat{background:rgba(127,127,127,.12);border-radius:10px;padding:6px 8px;cursor:pointer}
  .stat small{display:block;font-size:11px;color:var(--secondary-text-color)}
  .stat b{font-size:13px}
  .horizontal .shell{width:260px;height:96px;margin:0 10px 0 0}
  .horizontal .shell::before{left:auto;right:-13px;top:50%;width:9px;height:36px;transform:translateY(-50%);border-radius:0 6px 6px 0}
  .horizontal .fill{top:0;right:auto;width:0;height:auto!important;background:linear-gradient(180deg,var(--col),color-mix(in srgb,var(--col) 65%,#fff),var(--col))}
  .horizontal .wave{display:none}
  .horizontal .cells{background-image:repeating-linear-gradient(to right,transparent 0 calc(20% - 3px),var(--card-background-color,#fff) calc(20% - 3px) 20%)}
  .horizontal.neon .cells{background-image:repeating-linear-gradient(to right,transparent 0 calc(20% - 3px),#0d1324 calc(20% - 3px) 20%)}
  /* model dreptunghiular: doua borne */
  .m-rect .shell{border-radius:10px}
  .m-rect .inner{border-radius:4px}
  .m-rect .shell::before,.m-rect .shell::after{content:"";position:absolute;top:-13px;width:26px;height:9px;transform:none;border-radius:3px 3px 0 0;
    background:color-mix(in srgb,var(--col) 55%,var(--secondary-text-color))}
  .m-rect .shell::before{left:14px}.m-rect .shell::after{right:14px}
  .horizontal .m-rect .shell::before,.horizontal .m-rect .shell::after{left:auto;right:-13px;width:9px;height:20px;border-radius:0 3px 3px 0}
  .horizontal .m-rect .shell::before{top:14px}.horizontal .m-rect .shell::after{top:auto;bottom:14px}
  /* model telefon: rama, decupaj si buton lateral */
  .m-phone .shell{width:108px;border-radius:26px;padding:3px}
  .m-phone .inner{border-radius:19px}
  .m-phone .shell::before{left:auto;right:-8px;top:48px;width:4px;height:36px;transform:none;border-radius:0 3px 3px 0}
  .m-phone .shell::after{content:"";position:absolute;top:10px;left:50%;width:36px;height:10px;transform:translateX(-50%);border-radius:8px;background:#000}
  .horizontal .m-phone .shell{width:224px;height:108px}
  .horizontal .m-phone .shell::before{right:auto;left:48px;top:-8px;width:36px;height:4px;border-radius:3px 3px 0 0}
  .horizontal .m-phone .shell::after{left:10px;top:50%;width:10px;height:36px;transform:translateY(-50%)}
  .still *{animation:none!important;transition:none!important}
  @keyframes wave{to{transform:translateX(-50%)}}
  @keyframes rise{0%{bottom:-10px;opacity:0}15%{opacity:1}100%{bottom:100%;opacity:0}}
  @keyframes fall{0%{bottom:100%;opacity:0}15%{opacity:.7}100%{bottom:-10px;opacity:0}}
  @keyframes pulse{50%{opacity:.35;transform:scale(1.25)}}
  @keyframes alarm{50%{box-shadow:0 0 22px var(--col)}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
<ha-card><h2></h2><div class="grid"></div></ha-card>`;
    const card = this.shadowRoot.querySelector("ha-card");
    card.className = `${c.theme} ${c.layout} ${c.animations ? "" : "still"}`;
    const h = card.querySelector("h2");
    h.textContent = c.title || "";
    h.hidden = !c.title;
    const grid = card.querySelector(".grid");
    grid.style.setProperty("--cols", Math.min(c.columns, c.batteries.length));
    // toata bateria (procent, simboluri, picaturi, borne) se scaleaza cu inaltimea, limitata de latimea coloanei
    const horiz = c.layout === "horizontal";
    const base = horiz ? 96 : 200;
    this._resize?.disconnect();
    this._resize = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries)
        {
        if (!contentRect.width) continue;
        this._fitName(target);
        const h = horiz && target.classList.contains("m-phone") ? 108 : base;
        target.style.setProperty("--z", Math.min(c.height > 0 ? c.height / h : 1, contentRect.width / (horiz ? 280 : 128)));
      }
    });

    this._items = c.batteries.map(b => {
      const el = document.createElement("div");
      el.className = `bat m-${b.model || c.model}`;
      el.innerHTML = `<div class="name"><span></span></div>
        <div class="shell" tabindex="0" role="button"><div class="inner">
          <div class="fill">${wave}<div class="bubbles"><i></i><i></i><i></i><i></i><i></i></div></div>
          <div class="drops"><i></i><i></i><i></i></div><div class="cells"></div><div class="pct"><span class="val"></span><span class="bolt"></span></div>
        </div></div>
        <div class="status"></div><div class="power"></div><div class="eta"></div><div class="stats"></div>`;
      const shell = el.querySelector(".shell");
      shell.onclick = () => this._more(b.soc);
      shell.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._more(b.soc); } };
      const stats = STATS.filter(k => b[k]).map(k => {
        const s = document.createElement("div");
        s.className = "stat";
        s.innerHTML = "<small></small><b></b>";
        s.firstChild.textContent = t[k];
        s.onclick = () => this._more(b[k]);
        el.querySelector(".stats").appendChild(s);
        return [k, s.lastChild];
      });
      grid.appendChild(el);
      this._resize.observe(el);
      return { b, el, stats };
    });
  }

  // numele ramane pe un rand: micsorat, derulat sau taiat cu "..."
  _fitName(el) {
    const box = el.querySelector(".name"), span = box.firstElementChild, c = this._config;
    const key = `${span.textContent}|${box.clientWidth}`;
    if (!box.clientWidth || box.dataset.key === key) return;
    box.dataset.key = key;
    box.classList.remove("scroll");
    box.style.fontSize = "";
    box.title = span.textContent;
    const over = span.scrollWidth - box.clientWidth;
    if (over <= 0) return;
    if (c.name_mode === "scale") {
      box.style.fontSize = Math.max(8, Math.floor(150 * box.clientWidth / span.scrollWidth) / 10) + "px";
    } else if (c.name_mode === "scroll" && c.animations) {
      box.style.setProperty("--shift", -over + "px");
      box.style.setProperty("--dur", Math.max(3, over / 20) + "s");
      box.classList.add("scroll");
    }
  }

  _more(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  _num(id) {
    const v = parseFloat(this._hass.states[id]?.state);
    return Number.isFinite(v) ? v : null;
  }

  _text(id) {
    const s = this._hass.states[id];
    if (!s) return "—";
    if (this._hass.formatEntityState) return this._hass.formatEntityState(s);
    return `${s.state} ${s.attributes.unit_of_measurement || ""}`.trim();
  }

  _update() {
    if (!this._items) return;
    const c = this._config, t = I18N[this._lang];
    for (const { b, el, stats } of this._items) {
      const soc = this._num(b.soc);
      let w = this._num(b.power);
      if (w !== null) {
        if (this._hass.states[b.power].attributes.unit_of_measurement === "kW") w *= 1000;
        if (b.invert_power) w = -w;
      }
      // fara senzor de putere, directia se ia din entitatea de stare
      const mode = w === null ? modeFromState(this._hass.states[b.state]?.state)
        : Math.abs(w) < c.idle_threshold ? "idle" : w > 0 ? "charging" : "discharging";
      const pct = soc === null ? 0 : Math.max(0, Math.min(100, soc));
      const low = soc !== null && soc <= c.low;
      el.className = `bat m-${b.model || c.model} ${mode}${low && mode !== "charging" ? " low" : ""}`;
      el.style.setProperty("--col", soc === null ? "#8a94a6" :
        hex2rgb(low ? c.color_low : soc <= c.mid ? c.color_mid : c.color_high));
      const name = el.querySelector(".name span");
      const label = b.name || this._hass.states[b.soc]?.attributes.friendly_name || t.battery;
      if (name.textContent !== label) { name.textContent = label; this._fitName(el); }
      el.querySelector(".fill").style[c.layout === "horizontal" ? "width" : "height"] = pct + "%";
      const drops = el.querySelector(".drops").style;
      if (c.layout === "horizontal") drops.left = Math.min(pct, 75) + "%";
      else drops.bottom = Math.min(pct, 85) + "%";
      el.querySelector(".val").textContent = soc === null ? "—" : Math.round(soc) + "%";
      el.querySelector(".bolt").textContent = mode === "charging" ? "⚡" : mode === "discharging" ? "▼" : "";
      el.querySelector(".shell").setAttribute("aria-label", `${t.level} ${soc === null ? t.unknown : Math.round(soc) + "%"}`);

      let status = t[mode];
      if (mode === "idle" && soc !== null && soc >= 99) status = t.full;
      if (soc === null) status = t.unavailable;
      if (b.state) status = this._text(b.state);
      if (b.state?.startsWith("binary_sensor."))
        status = mode === "charging" ? t.charging : t.not_charging;
      el.querySelector(".status").textContent = status;

      el.querySelector(".power").textContent = w === null ? "" :
        Math.abs(w) >= 1000 ? (Math.abs(w) / 1000).toFixed(2) + " kW" : Math.round(Math.abs(w)) + " W";

      let eta = "";
      const cap = parseFloat(b.capacity);
      if (cap > 0 && soc !== null && w !== null && mode !== "idle") {
        const target = mode === "charging" ? 100 : c.min_soc;
        const kwh = Math.max(0, mode === "charging" ? target - soc : soc - target) / 100 * cap;
        const min = Math.round(kwh / (Math.abs(w) / 1000) * 60);
        const time = `${Math.floor(min / 60)}h ${min % 60}min`;
        if (min > 0) eta = mode === "charging" ? `${t.full_in} ${time}` : t.to_in(target, time);
      }
      if (cap > 0 && soc !== null) eta = [`${(pct / 100 * cap).toFixed(1)} / ${cap} kWh`, eta].filter(Boolean).join(", ");
      el.querySelector(".eta").textContent = eta;

      for (const [k, node] of stats) node.textContent = this._text(b[k]);
    }
  }
}

/* ---------- Editor vizual ---------- */
const sel = (name, selector) => ({ name, selector });
const num = (name, min, max, step = 1) => sel(name, { number: { min, max, step, mode: "box" } });
const list = (name, options) => sel(name, { select: { mode: "dropdown",
  options: options.map(([value, label]) => ({ value, label })) } });

const opts = (t, values, keys = values) => values.map((v, i) => [v, t[keys[i]]]);
const MODELS = ["classic", "rect", "phone"];
const generalSchema = t => [
  sel("title", { text: {} }),
  list("language", [["auto", t.auto_lang], ["en", "English"], ["ro", "Română"]]),
  list("model", opts(t, MODELS)),
  list("name_mode", opts(t, ["scale", "scroll", "ellipsis"])),
  list("layout", opts(t, ["vertical", "horizontal"])),
  list("theme", opts(t, ["auto", "neon", "glass"], ["auto_theme", "neon", "glass"])),
  sel("columns", { number: { min: 1, step: 1, mode: "box" } }), num("height", 60, 500, 10), num("low", 0, 100), num("mid", 0, 100), num("min_soc", 0, 100),
  num("idle_threshold", 0, 1000),
  sel("color_low", { text: {} }), sel("color_mid", { text: {} }), sel("color_high", { text: {} }),
  sel("animations", { boolean: {} })];

const batterySchema = t => [
  sel("name", { text: {} }),
  list("model", [["", t.same], ...opts(t, MODELS)]),
  ...ENTITY_KEYS.map(k => sel(k, { entity: {} })),
  num("capacity", 0, 10000, 0.1),
  sel("invert_power", { boolean: {} })];

class JelloBatteryCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config, batteries: config.batteries?.length ? config.batteries : [{}] };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    if (this._config && langOf(this._config, hass) !== this._lang) this._render();
    this.querySelectorAll("ha-form").forEach(f => f.hass = hass);
  }

  _emit(config) {
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    this._render();
  }

  _form(schema, data, onChange) {
    const f = document.createElement("ha-form");
    f.schema = schema;
    f.computeLabel = s => I18N[this._lang][s.name] || s.name;
    f.addEventListener("value-changed", e => { e.stopPropagation(); onChange(e.detail.value); });
    f.data = data;
    f.hass = this._hass;
    return f;
  }

  _button(text, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.style.cssText = "margin:8px 0;padding:8px 14px;border-radius:8px;border:1px solid var(--divider-color);background:none;color:var(--primary-color);cursor:pointer";
    b.onclick = onClick;
    return b;
  }

  _render() {
    const c = this._config;
    // reconstruim doar cand se schimba numarul de baterii, ca sa nu se piarda focusul
    const lang = langOf(c, this._hass), t = I18N[lang];
    if (this._count !== c.batteries.length || this._lang !== lang) {
      this._lang = lang;
      this._count = c.batteries.length;
      this.innerHTML = "";
      this._general = this._form(generalSchema(t), {}, v => this._emit({ ...this._config, ...v }));
      this.appendChild(this._general);
      this._forms = c.batteries.map((_, i) => {
        const box = document.createElement("details");
        box.open = i === c.batteries.length - 1;
        box.style.cssText = "margin-top:12px;border:1px solid var(--divider-color);border-radius:10px;padding:10px";
        const title = document.createElement("summary");
        title.textContent = `${t.battery} ${i + 1}`;
        title.style.cssText = "cursor:pointer;font-weight:600;margin-bottom:8px";
        const form = this._form(batterySchema(t), {}, v => {
          const batteries = [...this._config.batteries];
          batteries[i] = v;
          this._emit({ ...this._config, batteries });
        });
        box.append(title, form);
        if (c.batteries.length > 1) box.appendChild(this._button(t.remove, () =>
          this._emit({ ...this._config, batteries: this._config.batteries.filter((_, j) => j !== i) })));
        this.appendChild(box);
        return form;
      });
      this.appendChild(this._button(t.add, () =>
        this._emit({ ...this._config, batteries: [...this._config.batteries, {}] })));
    }
    this._general.data = { ...DEF, ...c };
    this._forms.forEach((f, i) => f.data = c.batteries[i]);
  }
}

customElements.define("jello-battery-card", JelloBatteryCard);
customElements.define("jello-battery-card-editor", JelloBatteryCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: "jello-battery-card", name: "Jello Battery Card",
  description: "Animated battery card", preview: true });
