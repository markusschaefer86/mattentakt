# MattenTakt – Ringer-Timer

Schlanker Intervall-Timer fürs Ringen und Bodenkampf. Eine kleine Web-App (PWA), die auf
Android und iPhone läuft, offline funktioniert und ohne App Store installiert werden kann –
mit Einstellungsmenü, fünf Sprachen, frei wählbaren Phasenfarben, Sprachansage in der
gewählten Sprache, eigenen Vorlagen und einer kurzen Hilfe-Animation.

## Funktionen

- **Startseite ohne Scrollen**: Start-Knopf ganz oben, darunter die Vorlagen und die
  einstellbaren Zeiten. Die **Gesamtzeit der Einheit** steht immer direkt unter dem Start.
- **Vorlagen**
  - **Ringen** – 3:00 Belastung, 1:00 Pause, 5 Runden
  - **Bodenkampf** – 0:30 Belastung, 0:30 Pause, 8 Runden
  - **Individuell** – eigene Werte über die +/−-Buttons
  - **Eigene Vorlagen**: aktuelle Werte unter einem Namen speichern, antippen zum Laden,
    × zum Löschen
- **Direkte Eingabe**: Auf eine Zahl tippen und Minuten:Sekunden (z. B. `3:00`) oder
  Sekunden (`180`) eintippen – kein hundertfaches Drücken. Große +/−-Knöpfe für den Rest.
- **Vollbild-Timer** mit Fortschrittsring und **Gesamtzeit-Leiste**: zeigt jederzeit die
  **verstrichene** (von 0 aufwärts) und die **verbleibende** Gesamtzeit (abwärts) sowie den
  Fortschritt der ganzen Einheit. Die große Zeit ist deutlich größer als früher und lässt sich
  unter **Einstellungen → Anzeige → Timer-Anzeige** umstellen: **Minuten & Sekunden** (`03:00`)
  oder **nur Sekunden** (`180`) – die Sekundenanzeige nutzt den Platz im Ring optimal aus und
  wird noch größer dargestellt. Im Querformat liegt der Ring neben Gesamtzeit und Steuerung.
  Phasenfarben: Vorbereitung = gold,
  Belastung = rot, Pause = blau, Ende = violett (alle änderbar).
- **+1 Runde** mitten im Training – die Gesamtzeit wächst automatisch mit.
- **Töne wie auf der Matte**: kräftige Anpfiff-Pfeife bei Start und nach der Pause, laute
  Schlussglocke am Ende der Einheit, kurze Signale bei Phasenwechsel und in den letzten
  Sekunden – bewusst auf hohe Lautstärke ausgelegt.
- **Sprachansage** (standardmäßig **aus**, im Menü einschaltbar): „Vorbereitung“, „Pause“,
  „Runde 2“, „Letzte Runde“, „Los“ und ein 3-2-1-Countdown. Die Ansagen kommen in der
  **eingestellten Sprache**; die **Stimme** ist wählbar (weiblich / männlich / automatisch),
  soweit das Gerät passende Stimmen hat. Ansagen werden nicht mehr hart abgeschnitten,
  sondern starten mit kurzem Abstand zu den Tönen – das vermeidet Ruckeln auf Android.
- **Einstellungen** über das Zahnrad neben dem **?**, gruppiert in:
  - **Ton, Stimme & Sprache**: Signalton, Sprachansage, Vibration, Stimme, Sprache
  - **Anzeige**: Timer-Anzeige (Minuten:Sekunden oder nur Sekunden)
  - **Farben**: Phasenfarben inkl. „Standard“
  - **Vereinslogo**: eigenes Bild wählen oder Standard wiederherstellen
  - **App**: Installieren, Teilen, Version, Spendenhinweis ein/aus
- **Sprachen**: Deutsch (Standard), Englisch, Französisch, Russisch und Afghanisch (Dari).
  Bei Dari dreht sich die Oberfläche automatisch nach rechts-nach-links.
- **Vereinslogo dezent** als großes Wasserzeichen im Hintergrund der Start-/Einstellseite –
  nicht mehr im Timer. Standard ist das RSV-Schonungen-Logo als Beispiel, per Knopf durch ein
  eigenes Bild ersetzbar (wird lokal gespeichert).
- **Unterstützen**: PayPal-Knopf ganz am Ende der Startseite (und damit auch im
  Einstellungs-Menü abschaltbar – standardmäßig sichtbar).
- **Zusammenfassung** am Ende: Runden, Belastungs- und Pausenzeit sowie Gesamtzeit.
- **Hilfe** über den **?**-Knopf (Demo der Farben und des Ablaufs) – öffnet sich nicht
  ungefragt.
- **Bildschirm bleibt an**: Wake Lock API auf Android und ab iOS 18.4; auf älteren iPhones
  bzw. wo die API nicht greift, hält ein stummer Video-Loop den Bildschirm wach.
- Offline nutzbar, keine Werbung, kein Konto, keine Datenübertragung

## Sprachen

| Kürzel | Sprache | Oberfläche | Sprachansage |
| --- | --- | --- | --- |
| `de` | Deutsch (Standard) | links nach rechts | deutsch |
| `en` | English | links nach rechts | englisch |
| `fr` | Français | links nach rechts | französisch |
| `ru` | Русский | links nach rechts | russisch |
| `fa` | دری (Dari) | rechts nach links | Dari/Persisch |

Die Auswahl wird lokal gespeichert und beim nächsten Start wieder verwendet. Die Sprachansage
nutzt automatisch eine Systemstimme der gewählten Sprache; fehlt eine solche Stimme auf dem
Gerät, bleibt die Ansage in dieser Sprache stumm, statt fremdsprachig vorzulesen.

## Lokal starten

Voraussetzung: Python 3 (oder ein anderer statischer Webserver).

```bat
start.cmd
```

oder manuell:

```bat
cd ringer-timer
python -m http.server 8907
```

Danach <http://localhost:8907> öffnen. Über `file://` funktioniert die App auch, aber dann
greifen weder Service Worker noch Installation (PWA braucht HTTP/HTTPS).

## Auf GitHub veröffentlichen (GitHub Pages)

1. Auf <https://github.com/new> ein **öffentliches** Repository anlegen, z. B. `matten-takt`
   (GitHub Pages ist bei privaten Repos in der kostenlosen Variante nicht verfügbar).
2. Den **Inhalt dieses Ordners** (`ringer-timer/`) ins Repository hochladen – also
   `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.json`, `assets/` und
   `icons/` direkt ins Wurzelverzeichnis (per „Add file → Upload files“ oder `git push`).
3. Im Repository: **Settings → Pages** → *Build and deployment* → **Source: Deploy from a
   branch** → Branch **main** / Ordner **/(root)** → **Save**.
4. Nach ein bis zwei Minuten ist die App erreichbar unter
   `https://<dein-name>.github.io/<repo>/`.
5. Diesen Link teilen (z. B. per WhatsApp):
   - **Android:** Link antippen → oben rechts ⋮ → „In Chrome öffnen“ → „App installieren“
     (bzw. der Installationshinweis erscheint automatisch).
   - **iPhone:** Link antippen → Teilen-Symbol → „In Safari öffnen“ → Teilen →
     „Zum Home-Bildschirm“ → „Hinzufügen“.

Danach startet die App im Vollbild ohne Browserleiste und funktioniert offline.
In der App selbst gibt es unter **Einstellungen → App weitergeben** einen Teilen-Knopf
(nur auf der gehosteten HTTPS-Adresse sichtbar).

**Wichtig zum Installieren:** Immer im echten Chrome öffnen. In WhatsApp, Instagram & Co.
läuft ein eingebauter Browser, der keine PWA installieren kann – dort erscheint auch der
Installieren-Knopf nicht. Über die App: **Einstellungen → App → Installieren** (zeigt die
Anleitung, falls Chrome den Installationsdialog nicht von selbst anbietet).
Die Datei heißt bewusst `manifest.json` (nicht `.webmanifest`), weil GitHub Pages JSON
zuverlässig mit dem richtigen Inhaltstyp ausliefert – nur damit erkennt Chrome die App als
installierbar.

**Zum Aktualisieren** die geänderten Dateien ins Repository legen und in `sw.js` die
Cache-Version erhöhen (`matten-takt-v10` → `v11`), damit installierte Geräte das Update laden.
GitHub Pages veröffentlicht automatisch nach jedem Push.

> Alternativ lässt sich auch der Inhalt von `dist/matten-takt-website.zip` hochladen – darin
> liegen `index.html`, `styles.css`, `app.js`, `manifest.json`, `sw.js` sowie `assets/` und
> `icons/` bereits direkt im Wurzelverzeichnis.

## Ohne Hosting weitergeben

`dist/matten-takt.html` ist eine **komplette Einzeldatei** (HTML, CSS, JavaScript, App-Logo
und Vereinslogo eingebettet). Per WhatsApp als Dokument verschicken; der Empfänger öffnet sie
im Browser. Das läuft sofort und offline, ist aber **keine Installation** und auf dem iPhone
in der Datei-Vorschau nur eingeschränkt nutzbar.

## Bedienung

1. Vorlage antippen (Ringen / Bodenkampf / Individuell / eigene) oder Werte mit +/− einstellen.
   Für große Sprünge auf die Zahl tippen und direkt eintippen (`3:00`, `300` oder `180`).
2. Optional: „+ Aktuelle Werte als Vorlage“ → Namen eingeben → speichern.
3. **Start** – nach der Vorbereitung beginnt Runde 1.
4. Während des Trainings: **Pause/Fortsetzen**, **Überspringen**, **+1 Runde**, **Stopp**.
5. Am Ende erscheint die Zusammenfassung „Einheit geschafft“.

Am Desktop: Leertaste = Pause, Pfeil rechts = überspringen, `+` = Runde dazu, Esc = beenden.

## Bauen

```bat
python scripts\build-single.py     # -> dist\matten-takt.html (Einzeldatei)
python scripts\package.py          # -> dist\matten-takt-website.zip (kompletter Ordner)
```

Die ZIP enthält alle Dateien im Wurzelverzeichnis und ist als Backup bzw. für andere
statische Hoster (Cloudflare Pages, Vercel) geeignet. Für GitHub Pages reicht es, die Dateien
direkt hochzuladen.

## Anpassen

| Was | Wo |
| --- | --- |
| App-Name | `index.html` (Titel/Überschrift), `manifest.json` |
| Vorlagen | `app.js`, Konstante `PRESETS`; Buttons in `index.html` |
| Standard-Phasenfarben | `app.js`, Konstante `DEFAULT_COLORS` (in der App änderbar) |
| Texte / Übersetzungen | `app.js`, Wörterbuch `I18N` |
| Größe von Ring und Ziffern | `styles.css`, Variablen `--ring` und `font-size` bei `#timeDisplay` |
| App-Logo (Kopfzeile + Icons) | `assets/app-logo.png` ersetzen oder `scripts/make-app-logo.ps1` anpassen, dann `scripts/make-icons.ps1` |
| Standard-Vereinslogo (Wasserzeichen) | `assets/logo.png` ersetzen |
| Hilfe-Text/Demo-Schritte | `index.html` (Hilfe-Overlay), `app.js` (`HELP_STEPS`) |
| Spenden-Link | `index.html`, Knopf in `#startDonate` |

Nach Änderungen an Dateien, die im Service Worker zwischengespeichert werden, in `sw.js`
die Cache-Version erhöhen (`matten-takt-v10` → `v11`), damit installierte Geräte das Update bekommen.

Das Vereinslogo lässt sich außerdem direkt in der App ändern (Einstellungen → Vereinslogo).
Es wird nur lokal auf dem Gerät gespeichert und auf ca. 640 px verkleinert.

## Bekannte Grenzen (bewusst schlank gehalten)

- **iPhone**: kein Vibrations-API im Browser – Vibration wird dort automatisch ausgeblendet.
  Die App setzt den Audio-Modus auf Wiedergabe, damit die Töne auch bei stummgeschaltetem
  Klingelton laut über den Lautsprecher kommen; die Sprachansage nutzt die Systemstimmen.
  Die Gerätelautstärke (Medienlautstärke) sollte natürlich aufgedreht sein.
- **Fehlende Stimme**: Hat das Gerät keine Stimme für die gewählte Sprache, bleibt die
  Ansage in dieser Sprache stumm (der Timer und alle Töne laufen normal weiter).
- **Bildschirm sperren** pausiert die Timer-JavaScript-Ausführung. Die App hält den Bildschirm
  deshalb wach: nativ per Wake Lock (Android, iOS ab 18.4) und auf älteren iPhones per
  stummem Video-Loop; bei gesperrtem Bildschirm läuft die Zeit beim Zurückkehren korrekt
  weiter, Signaltöne/Ansagen in der Zwischenzeit entfallen aber.
- **Installation am iPhone** nur über Safari (Chrome/Firefox auf iOS können keine PWA installieren).
- Das in der App geänderte Vereinslogo erscheint **nicht** auf dem Launcher-Symbol; das
  Launcher-Symbol zeigt das App-Logo (dafür `scripts/make-icons.ps1` ausführen).
- Kein Hintergrund-Dienst, keine Benachrichtigungen, keine Cloud, keine Statistiken.

## Dateien

```
ringer-timer/
├─ index.html            Aufbau der App (Startseite, Timer, Einstellungen, Hilfe)
├─ styles.css            Aussehen inkl. Vollbild-Phasenfarben und Wasserzeichen
├─ app.js                Timer, Ton, Sprachansage, Sprachen, Farben, Vorlagen, Logo
├─ manifest.json  App-Name, Icons, Vollbild-Modus
├─ sw.js                 Offline-Cache (Version matten-takt-v10)
├─ assets/
│  ├─ app-logo.png       App-Logo (Kopfzeile, Grundlage für Icons)
│  └─ logo.png           Standard-Vereinslogo (Wasserzeichen)
├─ icons/                App-Icons (Ring + M)
├─ scripts/
│  ├─ build-single.py    Einzeldatei bauen
│  ├─ package.py         Hosting-ZIP bauen
│  ├─ make-app-logo.ps1  App-Logo zeichnen
│  └─ make-icons.ps1     Icons erzeugen
├─ dist/
│  ├─ matten-takt.html   Einzeldatei zum Weitergeben
│  └─ matten-takt-website.zip
├─ start.cmd             lokaler Testserver
└─ README.md
```
