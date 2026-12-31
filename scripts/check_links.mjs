// Opens every link used on the site and reports any that fail. Run: npm run check-links
import { readFile } from 'node:fs/promises';

const read = async (name) => JSON.parse(await readFile(new URL(`../src/content/${name}`, import.meta.url)));
const links = await read('links.json');
const advanced = await read('advanced.json');
const all = [
  ...Object.values(links.goDeeper),
  ...Object.values(links.sources),
  ...advanced.flatMap((card) => [card.goDeeper, card.sources]),
].flat();

let failed = 0;
for (const url of new Set(all.map((link) => link.url))) {
  let status;
  try {
    status = (await fetch(url, { headers: { 'User-Agent': 'link-check' }, signal: AbortSignal.timeout(25000) })).status;
  } catch (error) {
    status = error.message;
  }
  if (status !== 200) failed += 1;
  console.log(status, url);
}
console.log(failed ? `${failed} link(s) need a look.` : 'All links opened.');
process.exitCode = failed ? 1 : 0;
