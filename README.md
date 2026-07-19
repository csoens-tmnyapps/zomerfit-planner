# ZomerFit Planner

Een weekplanner voor zomertrainingen, klaar voor Namecheap shared hosting.

De app heeft nu echte serverlogin via PHP:

- username/password registratie
- verificatiecode via e-mail
- sessies via servercookies
- planning per gebruiker op de server
- Google OAuth
- Apple Sign in

## Lokaal bekijken

Open `index.html` rechtstreeks in je browser, of start een kleine lokale preview:

```bash
python3 -m http.server 8765
```

Zonder PHP draait de app lokaal met fallback-opslag in je browser. Op Namecheap gebruikt hij automatisch de PHP-backend in `api/`.

## Deploy naar Namecheap

Deze repo bevat een GitHub Actions-workflow in `.github/workflows/deploy-namecheap.yml`. Elke push naar `main` uploadt de app via FTP.

GitHub secrets voor FTP:

| Secret | Voorbeeld | Betekenis |
| --- | --- | --- |
| `NAMECHEAP_FTP_HOST` | `ftp.toomanyapps.store` | FTP-host |
| `NAMECHEAP_FTP_USERNAME` | `deploy@toomanyapps.store` | FTP-gebruiker |
| `NAMECHEAP_FTP_PASSWORD` | `********` | FTP-wachtwoord |
| `NAMECHEAP_FTP_DIR` | `.` | Doelmap binnen de FTP-account |
| `NAMECHEAP_FTP_PROTOCOL` | `ftp` | Optioneel: `ftp` of `sftp` |
| `NAMECHEAP_DELETE_REMOTE` | `false` | Aanbevolen: `false`, zodat serverdata blijft staan |

Voor jouw setup is de FTP-account best rechtstreeks gekoppeld aan:

```text
public_html/zomerfit-planner
```

Dan gebruik je:

```text
NAMECHEAP_FTP_DIR=.
```

## Serverconfig

GitHub Actions maakt tijdens deploy automatisch `api/config.generated.php` uit secrets. Zet deze secrets in GitHub:

| Secret | Voorbeeld |
| --- | --- |
| `APP_URL` | `https://www.toomanyapps.store/zomerfit-planner` |
| `MAIL_FROM` | `ZomerFit Planner <no-reply@toomanyapps.store>` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `APPLE_CLIENT_ID` | Apple Services ID |
| `APPLE_TEAM_ID` | Apple Developer Team ID |
| `APPLE_KEY_ID` | Apple private key ID |
| `APPLE_PRIVATE_KEY` | Apple `.p8` private key |
| `APPLE_CLIENT_SECRET` | Optioneel, als je zelf een Apple client secret maakt |

`APP_URL` mag geen slash achteraan hebben.

## E-mailcode

Maak in cPanel bij voorkeur een mailbox of forwarder aan, bijvoorbeeld:

```text
no-reply@toomanyapps.store
```

Gebruik daarna:

```text
MAIL_FROM=ZomerFit Planner <no-reply@toomanyapps.store>
```

Als mail niet aankomt, controleer spam en of je domeinmail correct ingesteld staat.

## Google login

Maak in Google Cloud Console een OAuth Client aan voor een webapp.

Authorized redirect URI:

```text
https://www.toomanyapps.store/zomerfit-planner/api/oauth-callback.php
```

Zet daarna `GOOGLE_CLIENT_ID` en `GOOGLE_CLIENT_SECRET` in GitHub secrets.

## Apple login

Apple Sign in vereist een Apple Developer account.

Gebruik als redirect URL:

```text
https://www.toomanyapps.store/zomerfit-planner/api/oauth-callback.php
```

Zet daarna minstens:

```text
APPLE_CLIENT_ID
APPLE_TEAM_ID
APPLE_KEY_ID
APPLE_PRIVATE_KEY
```

Als je zelf een Apple client secret genereert, kun je ook alleen `APPLE_CLIENT_SECRET` naast `APPLE_CLIENT_ID` zetten.

## Eerste push naar GitHub

```bash
git remote add origin git@github.com:JOUW-GEBRUIKER/zomerfit-planner.git
git push -u origin main
```

Daarna draait de workflow automatisch. Je kunt hem ook handmatig starten via `Actions` -> `Deploy ZomerFit Planner to Namecheap` -> `Run workflow`.

## Serverdata

Gebruikers, verificatiecodes en planningen worden opgeslagen in:

```text
data/
```

Die map is met `.htaccess` afgeschermd voor bezoekers. Zet `NAMECHEAP_DELETE_REMOTE` niet op `true`, tenzij je zeker weet dat je serverdata niet verwijderd wordt.
