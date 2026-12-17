# PF1 Item Token Override: handoff notes

Foundry v12/v13 with PF1 v11, or Foundry v14 with PF1 v12. Optional 3D Canvas (`levels-3d-preview`).

## What it does
- Adds a **Token Override** section to the Advanced tab of buff, feature and physical item sheets.
- Fields are saved on the item at `flags.pf1-token-override.config`: `enabled`, `img`, `randomImg`, `priority`, `modelEnabled`, `model`.
- While the item is active (buff on, feature not disabled, item equipped; uses PF1's `item.isActive`), the actor's tokens use that image.
- Wildcards work like the normal token setting: with "Randomize wildcard images" on and a `*` in the path, each token gets a random match.
- Several active overrides: highest priority wins; ties go to the item later in sort order.
- When nothing is active, the token's original image (and model) is restored. Originals live in the token flag `flags.pf1-token-override.state`.
- One client does the writing: the active GM, or the first active owner if no GM is online.

## Build order (parts)
1. `module.json`, `lang/en.json`: manifest and text.
2. `scripts/constants.js`: ids, defaults, `itemIsActive`.
3. `scripts/sheet.js` + `templates/advanced-section.hbs`: the Advanced tab section.
4. `scripts/resolve.js`: picks the winning item and resolves wildcards. `scripts/apply.js`: updates and restores tokens.
5. `scripts/main.js`: hooks (item create/update/delete, token create, canvasReady).

## Things to check in a live world (couldn't test here)
1. PF1 sheets: confirm the section appears on the Advanced tab and the fields save on change. On PF1 v12 (Foundry v14) the item sheets are ItemSheetV2, hooked with `renderItemSheetV2`; their Advanced tab is still `.tab[data-tab="advanced"]` and they submit on change (checked against the PF1 v12.0 source, not in a live world).
2. `item.isActive` for each type (buff, feat, equipment, weapon). Supported types are listed in `SUPPORTED_TYPES`.
3. 3D Canvas model flag: `flags.levels-3d-preview.model3d` (confirmed in 3D Canvas 10.6.10 source). If models don't swap, check a token's flags in the console and change `CANVAS3D_MODEL_KEY`.
4. If a token had no 3D model before, restoring writes an empty string instead of removing the flag. Change it to a deletion (`_del` on v14) if that causes problems.
5. Unlinked tokens only react to their own (synthetic actor's) items, not to changes on the base actor.

## Console helpers
`game.modules.get("pf1-token-override").api.refreshActor(actor)`, `.refreshToken(tokenDoc)`, `.clearCache()` (after adding files to a wildcard folder).
