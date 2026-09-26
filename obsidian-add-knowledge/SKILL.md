---
name: obsidian-add-knowledge
description: "Reconcile new knowledge with an Obsidian vault before writing it. Use when the user provides text, a URL, or a topic to add to their vault, or when another skill needs to capture sourced knowledge without creating duplicate or misplaced notes."
---

# Obsidian Add Knowledge

**Reconcile** incoming knowledge with the live vault before writing. Prefer extending the right note over creating another note about the same concept.

## Steps

### 1. Distill the payload

Identify what each subject **is** (concept, product, organization, work, technique, etc.), the sense intended, the user's scope, useful claims, and source. Disambiguate terms such as “chain code” before choosing a domain. If given URLs, read their substantive content and retain each URL for attribution; follow links only when the landing pages cannot support an accurate note. Map multiple inputs to subjects before deciding whether they belong in one existing note or separate atomic notes.

**Complete when:** each subject and its intended sense are explicit, and every externally sourced claim has a source to cite.

### 2. Reconcile with existing notes

Search note names, aliases, and contents using distinctive terms, broader concepts, and spelling or display-name variants. Inspect the strongest matches: a mention in a course note, index, or application-specific note does not necessarily own a general concept. An existing stub or section that does own it should be filled instead of duplicated.

Choose one outcome:

- **Update** when an existing note owns the same concept.
- **Create** when the concept is independently useful and no existing note owns it.
- **Already covered** when the requested knowledge is present; report the owning note without manufacturing an edit.
- **Ask** when the input is too ambiguous to choose safely.

**Complete when:** the strongest candidates have been inspected and the outcome explains why each is or is not the owner.

For **Already covered**, report the owning note and stop. For **Ask**, clarify the sense or scope before choosing a path.

### 3. Inspect the neighborhood

For a new note, trace plausible subject branches through the vault's actual folders and navigation notes. Check their ancestors, list the candidate folders' contents, and read the closest two or three peer notes. Compare competing branches before settling on a path; a folder's name, a search hit, or a speculative path alone is not evidence that the neighborhood fits. Derive the local filename, frontmatter, heading, source-attribution, and link conventions from the peers.

Treat a folder with a strong repeated content type as a **dedicated neighborhood**. Place the note there only when its content type matches. Prefer the vault's established taxonomy over a generic taxonomy or a fixed depth target.

Choose the narrowest neighborhood that owns this **kind of thing**, rather than the first place it is mentioned or used. Keep general concepts in their foundational subject area, with links from applications where useful. Introduce a category folder when identifiable sibling topics make it useful; check those siblings against the actual taxonomy. A broad root or `misce/` is a fallback only after checking for an appropriate existing or justifiable new category.

**Complete when:** the parent exists or its new category has concrete sibling candidates, the relevant competing neighborhoods and peers were inspected, and the payload and local note shape match the chosen neighborhood.

### 4. Propose the change

Before any write, present a short proposal for each target:

- The exact target path
- Whether the operation updates or creates
- A compact outline or patch preview
- Why this note owns the concept and why this location beats the closest alternative
- Any source attribution and useful WikiLinks

Keep the proposed note as small as the requested knowledge permits: a concise definition, the distinguishing facts or usable steps, and relevant links often suffice. Expand only when the request or neighboring notes call for it. Resolve every proposed WikiLink against the vault, including relative paths. Make the preview follow the local note shape unless there is a stated reason to depart from it.

Ask for confirmation. A path or format explicitly supplied by the user still requires a preview, but not a competing location search unless it conflicts with the vault.

**Complete when:** every proposed link resolves and the user has approved the exact target and substance of the change.

### 5. Write atomically

Apply only the approved change using the vault's preferred editing tool. Preserve local frontmatter, heading, naming, and link conventions. Add source attribution for external material and link only clearly related existing notes.

If the user points to a missed folder, corrects the subject, requests a shorter note, or changes the target or scope, revisit the affected evidence and preview before writing.

**Complete when:** the approved knowledge exists once, in the approved note, without unrelated edits.

### 6. Verify

Read the edited note and check its links or metadata when supported. Report the final path and whether the note was created or updated.

**Complete when:** the saved content, path, and links match the approved proposal, or any verification failure is reported plainly.

## Placement Heuristics

Classify by what the knowledge **is**, not words that happen to occur in it. A company's model release may belong with industry products; a model architecture may belong with technical model notes; a library may belong with tools. Resolve uncertain ownership by comparing neighboring notes.

Depth is evidence, not a goal. Use enough hierarchy to express the vault's taxonomy, but do not manufacture folders merely to reach a preferred depth.

## Hard Gate

User confirmation separates investigation from mutation. Stop after the proposal until the user confirms the exact target and substance.
