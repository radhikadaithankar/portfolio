import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

// Tell the IndexNow search engines (Bing and others) to read the live pages
// again. Run it after a deployment. `--dry-run` lists the pages only.
const dryRun = process.argv.includes("--dry-run");
const sites = [
  { host: "radhikakd.com", folder: "public" },
  { host: "cv.radhikakd.com", folder: "cv-site" },
];

for (const { host, folder } of sites) {
  const file = readdirSync(folder).find((name) =>
    /^[\da-f]{32}\.txt$/.test(name),
  );
  assert(file, `${folder} needs its IndexNow key file`);
  const key = file.slice(0, -4);
  assert.equal(readFileSync(`${folder}/${file}`, "utf8").trim(), key);

  const keyLocation = `https://${host}/${file}`;
  const live = await fetch(keyLocation);
  assert(
    live.ok && (await live.text()).trim() === key,
    `${keyLocation} is not live yet. Deploy ${folder} first`,
  );

  const sitemap = await fetch(`https://${host}/sitemap.xml`);
  assert(sitemap.ok, `${host} sitemap returned ${sitemap.status}`);
  const urlList = [
    ...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
  ].map((match) => match[1]);
  assert(urlList.length, `${host} sitemap lists no pages`);
  console.log(`${host}: ${urlList.length} pages\n  ${urlList.join("\n  ")}`);
  if (dryRun) continue;

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });
  assert(
    response.ok,
    `IndexNow refused ${host}: ${response.status} ${await response.text()}`,
  );
  console.log(`  accepted (${response.status})`);
}
