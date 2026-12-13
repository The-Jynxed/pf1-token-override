// Part 4a: picks the winning override for an actor and resolves wildcard paths,
// mirroring how Foundry resolves a prototype token's "Randomize Wildcard Images".
import { MODULE_ID, getConfig, itemIsActive, FilePickerClass } from "./constants.js";

/** Highest-priority active item override for a field ("img" or "model"). Ties: later item in sort order wins. */
export function findWinner(actor, field) {
  const want = field === "model" ? c => c.modelEnabled && c.model : c => c.enabled && c.img;
  let best = null;
  const items = [...actor.items].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
  for (const item of items) {
    const cfg = getConfig(item);
    if (!want(cfg) || !itemIsActive(item)) continue;
    if (!best || cfg.priority >= best.cfg.priority) best = { item, cfg };
  }
  if (!best) return null;
  const path = field === "model" ? best.cfg.model : best.cfg.img;
  return { item: best.item, path, random: !!best.cfg.randomImg, key: `${best.item.uuid}|${path}|${best.cfg.randomImg}` };
}

const cache = new Map();

/** Same idea as Actor#getTokenImages: wildcard + random gives all matches, otherwise the path itself. */
export async function getChoices(path, random) {
  if (!random || !path.includes("*")) return [path];
  if (cache.has(path)) return cache.get(path);
  let source = "data";
  const browseOptions = { wildcard: true };
  if (/\.s3\./.test(path)) {
    source = "s3";
    const { bucket, keyPrefix } = FilePickerClass().parseS3URL(path);
    if (bucket) { browseOptions.bucket = bucket; path = keyPrefix; }
  } else if (path.startsWith("icons/")) source = "public";
  try {
    const content = await FilePickerClass().browse(source, path, browseOptions);
    const files = content.files?.length ? content.files : [path];
    cache.set(path, files);
    return files;
  } catch (err) {
    console.warn(`${MODULE_ID} | Could not resolve wildcard ${path}`, err);
    return [path];
  }
}

export async function pickPath(path, random) {
  const choices = await getChoices(path, random);
  return choices[Math.floor(Math.random() * choices.length)];
}

export function clearCache() { cache.clear(); }
