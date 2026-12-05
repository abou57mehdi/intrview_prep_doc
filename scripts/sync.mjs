// Pulls every tab of the Google Doc via the Docs API and writes:
//   public/content/<slug>.md   one Markdown file per tab
//   public/content/manifest.json   tab list + content hashes + global version
//   public/img/<hash>.<ext>    images downloaded from the doc
//
// Usage: node scripts/sync.mjs
// Auth:  secrets/sa.json (service account key)  OR  env GOOGLE_SA_JSON (CI)

import { google } from "googleapis";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

const DOC_ID = process.env.DOC_ID || "18t-zGS-aRlQz_uSD7zu8BOE3QBujNN0yn1wcqhjK28E";
const KEY_FILE = process.env.GOOGLE_KEY_FILE || "secrets/sa.json";
const OUT = "public/content";
const IMG = "public/img";

const sha = (data, n = 10) => createHash("sha1").update(data).digest("hex").slice(0, n);
const isMono = (s) => /courier|consolas|mono|menlo|source code/i.test(s?.weightedFontFamily?.fontFamily || "");

function slugify(title, fallback) {
  const s = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || fallback;
}

function flattenTabs(tabs, out = []) {
  for (const t of tabs || []) {
    out.push(t);
    flattenTabs(t.childTabs, out);
  }
  return out;
}

const usedImages = new Set();

async function tabToMarkdown(tab) {
  const dt = tab.documentTab;
  const lists = dt.lists || {};
  const objs = dt.inlineObjects || {};
  const imgCache = new Map();

  async function image(id) {
    if (imgCache.has(id)) return imgCache.get(id);
    const emb = objs[id]?.inlineObjectProperties?.embeddedObject;
    const uri = emb?.imageProperties?.contentUri;
    let md = "";
    if (uri) {
      try {
        const r = await fetch(uri);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const buf = Buffer.from(await r.arrayBuffer());
        const type = r.headers.get("content-type") || "";
        const ext = type.includes("jpeg") ? "jpg" : type.includes("gif") ? "gif" : type.includes("webp") ? "webp" : type.includes("svg") ? "svg" : "png";
        const name = `${sha(buf)}.${ext}`;
        await writeFile(`${IMG}/${name}`, buf);
        usedImages.add(name);
        const alt = (emb.title || emb.description || "").replace(/[\[\]]/g, "");
        md = `![${alt}](/img/${name})`;
      } catch (e) {
        console.warn(`  ! image ${id} failed: ${e.message}`);
      }
    }
    imgCache.set(id, md);
    return md;
  }

  async function inline(elements) {
    const segs = [];
    let plain = "";
    let mono = true;
    let hasText = false;
    for (const e of elements || []) {
      if (e.textRun) {
        const raw = e.textRun.content.replace(/\n$/, "");
        if (!raw) continue;
        const s = e.textRun.textStyle || {};
        plain += raw.replace(/\u000b/g, "\n");
        if (raw.trim()) {
          hasText = true;
          if (!isMono(s)) mono = false;
        }
        segs.push({ text: raw.replace(/\u000b/g, "  \n"), b: !!s.bold, i: !!s.italic, code: isMono(s), link: s.link?.url || null });
      } else if (e.inlineObjectElement) {
        const md = await image(e.inlineObjectElement.inlineObjectId);
        if (md) {
          segs.push({ raw: md });
          hasText = true;
          mono = false;
        }
      }
    }
    // merge adjacent segments with the same style
    const merged = [];
    for (const s of segs) {
      const last = merged[merged.length - 1];
      if (last && !s.raw && !last.raw && last.b === s.b && last.i === s.i && last.code === s.code && last.link === s.link) {
        last.text += s.text;
      } else merged.push({ ...s });
    }
    const md = merged
      .map((s) => {
        if (s.raw) return s.raw;
        const [, lead, core, trail] = s.text.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!core) return s.text;
        let t = core;
        if (s.code) t = "`" + t + "`";
        else {
          if (s.i) t = `*${t}*`;
          if (s.b) t = `**${t}**`;
        }
        if (s.link) t = `[${t}](${s.link})`;
        return lead + t + trail;
      })
      .join("");
    return { md, plain, mono: mono && hasText, hasText };
  }

  async function tableToMd(table) {
    const rows = [];
    for (const row of table.tableRows || []) {
      const cells = [];
      for (const cell of row.tableCells || []) {
        const parts = [];
        for (const el of cell.content || []) {
          if (el.paragraph) {
            const { md } = await inline(el.paragraph.elements);
            if (md.trim()) parts.push(md.trim());
          }
        }
        cells.push(parts.join(" ").replace(/\|/g, "\\|").replace(/\n/g, " "));
      }
      rows.push(cells);
    }
    if (!rows.length) return "";
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r) => [...r, ...Array(width - r.length).fill("")];
    const line = (r) => `| ${pad(r).join(" | ")} |`;
    return [line(rows[0]), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n");
  }

  const blocks = []; // { t: string, li: boolean }
  let codeBuf = [];
  let counters = {};

  const flushCode = () => {
    while (codeBuf.length && codeBuf[codeBuf.length - 1] === "") codeBuf.pop();
    if (codeBuf.length) blocks.push({ t: "```\n" + codeBuf.join("\n") + "\n```", li: false });
    codeBuf = [];
  };

  for (const el of dt.body?.content || []) {
    if (el.table) {
      flushCode();
      counters = {};
      const t = await tableToMd(el.table);
      if (t) blocks.push({ t, li: false });
      continue;
    }
    if (!el.paragraph) continue;
    const p = el.paragraph;
    const style = p.paragraphStyle?.namedStyleType || "NORMAL_TEXT";
    const { md, plain, mono, hasText } = await inline(p.elements);

    if (!hasText) {
      if (codeBuf.length) codeBuf.push(""); // blank line inside a code block
      continue;
    }

    const heading = style.match(/^HEADING_(\d)$/);
    if (!p.bullet && !heading && mono) {
      codeBuf.push(plain);
      continue;
    }
    flushCode();

    if (heading || style === "TITLE" || style === "SUBTITLE") {
      counters = {};
      const level = heading ? Number(heading[1]) : style === "TITLE" ? 1 : 2;
      blocks.push({ t: `${"#".repeat(level)} ${plain.replace(/\n/g, " ").trim()}`, li: false });
    } else if (p.bullet) {
      const { listId, nestingLevel = 0 } = p.bullet;
      const glyph = lists[listId]?.listProperties?.nestingLevels?.[nestingLevel];
      const ordered = !!glyph?.glyphType && glyph.glyphType !== "GLYPH_TYPE_UNSPECIFIED";
      let marker = "-";
      if (ordered) {
        const arr = (counters[listId] ||= []);
        arr[nestingLevel] = (arr[nestingLevel] || 0) + 1;
        arr.length = nestingLevel + 1;
        marker = `${arr[nestingLevel]}.`;
      }
      blocks.push({ t: `${"  ".repeat(nestingLevel)}${marker} ${md.trim()}`, li: true });
    } else {
      counters = {};
      blocks.push({ t: md.trim(), li: false });
    }
  }
  flushCode();

  let out = "";
  blocks.forEach((b, i) => {
    if (i > 0) out += b.li && blocks[i - 1].li ? "\n" : "\n\n";
    out += b.t;
  });
  return out.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

async function main() {
  const credentials = process.env.GOOGLE_SA_JSON
    ? JSON.parse(process.env.GOOGLE_SA_JSON)
    : JSON.parse(await readFile(KEY_FILE, "utf8"));
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/documents.readonly"],
  });
  const docs = google.docs({ version: "v1", auth });

  let doc;
  try {
    ({ data: doc } = await docs.documents.get({ documentId: DOC_ID, includeTabsContent: true }));
  } catch (e) {
    console.error(`Docs API error: ${e.message}`);
    if (/permission|403|404|not found/i.test(e.message)) {
      console.error(`Share the doc with ${credentials.client_email} (Viewer) and retry.`);
    }
    process.exit(1);
  }

  await mkdir(OUT, { recursive: true });
  await mkdir(IMG, { recursive: true });

  const tabs = flattenTabs(doc.tabs);
  const manifestTabs = [];
  const slugs = new Set();

  for (const tab of tabs) {
    const { title = "Untitled", tabId } = tab.tabProperties;
    const md = await tabToMarkdown(tab);
    if (!md.trim()) {
      console.log(`- skipped empty tab: ${title}`);
      continue;
    }
    let slug = slugify(title, tabId.replace(/\W/g, ""));
    if (slugs.has(slug)) slug += "-" + sha(tabId, 4);
    slugs.add(slug);

    await writeFile(`${OUT}/${slug}.md`, md);
    manifestTabs.push({ id: tabId, slug, title, file: `${slug}.md`, hash: sha(md, 8), bytes: Buffer.byteLength(md) });
    console.log(`+ ${title.padEnd(26)} -> ${slug}.md (${Buffer.byteLength(md)} B)`);
  }

  // merge local extra tabs (committed to the repo, not managed by the Doc)
  const EXTRA = "content-extra";
  try {
    for (const f of (await readdir(EXTRA)).sort()) {
      if (!f.endsWith(".md")) continue;
      const md = await readFile(`${EXTRA}/${f}`, "utf8");
      const base = f.slice(0, -3);
      let slug = slugify(base, base);
      if (slugs.has(slug)) slug += "-local";
      slugs.add(slug);
      const title = md.match(/^#\s+(.+)$/m)?.[1].trim() || base;
      await writeFile(`${OUT}/${slug}.md`, md);
      manifestTabs.push({ id: `local:${f}`, slug, title, file: `${slug}.md`, hash: sha(md, 8), bytes: Buffer.byteLength(md) });
      console.log(`+ ${title.padEnd(26)} -> ${slug}.md (local)`);
    }
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }

  const manifest = {
    title: doc.title,
    version: sha(manifestTabs.map((t) => t.id + t.hash).join("|"), 8),
    tabs: manifestTabs,
  };
  await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");

  // remove stale tab files and unused synced images
  for (const f of await readdir(OUT)) {
    if (f.endsWith(".md") && !slugs.has(f.slice(0, -3))) await rm(`${OUT}/${f}`);
  }
  for (const f of await readdir(IMG)) {
    if (/^[0-9a-f]{10}\.\w+$/.test(f) && !usedImages.has(f)) await rm(`${IMG}/${f}`);
  }

  console.log(`\nDone: ${manifestTabs.length} tabs, ${usedImages.size} images, version ${manifest.version}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
