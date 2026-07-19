import { mkdir, writeFile } from "node:fs/promises";

const keys = {
  APP_URL: "app_url",
  MAIL_FROM: "mail_from"
};

function phpString(value) {
  return `'${String(value || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

const lines = ["<?php", "", "return ["];
for (const [envKey, configKey] of Object.entries(keys)) {
  lines.push(`    '${configKey}' => ${phpString(process.env[envKey] || "")},`);
}
lines.push("];", "");

await mkdir("api", { recursive: true });
await writeFile("api/config.generated.php", lines.join("\n"));
console.log("Runtimeconfiguratie gemaakt.");
