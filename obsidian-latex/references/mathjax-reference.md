# Obsidian MathJax v3 Reference

Obsidian bundles **MathJax v3** with standard TeX extensions enabled. Full LaTeX document commands and external CTAN packages are unavailable unless added by a community plugin.

## Supported out of the box

| Feature | Commands / Environments | Notes |
| --- | --- | --- |
| AMS math | `align`, `align*`, `aligned`, `gather`, `gathered`, `split`, `multline`, `cases`, `dcases`, `rcases` | `\tag{...}` works inside `align*` and `gather*` to label specific lines |
| Matrices | `matrix`, `pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `Vmatrix`, `smallmatrix` | Use `\\` between rows and `&` between columns |
| Symbols & fonts | `\mathbb`, `\mathcal`, `\mathfrak`, `\mathscr`, `\mathrm`, `\mathbf`, `\boldsymbol`, `\bm` (via boldsymbol) | Prefer `\mathbf` for Latin vectors/matrices, `\boldsymbol` for Greek |
| Chemistry | `\ce{H2O}`, `\pu{123 kJ/mol}` | `mhchem` is bundled in Obsidian's MathJax |
| Cancellation | `\cancel{x}`, `\bcancel{x}`, `\xcancel{x}`, `\cancelto{0}{x}` | `cancel` extension is bundled |
| Color & boxes | `\color{red}{x}`, `\textcolor{blue}{x}`, `\boxed{E=mc^2}`, `\colorbox{yellow}{$x$}` | Prefer theme-safe colors (avoid hardcoded black/white that vanish in dark/light mode) |
| Under/over braces | `\underbrace{a+b}_{c}`, `\overbrace{a+b}^{c}`, `\overset{a}{=}`, `\underset{x\to 0}{\lim}` | Keep annotations short so they do not bloat line width |
| Commutative diagrams | `\begin{CD} A @>f>> B \\ @VgVV @VVhV \\ C @>>k> D \end{CD}` | `amscd` is bundled; use Mermaid or Excalidraw for general graphs |

## Unsupported in Obsidian MathJax (and workarounds)

| Full-LaTeX construct | Why it fails | Obsidian workaround |
| --- | --- | --- |
| `\usepackage{...}`, `\documentclass` | MathJax has no preamble compiler | Remove; use built-in MathJax extensions |
| `tikzpicture`, `pgfplots`, `xy` | No TikZ/PGF engine | Use Mermaid, Excalidraw, or a rendered SVG/PNG |
| `\begin{equation}` with auto-numbering + `\ref` across notes | Numbering resets per note or view; fragile in Live Preview | Use explicit `\tag{1}` / `\tag{*}` or Markdown block IDs |
| `\begin{tabular}` | Text-mode table environment | Use Markdown tables or `\begin{array}{...}` inside math |
| `\bm{...}` (in some older setups) | Requires `bm` package | Prefer `\boldsymbol{...}` for Greek and `\mathbf{...}` for Latin |
| `\newcommand` global definitions | Scoped per render pass in Live Preview; breaks when scrolling | Expand macros inline, or configure a dedicated plugin (e.g. Extended MathJax) |
| Hardcoded `\color{black}` / `\color{white}` | Invisible when toggling dark/light themes | Omit color or use mid-tone accents (`#e06c75`, `#61afef`, `teal`, `orange`) |

## Typography & layout patterns

### Multi-line derivation with right-aligned tags

Keep every row short enough that `\tag{...}` stays inside the readable column:

```latex
$$
\begin{align*}
f(x_1,\ldots,x_n) &= a_{11}x_1^2 + a_{12}x_1x_2 + \cdots + a_{1n}x_1x_n \\
&\quad + a_{21}x_2x_1 + a_{22}x_2^2 + \cdots + a_{2n}x_2x_n \\
&\quad + \cdots + a_{n1}x_nx_1 + \cdots + a_{nn}x_n^2 \tag{*} \\
&= \sum_{i=1}^{n}\sum_{j=1}^{n} a_{ij}x_i x_j \tag{**} \\
&= x^T A x \tag{***}
\end{align*}
$$
```

### Math inside a callout

Prefix every line with `>` (no bare lines inside the block):

```markdown
> [!note] Quadratic form
> $$
> f(x) = x^T A x, \quad A = A^T
> $$
```

### Math inside a Markdown table

Replace raw `|` with `\vert` or `\mid`:

```markdown
| Concept | Expression |
| --- | --- |
| Conditional probability | $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ |
| Determinant | $\det(A) = \vert A \vert$ |
| Norm | $\|x\|_2 = \sqrt{\sum_i x_i^2}$ |
```

### Piecewise definition

```latex
$$
\operatorname{ReLU}(x) =
\begin{cases}
x, & x > 0, \\
0, & x \le 0.
\end{cases}
$$
```
