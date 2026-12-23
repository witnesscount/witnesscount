---
title: "Wahlen, die man selbst überprüfen kann — eine kurze Erklärung"
subtitle: "Projekt WitnessCount, Version 1.0 (Dezember 2026)"
---

# Wahlen, die man selbst überprüfen kann

*Eine kurze Erklärung der Idee von WitnessCount. Version 1.0, Dezember 2026. Lizenz CC BY 4.0. Übersetzung aus dem Englischen mit Hilfe von KI; eine Durchsicht durch Muttersprachler steht noch aus.*

> **Bitte beachten.** Es handelt sich um die Idee eines Wahlsystems, nicht um ein eingesetztes System. Es wurde noch bei keiner echten Wahl verwendet, und noch kein unabhängiger Fachmann hat es geprüft. Die Texte wurden von den Autorinnen und Autoren des Projekts mit Hilfe eines KI-Systems (Claude) erstellt. Wir veröffentlichen sie, um Kritik zu sammeln. Was noch nicht geprüft ist, steht am Ende.

## Wozu das Ganze?

Nach fast jeder knappen Wahl sagt jemand: „Das Ergebnis stimmt nicht.“ Manchmal zu Recht, manchmal nicht. Das Problem: Die unterlegene Seite hat oft keine eigenen Beweise. Sie muss denen vertrauen, die die Wahl organisiert haben — und diese können zugleich Mitbewerber sein.

Das gibt es überall: in alten Demokratien nach einem knappen Rennen, in Ländern mit ihrer ersten freien Wahl und dort, wo die Regierung die Wahl selbst durchführt. Die üblichen Wege des Betrugs sind bekannt: zusätzliche Stimmzettel in die Urne stecken, Zahlen auf dem Weg vom Wahllokal zur Zentrale ändern, hinter verschlossenen Türen auszählen, Druck auf Wählerinnen und Wähler ausüben.

Unsere Idee ist einfach: **Unabhängige Menschen erhalten Beweise, die sie selbst in der Hand haben**, sodass jeder das Ergebnis prüfen kann, ohne den Veranstaltern vertrauen zu müssen. Im Folgenden zeigen wir zuerst, wie Wahlen heute ablaufen und wo jede Methode eine Lücke hat, und dann, was wir übernommen und was wir ergänzt haben.

## Wie Wahlen heute ablaufen und wo jede Methode eine Lücke hat

Es gibt fünf Hauptwege, eine Wahl durchzuführen und auszuzählen. Jeder löst einen Teil des Problems, und bei jedem bleibt eine Lücke.

1. **Papierstimmzettel, öffentlich von Hand ausgezählt** (zum Beispiel Deutschland und Taiwan). Das versteht jeder, und es gibt immer etwas, das man nachzählen kann. Die Schwachstelle liegt *nach* der Auszählung: Die Zahlen wandern durch eine Kette von Wahlausschüssen nach oben, und eine eigene Kopie haben nur diejenigen, die im jeweiligen Wahllokal waren. Keine Partei kann Beobachter in Zehntausende Wahllokale schicken. In Kenia hob das Oberste Gericht 2017 eine Präsidentschaftswahl auf, unter anderem weil Ergebnisse verkündet wurden, bevor alle Formulare der Wahllokale vorlagen.
2. **Wahlmaschinen** (zum Beispiel Brasilien und Indien). Sie sind schnell, aber man muss dem Programm vertrauen. In Brasilien focht die unterlegene Seite 2022 die Ergebnisse von rund 280.000 Maschinen an. Das Gericht wies die Anfechtung zurück, doch der Streit um das Vertrauen blieb, weil es keine unabhängigen Beweise gab, die beide Seiten anerkannten. Indien druckt zu jeder Stimme einen Papierbeleg, prüft aber nach einem Gerichtsbeschluss nur die Belege von fünf Maschinen pro Wahlkreisabschnitt.
3. **Papierstimmzettel, die ein Scanner liest, plus eine statistische Stichprobe des Papiers** („risikobegrenzende Prüfung“, in mehreren US-Bundesstaaten). Damit wird eine falsch zählende Maschine zuverlässig erkannt. Die Prüfung führt aber der Wahlveranstalter selbst durch. Ist der Veranstalter das Problem, hilft sie nicht, und die Wählerin kann nicht sehen, dass gerade ihr Stimmzettel gezählt wurde.
4. **Internetwahl** (Estland für alle Wählenden, die Schweiz nur mit strengen Grenzen). Sie ist bequem, besonders für Menschen im Ausland. Aber es gibt kein Papier zum Nachzählen, niemand sieht, ob jemand zu Hause unter Druck gesetzt wurde, und man muss dem eigenen Computer und den Servern vertrauen. In Estland prüft etwa eine von zehn Personen, die online wählen, ihre Stimme. In Basel (Schweiz) konnten im März 2026 2.048 elektronische Stimmen nicht entschlüsselt werden, weil mit den Schlüsselträgern falsch umgegangen worden war.
5. **Kryptographische, „Ende-zu-Ende überprüfbare“ Systeme** (ElectionGuard in Preston, Idaho, 2022; Scantegrity bei Kommunalwahlen in den USA; vVote im Bundesstaat Victoria, Australien). Jeder kann die Mathematik des Ergebnisses mit eigener Software nachprüfen. Ihre große Stärke: Sie wurden **bereits bei echten Wahlen eingesetzt**, allein ElectionGuard seit 2020 etwa achtmal. Ihre bisherigen Grenzen: Die größte dieser Wahlen mit veröffentlichten Zahlen hatte rund 1.500 Wählende, nur wenige Prozent prüfen ihren Code, und das einzelne Gerät, das den Stimmzettel verschlüsselt, sieht die Stimme — eine versteckte Hintertür könnte sie über die veröffentlichten Daten verraten (das schreiben die Entwickler von ElectionGuard selbst). Unser Vorschlag wurde dagegen **noch nie** praktisch eingesetzt.

## Was wir übernommen und was wir ergänzt haben

Wir haben keine neue Art von Wahl erfunden. Wir haben Verfahren übernommen, die sich schon irgendwo bewährt haben, und sie so kombiniert, dass jedes eine Schwäche eines anderen ausgleicht.

| Aus der Praxis übernommen | Wo es funktioniert | Was es bringt |
|---|---|---|
| Von Hand angekreuzter Papierstimmzettel, öffentliche Handauszählung | Deutschland, Taiwan und viele andere | Für alle verständlich; es gibt immer Papier zum Nachzählen |
| Per Los bestimmte Bürgerinnen und Bürger | Wahlvorstände werden in Spanien und Mexiko ausgelost | Menschen, die weder vom Veranstalter noch von Parteien abhängen |
| Unabhängige Kopien jeder Ergebnisniederschrift | Indonesien (KawalPemilu), Venezuela 2024, Kenia 2022 | Beweise, die der Veranstalter nachträglich nicht ändern kann |
| Statistische Prüfung des Papiers | Mehrere US-Bundesstaaten | Eine falsche Maschinenzählung wird mit bekannter Wahrscheinlichkeit erkannt |
| Verschlüsselte, öffentlich überprüfbare Kopie jeder Stimme | ElectionGuard (seit 2020 bei echten Wahlen eingesetzt) und ähnliche Systeme | Jeder kann das Ergebnis mit eigener Software nachprüfen |
| Fertige quelloffene Werkzeuge zum Scannen und Prüfen | Scanner von VotingWorks (2026 in den USA zertifiziert), Prüfsoftware Arlo (in sieben US-Bundesstaaten eingesetzt) | Geräte und Software müssen nicht neu entwickelt werden |

**Die Kryptographie würden wir nicht selbst schreiben.** Die verschlüsselte Aufzeichnung nutzt das offene Werkzeug ElectionGuard so, wie es ist. Wo es fertige Werkzeuge gibt, verwenden wir sie.

Was wir selbst ergänzt haben (Vorschläge, in der Praxis noch nicht erprobt). Jede Idee für sich ist irgendwo bekannt; neu ist, wie sie zu einem Regelwerk zusammengesetzt sind:

- **Vorab festgelegte Regeln.** Stimmen Zahlen nicht überein, werden Daten nicht rechtzeitig veröffentlicht oder weigert sich jemand zu handeln, folgen automatisch Nachzählung, Prüfung oder öffentliche Warnung — mit benannter Stelle und Frist, nicht nach jemandes Ermessen. Bestehende Systeme überlassen das dem Veranstalter, der die Prüfungen auch einschränken kann.
- **Ungeprüfte Stimmen werden offen ausgewiesen.** Stimmen aus Wahllokalen ohne unabhängige Zeugen und Stimmzettel über der von Zeugen gezählten Wahlbeteiligung werden als Zahl neben dem Abstand zwischen den Kandidaten veröffentlicht.
- **Ausgeloste Zeugen, eine oder einer davon aus einem anderen Bezirk**, mit eigener Zählung der Wahlbeteiligung und einer beglaubigten Kopie der Ergebnisniederschrift.
- **Das Papier entscheidet.** Die verschlüsselte Kopie ist eine zweite, unabhängige Kontrolle. Fällt sie aus, ist die Wahl trotzdem gültig.
- **Eine mögliche Ergänzung zu ElectionGuard: ein zweites Gerät eines anderen Herstellers** (Protokoll DP-1b). Es leistet eine bestimmte Sache: Das verschlüsselnde Gerät kann die Stimme nicht mehr in den veröffentlichten Daten verstecken. Es verhindert **nicht**, dass dieses Gerät die Stimme sieht oder speichert; dagegen helfen physische Regeln für die Geräte. Noch nicht von unabhängigen Kryptographen geprüft.

## Wogegen es besser schützt — unsere Einschätzung

Das ist unsere Einschätzung, kein gemessenes Ergebnis: Das System wurde noch bei keiner echten Wahl eingesetzt.

| Risiko | Papier, Handauszählung | Wahlmaschinen | Internetwahl | Papier + verschlüsselte Aufzeichnung (ElectionGuard u. ä.) | Dieser Vorschlag |
|---|---|---|---|---|---|
| Zusätzliche Stimmzettel in der Urne | Nur sichtbar, wo jemand beobachtet | Nur sichtbar, wo jemand beobachtet | Anderes Risiko: Stimmen im Namen anderer | Nur sichtbar, wo jemand beobachtet | Ausgeloste Zeugen zählen, wer gekommen ist; die Differenz wird veröffentlicht und neben den Abstand zwischen den Kandidaten gestellt, wenn die Zählungen beider Zeugen sie zeigen (zeigt sie nur eine, nach einer Prüfung des Wahllokals) |
| Eine Person wählt mehrmals oder im Namen anderer (Mehrfachwahl, „Karussell“, Kettenwahl) | Hängt von Ausweiskontrolle und Vermerken im Wählerverzeichnis ab | Wie bei Papier | Andere Form: jemand nutzt die Zugangsdaten einer anderen Person | Wie bei Papier: Verschlüsselung sieht nicht, wer wählt | Ein Eintrag pro Person; jede Ausgabe eines Stimmzettels wird vermerkt, auch Brief- und vorzeitige Wahl; nach der Wahl werden die Vermerke aller Wahllokale abgeglichen; jede Person kann selbst prüfen, ob sie als Wählende vermerkt ist; nummerierte Abrisse stoppen die Kettenwahl. Wer bezahlt oder gezwungen wird und selbst kommt, wird nicht erkannt |
| Zahlen auf dem Weg nach oben geändert | Nur erkannt, wo jemand eine Kopie hat | Hängt vom Vertrauen in Programme und Veranstalter ab | Hängt vom Vertrauen in die Server ab | Erkannt, wenn unabhängige Stellen Kopien der Aufzeichnung halten | Zeugenkopien in unabhängigen Spiegeln plus verschlüsselte Aufzeichnung: fast sicher erkannt |
| Eine Maschine zählt falsch | — | Ohne Papier schwer erkennbar | Schwer erkennbar | Erkannt durch Testanfragen der Wählenden und, wo durchgeführt, eine Papierprüfung | Statistische Prüfung des Papiers (falsches Ergebnis wird mit mindestens 95 % Wahrscheinlichkeit erkannt) |
| Wahlgeheimnis | Gut | Gut | Schwächer (Heimcomputer, Server) | Gut; aber das einzige verschlüsselnde Gerät könnte die Stimme in veröffentlichten Daten verstecken | Gut; eine Stimme offenzulegen erfordert eine Absprache von 7 der 11 unabhängigen Schlüsselhalter; ein zweites Gerät verhindert das Verstecken in veröffentlichten Daten (noch nicht geprüft) |
| Druck auf Wählende zu Hause | Gering (Wahlkabine) | Gering (Wahlkabine) | Hoch | Gering (Wahlkabine) | Gering (Wahlkabine), wie bei Papier |
| Technischer Ausfall | Papier bleibt | Stimmen können verloren gehen | Stimmen können verloren gehen (Basel 2026) | Papier bleibt | Papier bleibt |
| Wer das Ergebnis prüfen kann | Wer anwesend war | Fast niemand | Die Wählerin, teilweise | Jeder kann die Summe nachrechnen | Jeder, mit Beweisen in eigener Hand |
| Praktischer Einsatz | Sehr verbreitet | Verbreitet | Estland, Schweiz und andere | Mehrere kleine Wahlen seit 2020 (bis etwa 1.500 Wählende) | **Noch keiner** |

## So funktioniert es — in vier Gedanken

**1. Papier entscheidet.** Sie wählen so, wie Sie es kennen: mit einem Stift auf einem Stimmzettel aus Papier. Nach Schließung des Wahllokals werden die Stimmzettel öffentlich von Hand ausgezählt. Jeder darf zusehen. Das amtliche Ergebnis ist die Summe dieser Handauszählungen.

**2. Bürgerinnen und Bürger als Zeugen.** Für jedes Wahllokal werden zwei Bürger (und zwei Stellvertreter) per Los bestimmt, ähnlich wie Schöffen. Für einen Tag und gegen Bezahlung beobachten sie das Wahllokal, zählen, wie viele Menschen wählen, und erhalten eine unterschriebene Kopie der Ergebnisniederschrift. Sie fotografieren sie und senden das Foto an mindestens zwei unabhängige Websites („Spiegel“), die von verschiedenen Organisationen betrieben werden — Hochschulen, Beobachtergruppen, Parteien oder einfach interessierte Bürger. Weichen die amtlichen Zahlen später von der Kopie eines Zeugen ab, wird das Wahllokal automatisch als „ungeklärt“ markiert, bis die Stimmzettel selbst öffentlich nachgezählt sind.

**3. Eine zweite, verschlossene Kopie jeder Stimme.** Im Wahllokal läuft Ihr Stimmzettel durch ein kleines Gerät aus zwei Teilen von zwei verschiedenen Herstellern. Die Verschlüsselung selbst ist nicht unsere Erfindung: Sie folgt ElectionGuard, einem offenen Werkzeug, das bereits bei echten Wahlen eingesetzt wurde. Das zweite Gerät ist unsere vorgeschlagene Ergänzung. Es liest den Stimmzettel und erstellt eine **verschlüsselte** Kopie — einen Datensatz, der Ihre Wahl verbirgt, sich aber trotzdem mit allen anderen zusammenzählen lässt. Alle verschlüsselten Datensätze werden veröffentlicht. Niemand, auch nicht der Veranstalter, kann sie unbemerkt ändern, weil viele unabhängige Spiegel Kopien aufbewahren. Der Schlüssel zum Öffnen der **Summe** (niemals einer einzelnen Stimme) ist auf elf verschiedene Inhaber verteilt — zum Beispiel Parteien, Hochschulen, Beobachtergruppen und zwei ausgeloste Bürger. Sieben von ihnen müssen zusammenwirken, um die Summe zu öffnen.

**4. Drei Zahlen, die übereinstimmen müssen.** Für jedes Wahllokal werden drei Zahlen veröffentlicht: die Handauszählung (H), die Zählung des Scanners (S) und die Summe aus den verschlüsselten Datensätzen (C). Stimmen sie nicht überein, greifen vorab festgelegte Regeln automatisch: eine Nachzählung, eine größere Prüfung oder eine öffentliche Warnung. Außerdem wird nach jeder Wahl eine Zufallsstichprobe der Papierstimmzettel nach einem statistisch belastbaren Verfahren geprüft („risikobegrenzende Prüfung“, englisch *risk-limiting audit*).

**Wenn etwas ausfällt** — ein Schlüssel geht verloren oder ein Programm hat einen Fehler —, ist die Wahl **nicht** verloren: Die Papierauszählung gilt weiter.

## Beispiel: Maria wählt

Maria geht in ihr Wahllokal. Sie zeigt ihren Ausweis und erhält einen Stimmzettel. In der Kabine kreuzt sie mit dem Stift an. Dann geht sie zur Scannerkabine und steckt den Stimmzettel in das Gerät. Der Bildschirm zeigt, wie das Gerät ihre Wahl gelesen hat.

- Meint sie, das Gerät habe falsch gelesen — oder möchte sie es einfach testen —, kann sie „Prüfen“ drücken. Das Gerät zeigt dann, wie es ihren Stimmzettel verschlüsselt hat; dieser Stimmzettel wird ungültig gemacht, und sie wählt erneut. Solche zufälligen Tests zeigen, ob das Gerät ehrlich arbeitet.
- Ist alles richtig, drückt sie „Abgeben“. Sie kann einen kurzen Code auf einem Zettel mitnehmen. Der Code zeigt **nicht**, wen sie gewählt hat. Zu Hause kann sie ihren Code auf der öffentlichen Website finden und sehen, dass ihr Stimmzettel enthalten ist.

Am Abend kann Maria die öffentliche Auszählung beobachten, sich das Foto der Ergebnisniederschrift ansehen, das die Zeugen an die Spiegel gesendet haben, und die drei Zahlen ihres Wahllokals vergleichen. Dafür braucht sie kein Fachwissen.

Ahmed, ein Student, der einen kurzen zwölfstündigen Kurs besucht hat, kann mehr: die Zahlen Hunderter Wahllokale vergleichen und prüfen, ob automatische Warnungen ausgelöst wurden. Fachleute an einer Hochschule können ihr eigenes Programm laufen lassen und jeden mathematischen Nachweis im Datensatz nachprüfen.

## Was das System NICHT verspricht

- Es macht Betrug **nicht** unmöglich. Es macht viele Arten von Betrug **sichtbar, messbar und einem Verantwortlichen zuordenbar**. Wie stark jeder Schutz ist, sagen wir jeweils gesondert: „wird mit Wahrscheinlichkeit X entdeckt“ oder „lässt sich nur verbergen, wenn N unabhängige Beteiligte zusammenarbeiten“.
- Es schützt **nicht** vor Stimmenkauf oder Druck **außerhalb** der Wahlkabine. Wer bezahlt oder gezwungen wurde und selbst mit dem eigenen Ausweis wählen geht, sieht aus wie alle anderen.
- Es verhindert **keine** fiktiven Wähler, die vor der Veröffentlichung des Wählerverzeichnisses eingetragen wurden — es macht sie nur leichter auffindbar.
- Es zwingt **kein** Gericht und keine Wahlbehörde, nach den Beweisen zu handeln. Das hängt von Institutionen ab, nicht von Technik.
- Es nutzt **weder** Blockchain **noch** künstliche Intelligenz zum Zählen. Eine einfache Kette digitaler Fingerabdrücke und viele unabhängige Kopien genügen, damit Veränderungen auffallen.

## Zwei Geschwindigkeiten

Nicht jedes Land kann schnell neue Geräte anschaffen. Deshalb gibt es eine Mindestversion namens **„Paper+“**: öffentliche Auszählung, ausgeloste Zeugen, Kopien und Fotos der Ergebnisniederschrift in unabhängigen Spiegeln, Veröffentlichung der Daten jedes Wahllokals innerhalb von 24 Stunden, eine statistische Papierprüfung und automatische Warnungen. Dafür sind **keine neuen Geräte** nötig, und sie ist der Kern des Vorschlags: Das meiste, was an diesem Projekt neu ist, steckt in diesen Regeln. Die verschlüsselte zweite Kopie kann später Schritt für Schritt mit fertigen offenen Werkzeugen hinzukommen: zuerst in Hochschulen und Vereinen, dann in Gemeinden, dann bei größeren Wahlen.

Einen Teil von Paper+ können Bürgerinnen und Bürger auch **ohne** Zustimmung des Veranstalters umsetzen: Ergebnisniederschriften in unabhängige Spiegel fotografieren (wie KawalPemilu in Indonesien), die Wahlbeteiligung von außen zählen und veröffentlichte Zahlen mit diesen Kopien vergleichen. Diese „bürgergetragene“ Variante gibt weniger Sicherheit, funktioniert aber auch dort, wo die Behörden nicht überprüft werden wollen.

## Was noch nicht geprüft ist

- Der kryptografische Teil, insbesondere das Protokoll zwischen den beiden Geräten (DP-1b genannt), wurde **nicht** von einer unabhängigen Kryptografin oder einem unabhängigen Kryptografen geprüft. Unsere eigene Prüfung hat einen schweren Fehler gefunden und behoben.
- Der vollständige Entwurf setzt zwei unabhängige Gerätehersteller voraus. In der Praxis gibt es nur wenige zertifizierte Anbieter, und die Erfahrung in der Schweiz zeigt, dass „unabhängige“ Komponenten am Ende gemeinsame Software und Lieferanten nutzen können. Wir behandeln das als Ziel und halten einen Ausweichweg bereit, der ohne das zweite Gerät auskommt.
- Wir haben das System **nicht** mit echten Wählerinnen und Wählern getestet. Wir wissen noch nicht, wie viele Menschen ihren Code prüfen würden und wie gut sie ihn verstehen.
- Alle Kosten und Zeitpläne sind Schätzungen ohne echte Preisangebote.
- Die rechtlichen Vorschläge wurden von keinen Juristinnen und Juristen eines bestimmten Landes geprüft.

## Wie Sie helfen können

Lesen Sie, probieren Sie die Demo im Browser aus und sagen Sie uns, was falsch ist. Jede Anmerkung erhält eine öffentliche Antwort. Links: das Projekt-Repository (Ordner `docs/`), der Demonstrator `demo/demo.html` und `CONTRIBUTING.md`.
