// Part 3: adds the "Token Override" section to the Advanced tab of buff, feature and item sheets.
import { MODULE_ID, SUPPORTED_TYPES, getConfig, has3DCanvas, FilePickerClass } from "./constants.js";

const P = `flags.${MODULE_ID}.config`;

export function registerSheetHooks() {
  // PF1 v11 (Foundry v12/v13) item sheets are Application V1 sheets: "renderItemSheet".
  Hooks.on("renderItemSheet", onRender);
  // PF1 v12 (Foundry v14) item sheets are ItemSheetV2 sheets: "renderItemSheetV2".
  Hooks.on("renderItemSheetV2", onRender);
}

/** PF1 v12 sheets keep submitOnChange under options.form; PF1 v11 sheets keep it on options. */
function submitsOnChange(app) {
  return !!(app.options?.form?.submitOnChange ?? app.options?.submitOnChange);
}

async function onRender(app, html) {
  const item = app.document ?? app.item ?? app.object;
  if (!item || !SUPPORTED_TYPES.includes(item.type)) return;
  const root = html instanceof HTMLElement ? html : html[0];
  const tab = root.querySelector('.tab[data-tab="advanced"]');
  if (!tab || tab.querySelector(".pf1to-section")) return;

  const cfg = getConfig(item);
  const content = await renderTpl(`modules/${MODULE_ID}/templates/advanced-section.hbs`, {
    P, cfg, editable: app.isEditable, show3d: has3DCanvas()
  });
  tab.insertAdjacentHTML("beforeend", content);
  const section = tab.querySelector(".pf1to-section");

  // File picker buttons (injected after the sheet bound its own listeners, so bind here).
  section.querySelectorAll("button.pf1to-browse").forEach(btn => {
    btn.addEventListener("click", ev => {
      ev.preventDefault();
      const input = section.querySelector(`input[name="${btn.dataset.target}"]`);
      new (FilePickerClass())({
        type: btn.dataset.type,
        current: input.value,
        callback: path => {
          input.value = path;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }).render(true);
    });
  });

  // PF1 sheets are form applications: named inputs save on change.
  // Fallback for sheets that don't: save the field ourselves.
  section.querySelectorAll("input").forEach(input => {
    input.addEventListener("change", async ev => {
      if (submitsOnChange(app)) return;
      ev.stopPropagation();
      const value = input.type === "checkbox" ? input.checked : input.type === "number" ? Number(input.value) : input.value;
      await item.update({ [input.name]: value });
    });
  });
}

function renderTpl(path, data) {
  const fn = foundry.applications?.handlebars?.renderTemplate ?? globalThis.renderTemplate;
  return fn(path, data);
}
