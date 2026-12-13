// Part 5: entry point and hooks.
import { MODULE_ID } from "./constants.js";
import { registerSheetHooks } from "./sheet.js";
import { queueActor, refreshToken, refreshActor, isResponsible, tokensFor } from "./apply.js";
import { clearCache } from "./resolve.js";

Hooks.once("init", () => {
  registerSheetHooks();
  game.modules.get(MODULE_ID).api = { refreshActor, refreshToken, clearCache };
});

const onItem = item => { if (item.parent instanceof Actor) queueActor(item.parent); };
Hooks.on("createItem", onItem);
Hooks.on("updateItem", onItem);
Hooks.on("deleteItem", onItem);

// New token placed while an override is active.
Hooks.on("createToken", tokenDoc => {
  if (tokenDoc.actor && isResponsible(tokenDoc.actor)) refreshToken(tokenDoc);
});

// Catch up anything that changed while nobody was connected.
Hooks.on("canvasReady", () => {
  const seen = new Set();
  for (const t of canvas.scene?.tokens ?? []) {
    const actor = t.actor;
    if (!actor || seen.has(actor.uuid) || !isResponsible(actor)) continue;
    seen.add(actor.uuid);
    if (actor.isToken) refreshToken(t); else refreshActor(actor);
  }
});
