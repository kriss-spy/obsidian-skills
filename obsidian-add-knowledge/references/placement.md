# Placement in cloudnotes

Verified against the live tree on 2026-10-23. This is a map for cloudnotes; for another vault, inspect its taxonomy. Update this reference when a real misplacement exposes a missing distinction.

## Inspect ownership

Search names, aliases, contents, spelling variants, and broader concepts. Read the strongest candidates, including owning stubs: a mention in a course, index, or application note may point to a concept without owning it. For each plausible destination, inspect its ancestors, navigation note, contents, and two or three closest peers. Compare the nearest competing branch before choosing.

Classify by what the knowledge **is**, not words in it: company/product → industry/products; model architecture → technical model notes; library → tools in the relevant technical domain. Keep a general concept in its foundational subject area and link to it from applications where useful.

A **dedicated neighborhood** has a repeated content type. Its contents, not its name alone, establish what belongs there. A product does not become an architecture because both involve LLMs.

Choose the narrowest established owner. Depth is evidence, not a target. Create a category only when actual sibling topics justify it; verify their paths first. A broad root or `misce/` is a fallback after checking for an existing or justifiable category, not a shortcut around inspection.

## Top-level map

| Actual folder | Observed role |
|---|---|
| `study/` | Subject knowledge, courses, study planning: AI, CS, Science, Engineering, liberal arts, curricular |
| `sci research/` | Research materials and work |
| `extracurricular/` | Hobbies, creation, self-development, productivity tools, hardware and networks |
| `interfaces/` | Dashboards and navigation views |
| `logs and review/` | Daily notes, logs and reviews |
| `resources/` | Templates, contacts, collected resources and technical issue solutions |
| `projects/` | Personal, study and work projects |
| `todolists/` | GTD lists, plans and kanbans |
| `reference/`, `lessons/`, `learning-records/`, `draftbox/`, `appendix/` | Existing auxiliary roots; inspect their current contents before inferring ownership |

These are content roots, not an exhaustive filesystem listing: operational directories such as backups also exist. Subject-specific `appendix/` folders hold supporting assets. A saved article is classified by its subject, not automatically placed in `resources/`.

## Worked failure: Xiaomi MiMo

The documented failure placed a company model family at `study/AI/DL/LLM/Xiaomi MiMo.md`. “LLM” made the destination look plausible, but the technical neighborhood did not own company/product profiles.

The actual owner is `study/AI/explore AI/AI industry/misce/Xiaomi MiMo.md`. Inspecting it and industry peers such as `Luma AI.md` reveals the distinction. Technical architectures belong in neighborhoods such as `study/AI/DL/LLM/Transformer/`; inference libraries have their own `study/AI/DL/LLM/inference libraries/` neighborhood. Reconcile new MiMo material with the existing product note before considering another note.

Evidence: `extracurricular/efficiency/apps/productivity/PKM/obsidian/vault changelog.md`, “prompt optimizing experiment 2026-03-31”. The current `misce/` owner is evidence for this concept, not a default destination for every new company.
