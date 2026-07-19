import { access, readFile } from "node:fs/promises";

const requiredFiles = [
  "index.html",
  "styles.css",
  "app.js",
  ".htaccess",
  "api/auth.php",
  "api/planning.php",
  "api/oauth.php",
  "api/oauth-callback.php",
  "api/bootstrap.php",
  "data/.htaccess"
];

for (const file of requiredFiles) {
  await access(file);
}

const html = await readFile("index.html", "utf8");
const app = await readFile("app.js", "utf8");

if (!html.includes('href="styles.css"')) {
  throw new Error("index.html verwijst niet naar styles.css");
}

if (!html.includes('src="app.js"')) {
  throw new Error("index.html verwijst niet naar app.js");
}

if (!app.includes("zomerfit-planner-state-v1")) {
  throw new Error("app.js mist de opslagconfiguratie");
}

if (!app.includes("auth.php?action=session") || !app.includes("planning.php")) {
  throw new Error("app.js is niet gekoppeld aan de serverauthenticatie");
}

console.log("Deploybestanden zijn in orde.");
