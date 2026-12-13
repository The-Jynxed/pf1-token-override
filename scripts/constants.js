// Part 2: shared constants and helpers.
export const MODULE_ID = "pf1-token-override";

// 3D Canvas (module id "levels-3d-preview") keeps a token's model path in this token flag.
// VERIFY against the installed 3D Canvas version if models don't swap.
export const CANVAS3D_ID = "levels-3d-preview";
export const CANVAS3D_MODEL_KEY = "model3d";

// Item types that get the section. "Items" = physical items in PF1.
export const SUPPORTED_TYPES = ["buff", "feat", "equipment", "weapon", "consumable", "loot", "container", "implant"];

export const DEFAULTS = { enabled: false, img: "", randomImg: false, priority: 0, modelEnabled: false, model: "" };

export function getConfig(item) {
  return foundry.utils.mergeObject(DEFAULTS, item.getFlag(MODULE_ID, "config") ?? {}, { inplace: false });
}

export function has3DCanvas() {
  return !!game.modules.get(CANVAS3D_ID)?.active;
}

/** True when the item's changes would apply: buff active, feature enabled, item equipped. */
export function itemIsActive(item) {
  // PF1 defines isActive on its item classes (buff: active, feat: not disabled, physical: equipped).
  if (typeof item.isActive === "boolean") return item.isActive;
  const s = item.system ?? {};
  if (item.type === "buff") return !!s.active;
  if (item.type === "feat") return !s.disabled;
  if ("equipped" in s) return !!s.equipped;
  return false;
}

export function FilePickerClass() {
  return foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
}
