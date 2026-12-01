#!/usr/bin/env node
/**
 * Static verifier for LaTeX in Obsidian Markdown.
 * Zero dependencies; requires Node 18+.
 *
 * Usage:
 *   node scripts/check-latex.mjs [--strict] <file.md> [more-files.md...]
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const UNSUPPORTED_PATTERNS = [
  { re: /\\usepackage\b/, msg: "\\usepackage is unsupported in Obsidian MathJax" },
  { re: /\\documentclass\b/, msg: "\\documentclass is unsupported in Obsidian MathJax" },
  { re: /\\begin\{(tikzpicture|pgfplots|tabular|document)\}/, msg: "Environment $1 is unsupported in Obsidian MathJax" },
];

const VISUAL_WIDTH_LIMIT = 80;
const VISUAL_WIDTH_LIMIT_WITH_TAG = 68;

function stripInlineCode(line) {
  let out = "";
  let i = 0;
  while (i < line.length) {
    if (line[i] === "`") {
      let ticks = 0;
      while (i + ticks < line.length && line[i + ticks] === "`") ticks++;
      const delim = "`".repeat(ticks);
      const end = line.indexOf(delim, i + ticks);
      if (end !== -1) {
        out += " ".repeat(end + ticks - i);
        i = end + ticks;
        continue;
      }
    }
    out += line[i];
    i++;
  }
  return out;
}

function estimateVisualWidth(latexRow) {
  let s = latexRow;
  // Remove \tag{...}, \label{...}, comments
  s = s.replace(/\\tag\*?\{[^}]*\}/g, "");
  s = s.replace(/\\label\{[^}]*\}/g, "");
  s = s.replace(/(?<!\\)%.*$/g, "");
  // Remove alignment and sizing/font wrappers (keep their arguments)
  s = s.replace(/\\(?:left|right|big[lrm]?|Big[lrm]?|bigg[lrm]?|Bigg[lrm]?|displaystyle|textstyle|scriptstyle|notag|nonumber)\b/g, "");
  s = s.replace(/\\(?:mathrm|mathbf|boldsymbol|mathbb|mathcal|mathfrak|mathscr|mathsf|mathtt|text|textbf|textit|operatorname)\b/g, "");
  // Replace spacing commands
  s = s.replace(/\\qquad\b/g, "    ");
  s = s.replace(/\\quad\b/g, "  ");
  s = s.replace(/\\[,;:! ]/g, " ");
  // Replace \cdots / \ldots / \dots with 3 chars
  s = s.replace(/\\(?:cdots|ldots|dots|vdots|ddots)\b/g, "...");
  // Replace \frac{a}{b} approximately by max(len(a), len(b)) + 1
  s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) =>
    "x".repeat(Math.max(a.length, b.length) + 1)
  );
  // Replace remaining TeX control words (\alpha, \sum, \neq, etc.) with ~2 visual chars
  s = s.replace(/\\[a-zA-Z]+/g, "xx");
  // Remove structural characters
  s = s.replace(/[&{}^_]/g, "");
  // Collapse whitespace
  s = s.replace(/\s+/g, " ").trim();
  return s.length;
}

function checkEnvironments(bodyLines, startLine, filePath, issues) {
  const stack = [];
  const envRe = /\\(begin|end)\{([^}]+)\}/g;

  for (let idx = 0; idx < bodyLines.length; idx++) {
    const line = bodyLines[idx];
    const lineNo = startLine + idx;
    let m;
    envRe.lastIndex = 0;
    while ((m = envRe.exec(line)) !== null) {
      const kind = m[1];
      const name = m[2];
      if (kind === "begin") {
        stack.push({ name, lineNo });
      } else {
        if (stack.length === 0) {
          issues.push({
            file: filePath,
            line: lineNo,
            severity: "error",
            msg: `Unexpected \\end{${name}} with no matching \\begin{${name}}`,
          });
        } else {
          const top = stack.pop();
          if (top.name !== name) {
            issues.push({
              file: filePath,
              line: lineNo,
              severity: "error",
              msg: `Mismatched environment: \\begin{${top.name}} (line ${top.lineNo}) closed by \\end{${name}}`,
            });
          }
        }
      }
    }
  }

  for (const unclosed of stack) {
    issues.push({
      file: filePath,
      line: unclosed.lineNo,
      severity: "error",
      msg: `Unclosed \\begin{${unclosed.name}}`,
    });
  }
}

function checkUnsupported(text, lineNo, filePath, issues) {
  for (const { re, msg } of UNSUPPORTED_PATTERNS) {
    const m = text.match(re);
    if (m) {
      issues.push({
        file: filePath,
        line: lineNo,
        severity: "error",
        msg: m[1] ? msg.replace("$1", m[1]) : msg,
      });
    }
  }
}

function checkDisplayBlock(bodyLines, startLine, filePath, issues) {
  checkEnvironments(bodyLines, startLine, filePath, issues);

  const fullText = bodyLines.join("\n");
  const hasTag = /\\tag\*?\{/.test(fullText);
  const limit = hasTag ? VISUAL_WIDTH_LIMIT_WITH_TAG : VISUAL_WIDTH_LIMIT;

  for (let idx = 0; idx < bodyLines.length; idx++) {
    const raw = bodyLines[idx];
    const lineNo = startLine + idx;

    checkUnsupported(raw, lineNo, filePath, issues);

    // Skip environment-only lines
    const stripped = raw.replace(/\\(?:begin|end)\{[^}]+\}/g, "").trim();
    if (!stripped) continue;

    // Split on \\ in case multiple rows are on one source line
    const rows = stripped.split(/\\\\/);
    for (const row of rows) {
      const width = estimateVisualWidth(row);
      if (width > limit) {
        issues.push({
          file: filePath,
          line: lineNo,
          severity: "warn",
          msg: hasTag
            ? `Display row is wide (~${width} visual chars) in a block with \\tag{...}; it may overflow Obsidian's readable line width and clip tags`
            : `Display row is wide (~${width} visual chars); consider wrapping in align* so it fits Obsidian's readable line width`,
        });
      }
    }
  }
}

function isTableRow(line) {
  const trimmed = line.replace(/^\s*(?:>\s*)+/, "").trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2;
}

function checkInlineMathOnLine(line, lineNo, filePath, issues) {
  const cleaned = stripInlineCode(line);
  const inTable = isTableRow(line);

  let i = 0;
  while (i < cleaned.length) {
    if (cleaned[i] === "\\" && cleaned[i + 1] === "$") {
      i += 2;
      continue;
    }
    if (cleaned[i] === "$") {
      // Skip $$ (handled as display math)
      if (cleaned[i + 1] === "$") {
        const end = cleaned.indexOf("$$", i + 2);
        if (end !== -1) {
          const body = cleaned.slice(i + 2, end);
          checkDisplayBlock([body], lineNo, filePath, issues);
          if (inTable && /(?<!\\)\|/.test(body)) {
            issues.push({
              file: filePath,
              line: lineNo,
              severity: "error",
              msg: "Unescaped '|' inside math in a Markdown table breaks columns; use \\vert or \\mid",
            });
          }
          i = end + 2;
          continue;
        }
        i += 2;
        continue;
      }

      // Find closing single $
      let j = i + 1;
      while (j < cleaned.length) {
        if (cleaned[j] === "\\" && cleaned[j + 1] === "$") {
          j += 2;
          continue;
        }
        if (cleaned[j] === "$") break;
        j++;
      }

      if (j < cleaned.length && cleaned[j] === "$") {
        const content = cleaned.slice(i + 1, j);
        if (content.length > 0) {
          // Check leading/trailing space inside $...$ (ignore currency-like prose such as "$10 and $20")
          const looksLikeMath = /[\\^_{}=+\-*/()[\]<>]/.test(content) || /^[a-zA-Z0-9\s,.'′]+$/.test(content);
          const looksLikeCurrency = /^\d[\d,.]*\s/.test(content);
          if (!looksLikeCurrency && looksLikeMath && (/^\s/.test(content) || /\s$/.test(content))) {
            issues.push({
              file: filePath,
              line: lineNo,
              severity: "error",
              msg: `Inline math has leading/trailing whitespace ("$${content}$"); Obsidian requires tight $...$ delimiters`,
            });
          }

          if (inTable && /(?<!\\)\|/.test(content)) {
            issues.push({
              file: filePath,
              line: lineNo,
              severity: "error",
              msg: "Unescaped '|' inside inline math in a Markdown table breaks columns; use \\vert or \\mid",
            });
          }

          checkUnsupported(content, lineNo, filePath, issues);
        }
        i = j + 1;
        continue;
      }
    }
    i++;
  }
}

function checkFile(filePath) {
  const issues = [];
  const raw = readFileSync(filePath, "utf8");
  const lines = raw.split(/\r?\n/);

  let i = 0;

  // Skip YAML frontmatter
  if (lines[0] === "---") {
    i = 1;
    while (i < lines.length && lines[i] !== "---" && lines[i] !== "...") {
      i++;
    }
    i++;
  }

  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  let inDisplay = false;
  let displayStartLine = 0;
  let displayQuoteDepth = 0;
  let displayLines = [];

  for (; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];

    // Measure blockquote prefix depth
    const quoteMatch = line.match(/^(\s*(?:>\s*)*)/);
    const quotePrefix = quoteMatch ? quoteMatch[1] : "";
    const quoteDepth = (quotePrefix.match(/>/g) || []).length;
    const rest = line.slice(quotePrefix.length);

    // Handle fenced code blocks when not inside display math
    if (!inDisplay) {
      const fenceMatch = rest.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!inFence) {
          inFence = true;
          fenceChar = marker[0];
          fenceLen = marker.length;
          continue;
        } else if (marker[0] === fenceChar && marker.length >= fenceLen && rest.trim().length === marker.length) {
          inFence = false;
          continue;
        }
      }
      if (inFence) continue;
    }

    if (!inDisplay) {
      // Multi-line display block start: line is just $$ (possibly with leading/trailing spaces or blockquote)
      if (/^\s*\$\$\s*$/.test(rest)) {
        inDisplay = true;
        displayStartLine = lineNo + 1;
        displayQuoteDepth = quoteDepth;
        displayLines = [];
        continue;
      }

      // Opening $$ with content on same line and no closing $$
      const openOnly = rest.match(/^\s*\$\$(.+)$/);
      if (openOnly && !openOnly[1].includes("$$")) {
        inDisplay = true;
        displayStartLine = lineNo;
        displayQuoteDepth = quoteDepth;
        displayLines = [openOnly[1]];
        continue;
      }

      // Otherwise check single-line $$...$$ and inline $...$
      checkInlineMathOnLine(line, lineNo, filePath, issues);
    } else {
      // Inside a multi-line $$ block
      if (displayQuoteDepth > 0 && quoteDepth < displayQuoteDepth && line.trim() !== "") {
        issues.push({
          file: filePath,
          line: lineNo,
          severity: "error",
          msg: `Missing '>' blockquote prefix inside callout/blockquote $$ math block`,
        });
      }

      // Blank line inside $$ block
      if (rest.trim() === "") {
        issues.push({
          file: filePath,
          line: lineNo,
          severity: "error",
          msg: "Blank line inside $$ display math block breaks rendering in Obsidian Live Preview",
        });
        displayLines.push("");
        continue;
      }

      // Closing $$
      if (/^\s*\$\$\s*$/.test(rest)) {
        checkDisplayBlock(displayLines, displayStartLine, filePath, issues);
        inDisplay = false;
        displayLines = [];
        continue;
      }

      // Closing $$ at end of content line
      const closeAtEnd = rest.match(/^(.*)\$\$\s*$/);
      if (closeAtEnd) {
        displayLines.push(closeAtEnd[1]);
        checkDisplayBlock(displayLines, displayStartLine, filePath, issues);
        inDisplay = false;
        displayLines = [];
        continue;
      }

      displayLines.push(rest);
    }
  }

  if (inDisplay) {
    issues.push({
      file: filePath,
      line: displayStartLine - 1,
      severity: "error",
      msg: "Unclosed $$ display math block",
    });
  }

  return issues;
}

// --- CLI entry ---
const args = process.argv.slice(2);
let strict = false;
const files = [];

for (const arg of args) {
  if (arg === "--strict") {
    strict = true;
  } else if (arg === "-h" || arg === "--help") {
    console.log("Usage: node scripts/check-latex.mjs [--strict] <file.md> [more-files.md...]");
    process.exit(0);
  } else {
    files.push(arg);
  }
}

if (files.length === 0) {
  console.error("Usage: node scripts/check-latex.mjs [--strict] <file.md> [more-files.md...]");
  process.exit(2);
}

let totalErrors = 0;
let totalWarnings = 0;

for (const file of files) {
  const fullPath = resolve(file);
  const issues = checkFile(fullPath);
  for (const issue of issues) {
    if (issue.severity === "error") totalErrors++;
    else totalWarnings++;
    console.log(`${issue.file}:${issue.line}: [${issue.severity}] ${issue.msg}`);
  }
}

console.log(
  `${totalErrors === 0 && (!strict || totalWarnings === 0) ? "OK" : "FAIL"}: ${files.length} file(s) checked, ${totalErrors} error(s), ${totalWarnings} warning(s)`
);

if (totalErrors > 0 || (strict && totalWarnings > 0)) {
  process.exit(1);
}
