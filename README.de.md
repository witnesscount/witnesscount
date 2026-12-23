# WitnessCount — Wahlen auf Papier mit einer unabhängigen verschlüsselten Aufzeichnung

*Hauptsprache des Projekts ist Englisch: [English](README.md) · [Русский](README.ru.md). Diese Übersetzung wurde mit Hilfe von KI erstellt und noch nicht von einer Muttersprachlerin oder einem Muttersprachler geprüft; im Zweifel gilt die englische Fassung.*

**WitnessCount** ist ein offenes Konzept für überprüfbare Wahlen und Abstimmungen auf jeder Ebene, von einer Hochschule oder einem Verein bis zur nationalen Wahl, und für jedes Land. Es soll das Vertrauen in Ergebnisse überall stärken, auch in gefestigten Demokratien, in denen Ergebnisse ebenfalls angefochten werden.

Die Idee in einem Satz: **Der von Hand angekreuzte Stimmzettel und die öffentliche Handauszählung bleiben das rechtlich maßgebliche Ergebnis; hinzu kommt eine unabhängige verschlüsselte Kopie jeder Stimme, die niemand unbemerkt verändern und die jede und jeder mit eigener Software prüfen kann.** In jedem Wahllokal sind per Los bestimmte Bürgerinnen und Bürger als Zeugen anwesend, und jede Unterbrechung oder Weigerung, Daten zu veröffentlichen, löst eine vorab festgelegte öffentliche Folge aus.

**Was es ist und was nicht.** WitnessCount ist kein neues kryptographisches Wahlsystem und keine Konkurrenz zu bestehenden. Es ist ein offenes Regelwerk in drei Schichten: (1) **Paper+**, Regeln ohne neue Geräte, in denen das meiste Neue dieses Projekts liegt; (2) **fertige quelloffene Werkzeuge** für die verschlüsselte Aufzeichnung, das Scannen und die Prüfung (ElectionGuard, VotingWorks VxSuite, Arlo); (3) **eine vorgeschlagene Ergänzung zu ElectionGuard**, ein zweites Gerät eines anderen Herstellers (DP-1b), das gesondert geprüft werden soll.

> **Status — bitte lesen.** Dies ist ein **Konzept und ein Lehrdemonstrator**, kein Produkt. Es wurde nie bei einer echten Wahl eingesetzt. Die Materialien wurden von den Projektverantwortlichen **mit Hilfe eines KI-Systems (Claude, Anthropic)** erstellt, das auch die Rolle der Prüfgruppe und der Angreifer in drei Angriffsrunden übernahm. **Noch keine menschliche Fachperson hat diese Arbeit geprüft.** Wir veröffentlichen sie, um unabhängige Prüfung zu erhalten. Siehe [AI_STATEMENT.md](AI_STATEMENT.md) und den Abschnitt „Was nicht geprüft ist“ in jedem Dokument.

## Inhalt

| Pfad | Was es ist | Für wen |
|---|---|---|
| [`docs/en/core.md`](docs/en/core.md) | Der Kern auf etwa 10 Seiten (Englisch): drei Schichten, die Paper+-Regeln, die wichtigsten Auslöser, was wir übernehmen und was wir selbst schreiben | Alle mit wenig Zeit |
| [`docs/de/erklaerung.md`](docs/de/erklaerung.md) | Allgemeinverständliche Erklärung auf etwa acht Seiten (auch [Englisch](docs/en/explainer.md), [Russisch](docs/ru/obyasnenie.md)) | Alle |
| [`docs/en/white-paper.md`](docs/en/white-paper.md) | White Paper (Englisch): Architektur, Bedrohungsmodell, Einführungswege, Kosten, Vergleich, was nicht geprüft ist | Wahlpraxis, Forschung, Wahlbeobachtung |
| [`docs/en/dp1b-technical-note.md`](docs/en/dp1b-technical-note.md) | Technische Notiz zum Protokoll DP-1b (Englisch) mit Beweisen, Status und Fragen an Gutachter | Kryptographie |
| [`docs/en/dp1b-short-note.md`](docs/en/dp1b-short-note.md) | Kurzfassung der DP-1b-Notiz (Englisch, etwa 7 Seiten) | Kryptographie |
| [`demo/demo.html`](demo/demo.html) | Lehrdemonstrator (Oberfläche Englisch): ein Wahllokal in einer Webseite, ohne Server und Internet, mit Angriffslabor | Alle |
| [`demo/verify.py`](demo/verify.py) | Unabhängiger zweiter Prüfer der Wahlaufzeichnung (nur Python-Standardbibliothek) | Technisch Interessierte |
| [`models/`](models/) | Maschinelle Prüfungen von DP-1/DP-1b | Kryptographie |
| [`REVIEW_LOG.md`](REVIEW_LOG.md) | Öffentliche Tabelle „Kommentar → Antwort → Änderung“ | Alle |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Wie man kommentiert | Alle |

## In fünf Minuten ausprobieren

1. Repository herunterladen (grüne Schaltfläche „Code“ → „Download ZIP“) und entpacken.
2. `demo/demo.html` in einem aktuellen Browser öffnen. Keine Installation, kein Internet nötig.
3. Den Reiter „Leaflet“ lesen, dann „7. Attack lab“ öffnen, „Create a teaching election“ drücken und einen Angriff starten — man sieht, welche Prüfung ihn erkennt.

**Unabhängige Prüfung mit Python** (Python 3.8 oder neuer, keine Installation):

```
cd demo
python3 verify.py example-election-record.json
```

Erwartete letzte Zeile: `Result: EVERYTHING MATCHES (26 checks, …)`. Dauer etwa 30–60 Sekunden. Unter Windows: `py verify.py example-election-record.json`.

## Kommentieren

Ein Issue mit der Vorlage „Review comment“ eröffnen oder [CONTRIBUTING.md](CONTRIBUTING.md) lesen — dort gibt es auch einen Weg ohne GitHub-Konto. Kommentare auf Deutsch sind willkommen. Jeder inhaltliche Kommentar erhält eine öffentliche Antwort in [REVIEW_LOG.md](REVIEW_LOG.md).

## Grundsätze

- **Universell und neutral.** Ein Werkzeug für jedes Land und jede Ebene, kein Projekt über oder gegen einen Staat. Bedrohungen werden als Mechanismen und allgemeine Gegner beschrieben.
- **Ehrliche Garantien.** Wir nennen Fälschung nicht „unmöglich“, wenn es nicht bewiesen werden kann; jede Zusage nennt ihre Stufe: „wird mit Wahrscheinlichkeit p erkannt“, „erfordert Absprache von N unabhängigen Parteien“ oder „nur Institutionen schützen“.
- **Keine Wundertechnik.** Weder Blockchain noch KI bei der Auszählung.
- **Das Papier entscheidet.** Versagt die Kryptographie, ist die Wahl nicht verloren.

## Name

„WitnessCount“ ist der Name des Projekts, neutral und international gewählt.

## Lizenzen

- Dokumente und Texte: [CC BY 4.0](LICENSE-docs-CC-BY-4.0.txt).
- Code: [Apache License 2.0](LICENSE).
