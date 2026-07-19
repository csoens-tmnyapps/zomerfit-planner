# ZomerFit Planner

Een statische weekplanner voor zomertrainingen. De app kan rechtstreeks op Namecheap shared hosting worden geplaatst.

## Lokaal bekijken

Open `index.html` rechtstreeks in je browser, of start een kleine lokale preview:

```bash
python3 -m http.server 8765
```

Daarna open je `http://127.0.0.1:8765/`.

## Naar Namecheap deployen via GitHub

Deze repo bevat een GitHub Actions-workflow in `.github/workflows/deploy-namecheap.yml`. Elke push naar `main` kan de app uploaden naar je Namecheap hosting via FTP.

Maak in GitHub bij je repo deze secrets aan via `Settings` -> `Secrets and variables` -> `Actions`:

| Secret | Voorbeeld | Betekenis |
| --- | --- | --- |
| `NAMECHEAP_FTP_HOST` | `ftp.jouwdomein.be` | FTP-host van Namecheap |
| `NAMECHEAP_FTP_USERNAME` | `jouwcpaneluser` | FTP- of cPanel-gebruiker |
| `NAMECHEAP_FTP_PASSWORD` | `********` | FTP-wachtwoord |
| `NAMECHEAP_FTP_DIR` | `public_html/` | Doelmap op Namecheap |
| `NAMECHEAP_FTP_PROTOCOL` | `ftp` | Optioneel: `ftp` of `sftp` |
| `NAMECHEAP_DELETE_REMOTE` | `true` | Optioneel: verwijdert remote bestanden die lokaal niet meer bestaan |

Gebruik `public_html/` voor je hoofddomein. Gebruik bijvoorbeeld `public_html/zomerfit-planner/` als je de app in een submap wilt hosten.

## Eerste push naar GitHub

Maak op GitHub een lege repo aan, bijvoorbeeld `zomerfit-planner`. Koppel daarna deze lokale repo:

```bash
git remote add origin git@github.com:JOUW-GEBRUIKER/zomerfit-planner.git
git push -u origin main
```

Na de push draait de workflow automatisch. Je kunt hem ook handmatig starten via `Actions` -> `Deploy ZomerFit Planner to Namecheap` -> `Run workflow`.

## Productienotitie

De app is nu klaar als statische Namecheap-app. Accounts, planning en de verificatiecode worden lokaal in de browser bewaard. Voor echte productieaccounts met serverdatabase, echte e-mailverzending en echte Google/Apple-login is een backend nodig, bijvoorbeeld PHP/MySQL op Namecheap of een aparte auth-service.
