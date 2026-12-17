# PF1 Item Token Override (Foundry VTT)

Lets buffs, features and items in the **Pathfinder 1e** system change an actor's token image while they're active: a buff is on, a feature is enabled, or an item is equipped. When nothing is active, the original image comes back.

- Set it per item in a new **Token Override** section on the item sheet's **Advanced** tab.
- Wildcard paths (`path/to/image*.webp`) work like the normal token setting, with optional random picks.
- If several active items have overrides, the highest **Priority** wins.
- With **3D Canvas** (`levels-3d-preview`) installed, items can swap the token's 3D model too.

## Install

In Foundry's setup screen, go to **Add-on Modules → Install Module**, paste this into **Manifest URL**, and click **Install**:

```
https://github.com/The-Jynxed/pf1-token-override/releases/latest/download/module.json
```

Then open your PF1 world and enable **PF1 Item Token Override** in *Manage Modules*.

## Compatibility

- **Foundry v14** with Pathfinder 1e **v12**
- **Foundry v12 or v13** with Pathfinder 1e **v11**

3D Canvas is optional.

This is an early version. See `HANDOFF.md` for what still needs checking in a live world.
