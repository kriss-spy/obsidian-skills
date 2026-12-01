---
name: obsidian-latex
description: "Write, format, and verify LaTeX math in Obsidian Markdown. Use when authoring or editing math notes, fixing broken or clipped formulas, debugging MathJax rendering or missing \\tag labels, or auditing LaTeX quality in Obsidian."
---

# Obsidian LaTeX

Obsidian renders math with **MathJax v3** inside its own Markdown and CodeMirror Live Preview pipeline — not full LaTeX and not KaTeX. Valid, readable math in Obsidian requires passing both **Markdown delimiter rules** and **MathJax layout constraints**.

## 1. Delimiter & Markdown rules

- **Inline math (`$...$`)**: keep delimiters tight against content (`$x^2 + 1$`). Leading or trailing spaces (`$ x $`) prevent Obsidian from recognizing math.
- **Display math (`$$...$$`)**: place `$$` on its own lines for multi-line blocks (`$$\n...\n$$`). Keep `$$...$$` free of blank lines — a blank line terminates the math block in Live Preview.
- **Tables**: write `\vert`, `\mid`, or `\|` instead of raw `|` inside math within Markdown tables. Raw `|` splits table columns before MathJax parses the formula.
- **Callouts and blockquotes**: prefix every line inside a `$$...$$` block with `>`, including the closing `$$`.
- **Lists**: indent multi-line `$$...$$` continuation lines to match the list item's content indentation, or keep short formulas single-line.
- **Currency**: escape literal dollar signs (`\$10`) when another `$` appears in the same paragraph so Obsidian does not pair them as inline math.

## 2. Readable, beautiful math

- **Fit the readable line width**: keep each display row under ~75–85 rendered characters (~700px in Obsidian's default *Readable line length*). A single over-wide row expands the entire `align*` table, clips terms, and pushes right-aligned `\tag{...}` labels off-screen.
- **Break long derivations cleanly**: use `align*` with `&` before relation symbols (`&=`, `&\le`, `&\equiv`), and place binary operators at the start of continuation lines (`&+ ...`, `&- ...`). Use `{}&` when aligning on the right-hand side (`f(x) = {}& a + b \\ &+ c`).
- **Use semantic operators and text**: use `\sin`, `\cos`, `\log`, `\det`, `\lim`, `\operatorname{...}` for multi-letter operators, and `\text{...}` for prose inside equations.
- **Match delimiter and dot semantics**: use `\left...\right` or `\bigl...\bigr` for tall expressions; use `\cdots` between binary operators (`a_1 + \cdots + a_n`) and `\ldots` (or `\dots`) in comma lists (`x_1, \ldots, x_n`); use `\colon` for function maps (`f\colon X \to Y`).
- **Choose the right environment**:
  - `align*` for multi-line derivations (supports per-line `\tag{...}`).
  - `cases` / `dcases` for piecewise definitions.
  - `pmatrix`, `bmatrix`, `vmatrix` for matrices and determinants.
  - `gathered` for stacked centered equations with no alignment column.
- **Stay consistent with the note**: match existing notation in the target note (e.g., `x^T` vs `x^\top`, `\mathbf{x}` vs `\vec{x}`, `\mathrm{d}x` vs `dx`).

## 3. Verification loop

After writing or editing LaTeX in an Obsidian note, verify in order until clean:

1. **Static lint (always run)**:
   ```sh
   node <skill-dir>/scripts/check-latex.mjs <note.md> [more-notes.md...]
   ```
   Catches unbalanced `$$` or `\begin`/`\end`, blank lines in display blocks, spaced inline `$ ... $`, raw `|` in tables, missing `>` in callout math, unsupported full-LaTeX commands, and over-wide display lines (especially in blocks containing `\tag{...}`). Add `--strict` to treat warnings as failures.
2. **Live Obsidian DOM check (when Obsidian is running)**: inspect the rendered note via `obsidian eval` to verify zero `mjx-merror` nodes, zero horizontal overflow (`scrollWidth <= clientWidth`), and visible `\tag` labels under the user's real theme and readable line width. See [references/live-verification.md](references/live-verification.md).
3. **Visual check (dense derivations or complex layouts)**: capture the rendered note with `obsidian screenshot` and confirm spacing, alignment, and tags visually.

Fix every error before reporting completion. Report any pre-existing warnings separately from the edited section.

## References

- For MathJax v3 supported packages, macros, unsupported full-LaTeX constructs, and formatting patterns, read [references/mathjax-reference.md](references/mathjax-reference.md).
- For `obsidian eval` DOM checks (parse errors, horizontal overflow, clipped `\tag` labels, raw-`$` leaks), read [references/live-verification.md](references/live-verification.md).
