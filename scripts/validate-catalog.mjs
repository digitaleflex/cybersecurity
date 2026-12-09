import { readFileSync } from "node:fs";
import { validateCatalog } from "../js/resource-schema.js";

const data = JSON.parse(readFileSync(new URL("../data/resources.json", import.meta.url), "utf8"));
const taxonomy = JSON.parse(readFileSync(new URL("../data/osint-categories.json", import.meta.url), "utf8"));
const errors = validateCatalog(data);

const osintCodes = new Set((taxonomy.categories ?? []).map((category) => category.code));
for (const resource of data.resources ?? []) {
  for (const code of resource.osintCategories ?? []) {
    if (!osintCodes.has(code)) errors.push(`${resource.id}: unknown OSINT category ${code}`);
  }
}

if (errors.length) {
  console.error(`Catalog validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Catalog valid: ${data.resources.length} resources, ${data.domains.length} domains, no duplicate IDs or URLs.`);
