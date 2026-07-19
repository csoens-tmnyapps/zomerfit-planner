import { mkdir, writeFile } from "node:fs/promises";

const keys = {
  APP_URL: "app_url",
  MAIL_FROM: "mail_from",
  GOOGLE_CLIENT_ID: "google_client_id",
  GOOGLE_CLIENT_SECRET: "google_client_secret",
  APPLE_CLIENT_ID: "apple_client_id",
  APPLE_TEAM_ID: "apple_team_id",
  APPLE_KEY_ID: "apple_key_id",
  APPLE_PRIVATE_KEY: "apple_private_key",
  APPLE_CLIENT_SECRET: "apple_client_secret"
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

