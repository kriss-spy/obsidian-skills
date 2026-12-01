# Live Obsidian Math Verification

Static linting catches syntax and delimiter errors offline, but only Obsidian itself can verify **MathJax v3 macro resolution** and **actual horizontal layout** under the user's theme, font size, and *Readable line length*.

Requires a running Obsidian instance with the `obsidian` CLI enabled.

## 1. Open the target note

```sh
obsidian open path="<vault-relative-path.md>"
```

Wait briefly for Live Preview / Reading View to finish rendering MathJax.

## 2. Inspect MathJax errors, overflow, and clipped `\tag` labels

Run this `obsidian eval` snippet against the active note:

```sh
obsidian eval code='(() => {
  const leaf = app.workspace.activeLeaf;
  const root = leaf?.view?.contentEl;
  if (!root) return JSON.stringify({ error: "No active view" });

  const merrors = Array.from(root.querySelectorAll("mjx-merror")).map(el => ({
    text: el.textContent?.trim(),
    title: el.getAttribute("title") || ""
  }));

  const overflows = [];
  const clippedTags = [];

  for (const mjx of root.querySelectorAll("mjx-container[display=\"true\"]")) {
    const rect = mjx.getBoundingClientRect();
    if (rect.width === 0) continue; // off-screen / collapsed
    const overflowPx = Math.round(mjx.scrollWidth - mjx.clientWidth);
    if (overflowPx > 2) {
      overflows.push({
        overflowPx,
        scrollWidth: Math.round(mjx.scrollWidth),
        clientWidth: Math.round(mjx.clientWidth),
        preview: mjx.textContent?.replace(/\s+/g, " ").trim().slice(0, 80)
      });
    }
    for (const label of mjx.querySelectorAll("mjx-mtd.mjx-label")) {
      const lrect = label.getBoundingClientRect();
      if (lrect.right > rect.right + 2) {
        clippedTags.push({
          tag: label.textContent?.trim(),
          clippedByPx: Math.round(lrect.right - rect.right)
        });
      }
    }
  }

  return JSON.stringify({
    mathBlocks: root.querySelectorAll("mjx-container[display=\"true\"]").length,
    merrors,
    overflows,
    clippedTags
  }, null, 2);
})()'
```

### Pass criteria

- `merrors`: `[]` (zero MathJax parse or undefined-macro errors).
- `overflows`: `[]` (every display block fits inside its container).
- `clippedTags`: `[]` (every `\tag{...}` label is visible inside the editor column).

Note: Live Preview virtualizes long notes — only blocks near the viewport are mounted in the DOM. Scroll to the edited section (or switch to Reading View) if `mathBlocks` is smaller than expected.

## 3. Check for leaked raw delimiters in Reading View

When checking Reading View, inspect rendered paragraphs for stray `$$` or unparsed `\begin{...}` strings:

```sh
obsidian eval code='(() => {
  const root = app.workspace.activeLeaf?.view?.contentEl;
  if (!root) return JSON.stringify({ error: "No active view" });
  const leaks = [];
  for (const el of root.querySelectorAll(".markdown-preview-view p, .markdown-preview-view li, .markdown-preview-view td")) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("code, pre, mjx-container").forEach(n => n.remove());
    const text = clone.textContent || "";
    if (/\$\$|\\begin\{/.test(text)) {
      leaks.push(text.trim().slice(0, 100));
    }
  }
  return JSON.stringify({ leaks }, null, 2);
})()'
```

## 4. Visual verification

For dense derivations, matrices, or callout-embedded formulas:

```sh
obsidian screenshot path="/tmp/obsidian-latex-check.png"
```

Inspect the screenshot to confirm alignment, spacing, and tag visibility.
