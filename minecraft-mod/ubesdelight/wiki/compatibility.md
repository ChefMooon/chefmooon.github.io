{%- assign t = site.data.i18n[site.active_lang].strings -%}
{%- unless t -%}{%- assign t = site.data.i18n.en.strings -%}{%- endunless -%}
### Compatible Versions

| Minecraft | Fabric | NeoForge | Forge |
|---|---|---|---|
| 26.4.x | ✅ (`v0.4.16`) | ❌ | ❌ |
| 26.3 | ✅ (`v0.4.15`) | ❌ | ❌ |
| 26.2 | ✅ (`v0.4.14`) | ❌ | ❌ |
| 26.1.x | ✅ (`v0.4.13`) | ➖ | ❌ |
| 1.21.11 | ✅ (`v0.4.8`) | ❌ | ❌ |
| 1.21.9-1.21.10 | ✅ (`v0.4.7`) | ❌ | ❌ |
| 1.21.8 | ✅ (`v0.4.7`) | ❌ | ❌ |
| 1.21.5 | ✅ (`v0.4.6`) | ❌ | ❌ |
| 1.21-1.21.1 | ✅ (`v0.4.0`) | ✅ (`v0.4.0`) | ❌ |
| 1.20.1 | ✅ (`v0.3.4*`) | ✅ (`v0.3.4`) | ✅ (`v0.3.4`) |

**{{ t.compatibility.legend_label }}** • ✅ {{ t.compatibility.supported_label }} • ❌ {{ t.compatibility.unsupported_label }} • ➕ {{ t.compatibility.bugfix_label }} • ➖ {{ t.compatibility.planned_label }}

<p>* Compatible with Farmer's Delight Fabric (<a href="https://modrinth.com/mod/farmers-delight-fabric">Modrinth</a> or <a href="https://www.curseforge.com/minecraft/mc-mods/farmers-delight-fabric">CurseForge</a>) and Farmer's Delight Refabricated (<a href="https://modrinth.com/mod/farmers-delight-refabricated">Modrinth</a> or <a href="https://www.curseforge.com/minecraft/mc-mods/farmers-delight-refabricated">CurseForge</a>).</p>
