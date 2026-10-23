# Note shape in cloudnotes

Verified against the live vault on 2026-10-23 (October 2026). This curated secondary source saves routine peer reading. A contradicting current peer or explicit topic template wins for that neighborhood; correct this reference when discovered. For an unlisted neighborhood, inspect its template/index and two or three peers rather than extrapolating a schema.

## Filenames, headings and links

Prefer lowercase with spaces for ordinary titles; preserve established proper names and acronyms (`Xiaomi MiMo`, `vLLM`, `AI Coding Dictionary`). Use atomic concept titles. A folder note commonly repeats its folder's name and contains a `folder-overview` block. Preserve existing query settings; only include Dataview or Bases blocks where the note's role and peers call for a view. An ordinary capture does not need a folder overview or a redundant H1; many notes begin directly with text or `##` sections.

Prefer WikiLinks to existing notes. Use a verified vault-relative path (`[[study/…/note|label]]`) or a path relative to the source note (`[[../note|label]]`); preserve the owner's existing style. Heading anchors (`#Heading`) and block references (`#^block-id`) are allowed. Resolve the file against the real tree and inspect the referenced heading/block if used. Bare names are acceptable when uniquely resolved. Embeds may target attachments as well as notes.

## Frontmatter variations

Preserve the existing fields, values, spelling, and scalar/list shapes on updates. New notes normally use `created: YYYY-MM-DD`, from `resources/templates/new note template.md`; retain the original date on updates. Historical notes often lack `created` or any frontmatter: adding knowledge is not a metadata backfill.

- `links`: usually a YAML list of source URLs; inline lists also exist. MiMo has the legacy scalar `links: Wikipedia` and `date_added`, plus `name: xiaomi` used by its Dataview query. Preserve those fields when updating it.
- `aliases`: a YAML list or inline list; e.g. MiMo's alternate names and the Obsidian note's `[obsidian.md]`.
- `tags`: topic-specific YAML lists, e.g. `[selfdev/flow]` in workflow notes and `log`, `PKM/obsidian` in the vault changelog. Add only relevant established tags.
- `banner`, `banner-x`, `banner-y`, `banner-height`, and legacy `banner_x` / `banner_lock`: presentation metadata, not a universal capture schema. The archived homepage demonstrates mixed spellings; preserve rather than normalize.
- `status`: used for lifecycle/tracking where a local template/index defines it; it is not required on ordinary knowledge notes. Consult that neighborhood before assigning a value.

The checker parses YAML and requires a property mapping if frontmatter is present. It does not impose a universal property schema or validate plugin-specific property values.

## Source attribution

Read the substantive source before summarizing it. Retain URLs that support the captured claims. A compact sourced note commonly uses:

```yaml
---
created: 2026-10-23
links:
  - https://example.org/original
  - https://example.org/source-repository
---
```

This multi-URL pattern comes from `study/AI/explore AI/AI coding/AI Coding Dictionary.md`. When URLs are different front doors to the same work, briefly identify their roles in the body (canonical page, mirror, source repository). Use inline Markdown source links near specific claims where useful; a small capture does not need a mandatory References section. Keep useful existing attribution when extending a note.

## Exemplars by neighborhood

Paths below are vault-relative pointers. Read only those relevant to a missing or contradicted convention; these are shape examples, not authority for their factual claims.

| Neighborhood | Exemplars | Shape to consult |
|---|---|---|
| AI coding | `study/AI/explore AI/AI coding/AI Coding Dictionary.md`; `study/AI/explore AI/AI coding/AI coding.md` | Multi-source atomic glossary vs folder overview/resources |
| AI industry | `study/AI/explore AI/AI industry/misce/Xiaomi MiMo.md`; `study/AI/explore AI/AI industry/misce/Luma AI.md` | Product profile with aliases/provider query vs minimal sourced cross-link |
| Technical AI | `study/AI/DL/LLM/Transformer/Transformer.md`; `study/AI/DL/LLM/inference libraries/vLLM.md`; `study/AI/DL/LLM/inference libraries/inference libraries.md` | Architecture index vs sourced library guide vs comparison index |
| Obsidian tools | `extracurricular/efficiency/apps/productivity/PKM/obsidian/obsidian.md`; `extracurricular/efficiency/apps/productivity/PKM/obsidian/vault changelog.md` | Inline source/alias lists and folder overview vs tagged log |
| Personal workflows/views | `extracurricular/LIFE/self dev/my flows/news flow.md`; `interfaces/notice board.md`; `interfaces/Homepage ARCHIVED.md` | Tagged procedural sections, Dataview view, legacy banner metadata (archived example only) |
| Templates | `resources/templates/new note template.md`; `resources/templates/bases/minimal base.md` | Minimal created property vs a reusable `base` block |
