// Part 4b: applies / restores the override on the actor's tokens.
import { MODULE_ID, CANVAS3D_ID, CANVAS3D_MODEL_KEY, has3DCanvas } from "./constants.js";
import { findWinner, pickPath } from "./resolve.js";

/** Only one client writes: the active GM, or with no GM online, the first active owner. */
export function isResponsible(actor) {
  const gm = game.users.activeGM;
  if (gm) return gm.isSelf;
  const owner = game.users.filter(u => u.active && actor.testUserPermission(u, "OWNER")).sort((a, b) => a.id.localeCompare(b.id))[0];
  return owner?.isSelf ?? false;
}

/** Token documents this actor's items should affect, on every scene. */
export function tokensFor(actor) {
  if (actor.isToken) return actor.token ? [actor.token] : [];
  const out = [];
  for (const scene of game.scenes) {
    for (const t of scene.tokens) if (t.actorLink && t.actorId === actor.id) out.push(t);
  }
  return out;
}

const pending = new Map();
/** Debounced so a burst of item updates causes one token update. */
export function queueActor(actor) {
  if (!actor || !isResponsible(actor)) return;
  const id = actor.uuid;
  clearTimeout(pending.get(id));
  pending.set(id, setTimeout(() => { pending.delete(id); refreshActor(actor); }, 100));
}

export async function refreshActor(actor) {
  for (const tokenDoc of tokensFor(actor)) await refreshToken(tokenDoc, actor);
}

export async function refreshToken(tokenDoc, actor = tokenDoc.actor) {
  if (!actor) return;
  const update = {};
  const state = foundry.utils.deepClone(tokenDoc.getFlag(MODULE_ID, "state") ?? {});

  await field(update, state, tokenDoc, "img", findWinner(actor, "img"), () => tokenDoc.texture.src, v => { update["texture.src"] = v; });

  if (has3DCanvas()) {
    await field(update, state, tokenDoc, "model", findWinner(actor, "model"),
      () => tokenDoc.getFlag(CANVAS3D_ID, CANVAS3D_MODEL_KEY) ?? "",
      v => { update[`flags.${CANVAS3D_ID}.${CANVAS3D_MODEL_KEY}`] = v; });
  }

  if (!Object.keys(update).length) return;
  update[`flags.${MODULE_ID}.state`] = state;
  // Foundry merges flags, so removed keys must be deleted explicitly:
  // with the _del operator on Foundry v14, or the older "-=" key form on v12/v13.
  for (const k of ["img", "model"]) {
    if (k in state) continue;
    if (globalThis._del !== undefined) update[`flags.${MODULE_ID}.state.${k}`] = globalThis._del;
    else update[`flags.${MODULE_ID}.state.-=${k}`] = null;
  }
  await tokenDoc.update(update, { [MODULE_ID]: true });
}

/**
 * state[name] = { original, key } while an override is applied.
 * Keeps the same random pick while the same item stays the winner, so tokens don't flicker.
 */
async function field(update, state, tokenDoc, name, winner, getCurrent, set) {
  const applied = state[name];
  if (winner) {
    if (applied?.key === winner.key) return;
    const value = await pickPath(winner.path, winner.random);
    state[name] = { original: applied ? applied.original : getCurrent(), key: winner.key };
    set(value);
  } else if (applied) {
    set(applied.original);
    delete state[name];
  }
}
