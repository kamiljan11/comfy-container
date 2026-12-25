// Contact sheets for looking at the plates: node sheet-preview.mjs <out.png> <columns> <cell width px> <file.svg|.html ...>
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const [out, columns, cell, ...files] = process.argv.slice(2);
const cells = files
  .map((f) => `<figure><img src="${pathToFileURL(resolve(f))}"></figure>`)
  .join("");
const html = `<style>body{margin:0;background:#8a8f92;display:grid;grid-template-columns:repeat(${columns},${cell}px);gap:14px;padding:14px;width:max-content}figure{margin:0}img{width:100%;display:block}</style>${cells}`;
const { writeFileSync, rmSync } = await import("node:fs");
const page = resolve(out + ".html");
writeFileSync(page, html);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const tab = await browser.newPage({ deviceScaleFactor: 1 });
await tab.goto(pathToFileURL(page).href);
await tab.locator("body").screenshot({ path: out });
await browser.close();
rmSync(page);
