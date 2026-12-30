/*
  Helpers that keep Markdown stable while an answer is still arriving.
*/

const FENCE = /^\s*(`{3,}|~{3,})/;
// A line that certainly starts a new top-level block: not indented, and not a
// list item (or something that may still turn into one, like "1" or "-")
const TOP_LEVEL = /^(?!\d{1,9}(?:[.)]|$)|[-+*](?:\s|$))\S/;
const REFERENCE = /^\[[^\]]+\]:\s/m;

/**
 * Split Markdown at blank lines between independent top-level blocks. Joined
 * back together the parts equal the input, and earlier parts never change as
 * text is appended, so finished blocks can be memoized.
 */
export function splitBlocks(text) {
  // Link references and footnotes can point across blocks
  if (REFERENCE.test(text)) return [text];

  const blocks = [];
  let start = 0;
  let offset = 0;
  let fence = null;
  let inMath = false;
  let afterBlank = false;

  for (const line of text.split("\n")) {
    if (!fence && !inMath && afterBlank && TOP_LEVEL.test(line) && offset > start) {
      blocks.push(text.slice(start, offset));
      start = offset;
    }

    const marker = FENCE.exec(line)?.[1];
    if (fence) {
      const closes =
        marker && marker[0] === fence[0] && marker.length >= fence.length;
      if (closes && line.trim() === marker) fence = null;
    } else if (marker) {
      fence = marker;
    } else if ((line.split("$$").length - 1) % 2) {
      inMath = !inMath;
    }

    afterBlank = line.trim() === "";
    offset += line.length + 1;
  }

  blocks.push(text.slice(start));
  return blocks;
}

/**
 * Tidy the unfinished end of the last block, so raw markers like `**` or a
 * half-written link or table never flash before their closing part arrives.
 */
export function settleTail(text) {
  let fence = null;
  for (const line of text.split("\n")) {
    const marker = FENCE.exec(line)?.[1];
    if (!marker) continue;
    if (!fence) fence = marker;
    else if (marker[0] === fence[0] && marker.length >= fence.length) fence = null;
  }
  if (fence) return text;

  const cut = text.lastIndexOf("\n") + 1;

  // Tables: hold the header back until its |---| row is complete, then show
  // rows one whole line at a time so columns don't jitter
  if (/\n\s*\|?[\s:|-]*-[\s:|-]*\n/.test(text)) {
    if (text.slice(cut).startsWith("|")) return text.slice(0, cut);
  } else {
    const table = /(^|\n)\|[^\n]*(?:\n[|\s:-]*)?$/.exec(text);
    if (table) return text.slice(0, table.index);
  }

  const head = text.slice(0, cut);
  let line = text.slice(cut);

  if ((line.match(/`/g)?.length ?? 0) % 2) {
    return line.endsWith("`") ? head + line.slice(0, -1) : `${text}\``;
  }
  line = line.replace(/\[([^\][]*)\]\([^)\s]*$/, "$1");
  if ((line.split("**").length - 1) % 2) {
    line = /\*\*\s*$/.test(line)
      ? line.replace(/\*\*\s*$/, "")
      : `${line.replace(/\*$/, "").trimEnd()}**`;
  }
  return head + line;
}

const isOpaque = (node) =>
  node.tagName === "code" ||
  node.tagName === "pre" ||
  [].concat(node.properties?.className ?? []).some((name) => /^(katex|math)/.test(name));

/**
 * rehype plugin: wrap each word in a span, so newly arrived words can fade in.
 * Words already on screen keep their span and don't animate again.
 */
export function rehypeWords() {
  const visit = (node) => {
    node.children = node.children.flatMap((child) => {
      if (child.type === "element") {
        if (!isOpaque(child)) visit(child);
        return child;
      }
      if (child.type !== "text" || !child.value.trim()) return child;
      return child.value.match(/\s*\S+\s*/g).map((word) => ({
        type: "element",
        tagName: "span",
        properties: { className: ["hermes-word"] },
        children: [{ type: "text", value: word }],
      }));
    });
  };
  return visit;
}
