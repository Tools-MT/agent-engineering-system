<p align="center">
  <img src="assets/hero.de.png" alt="Agent Engineering System: ein abgestimmtes Engineering-System für KI-Agenten. Ein Weg durch acht Stationen, vom Auftrag bis zum Lernen; was gelernt wurde, fließt zurück." width="100%" />
</p>

<p align="center"><a href="README.md">English</a> | <strong>Deutsch</strong></p>

# Agent Engineering System

Ein abgestimmtes Engineering-System für KI-Agenten: Skills, Review-Agenten und Kontrollen, die planen, prüfen und
sich merken, was zählt. Die Entscheidungen trifft ein Mensch.

Es ist ein Plugin für Claude Code und heißt `aes`. Es fügt deinem Produkt keine Funktionen hinzu. Es gibt dem
Agenten eine Arbeitsweise: wer was entscheidet, in welcher Reihenfolge gearbeitet wird, was als Beleg zählt und
wohin Lehren gehen, damit die nächste Sitzung den Fehler nicht wiederholt.

Skills, Agenten und Vorlagen sind zurzeit englisch. Auf Deutsch gibt es dieses README und den Leitfaden
(`docs/guide.de.md`).

```
/plugin install aes --marketplace Tools-MT/agent-engineering-system
```

Ein Schritt, ab Claude Code 2.1.275. Mit einer älteren Version zuerst den Marktplatz hinzufügen
(`/plugin marketplace add Tools-MT/agent-engineering-system`) und dann `aes@tools-mt` installieren.

Danach kopierst du die Arbeitsregeln in deine `CLAUDE.md`; die Skills setzen sie voraus. Die Datei heißt
`templates/working-agreements.md` und liegt in diesem Repository. Nach der Installation liegt sie auch im Ordner des
Plugins auf deinem Rechner; du kannst den Agenten also einfach bitten, die Arbeitsregeln des Plugins aes in deine
`CLAUDE.md` zu kopieren.

## Der Weg, den jede Arbeit nimmt

Auftrag → Plan → Bau → Review → Abnahme → Auslieferung → Betrieb → Lernen.

| Station | Was geschieht | Was es trägt |
| --- | --- | --- |
| Auftrag | Aus einem Wunsch wird eine Aufgabe, die eine frische Sitzung ohne Rückfrage aufnehmen kann. | `aes:strategy-session`, `aes:planning-prompt`, `aes:deepen-prompt`, `aes:assess-source` |
| Plan | Analysieren, fragen, dann Spec und Umsetzungsplan. Gebaut wird noch nichts. | `aes:phase-workflow`, Agent `aes:plan-reviewer` |
| Bau | Erst kommt der Test und scheitert. Dann der Code, der ihn bestehen lässt. | `aes:phase-workflow`, `aes:verification-methods` |
| Review | Die Sitzung, die gebaut hat, prüft nie selbst. | Agent `aes:change-reviewer` |
| Abnahme | Was nur ein Mensch beurteilen kann, steht in einer Testanleitung; alles andere hat der Agent gemessen. | `aes:phase-workflow`, `aes:verification-methods` |
| Auslieferung | Pull Request, Merge auf eine ausdrückliche Anweisung, Deployment. | `aes:phase-workflow` |
| Betrieb | Sicherheitsmeldungen und Updates, in einem Radar-Lauf, wenn einer fällig ist. | `aes:strategy-session`, die Schnellspur in `aes:phase-workflow` |
| Lernen | Jede Korrektur wird aufgeschrieben. Trägt sie weiter, wird sie eine Regel oder ein Skill. | `aes:skill-practice`, Kontrollen |

## Was drin ist

| Teil | Anzahl | Wo |
| --- | --- | --- |
| Skills | 7 | `skills/` |
| Review-Agenten | 2 | `agents/` |
| Kontrollen | 2 | `hooks/` |
| Vorlagen | 16 | `templates/` |
| Skripte | 1 | `scripts/` |

**Skills**

| Skill | Nimm ihn, wenn |
| --- | --- |
| `aes:strategy-session` | du die Richtung setzt, den Fahrplan führst, Funde sortierst oder entscheidest, was als Nächstes kommt |
| `aes:planning-prompt` | eine frische Sitzung eine Phase übernehmen soll und einen Prompt braucht, mit dem sie starten kann |
| `aes:deepen-prompt` | eine Aufgabe tiefer werden soll, nicht länger |
| `aes:assess-source` | du ein Video, einen Vortrag oder einen Artikel gefunden hast und wissen willst, was er für dein Projekt bedeutet |
| `aes:phase-workflow` | eine Sitzung eine Phase liefert: analysieren, planen, in Runden bauen, prüfen, übergeben |
| `aes:verification-methods` | etwas gleich als geprüft, behoben, live oder nicht vorhanden gelten soll |
| `aes:skill-practice` | ein Skill entsteht, getestet, verfeinert oder ausgemustert wird, oder ein fremder Skill übernommen werden soll |

**Agenten.** `aes:plan-reviewer` liest einen freigegebenen Umsetzungsplan vor dem ersten Arbeitspaket.
`aes:change-reviewer` liest das Ergebnis einer Runde, bevor du testest. Beide sind angewiesen, im Projekt nichts zu
ändern; sie dürfen Prüfbefehle ausführen und ihre eigene Berichtsdatei schreiben.

**Kontrollen.** Vor einer Verdichtung des Verlaufs Vorgaben für die Zusammenfassung; danach der frisch gemessene
Stand in Git. Siehe `hooks/README.md`.

**Vorlagen.** Arbeitsregeln, Projektprofil, Projektauftrag, Fahrplan, Entscheidungen, Backlog, Lernlog, Build-Log,
Liste offener Sicherheitsfunde, Planungs-Prompt, Spec, Umsetzungsplan, Testanleitung, Skill-Notizen, Übergabe, Pull
Request. Kopiere, was du brauchst, in dein Repository; die Liste offener Sicherheitsfunde gehört nicht in ein
öffentliches.

**Skript.** `scripts/secret-scan.mjs` sucht vor einem Commit oder einer Veröffentlichung nach Zugangsdaten. Seine
Grenzen stehen am Anfang der Datei.

## Hier anfangen

| Du willst | Fang an mit |
| --- | --- |
| es an einer Aufgabe ausprobieren | Arbeitsregeln kopieren, dann die Aufgabe stellen; rufe `/aes:verification-methods` auf, wenn etwas gleich als erledigt gelten soll |
| ein Projekt damit führen | `templates/project-profile.md` ausfüllen, dann eine Sitzung mit `aes:strategy-session` öffnen und den ersten Planungs-Prompt schreiben lassen |
| eine Phase liefern | den Planungs-Prompt in eine frische Sitzung einfügen; seine erste Zeile lautet `We are working on phase <name>. Follow the skill aes:phase-workflow.` |
| einen Plan oder eine Änderung prüfen lassen | die Agenten `aes:plan-reviewer` und `aes:change-reviewer` aufrufen |
| es anpassen | dein Projektprofil ändern und, mit Bedacht, Teil 2 der Arbeitsregeln: Die Skills stützen sich auf sechs seiner Regeln, die Vorlage nennt sie |

## So sieht es aus

Jeder Skill bringt ein erfundenes Beispiel dessen mit, was er hervorbringt. Drei für den Anfang:

- ein Planungs-Prompt, mit dem eine frische Sitzung starten kann: `skills/planning-prompt/examples/desk-checkout.md`
- der Kopf einer Spec mit ihren Entscheidungen und die Testanleitung derselben Phase:
  `skills/phase-workflow/examples/search-spec-and-test-guide.md`
- ein leeres Suchergebnis und die Gegenprobe, durch die es erst etwas bedeutet:
  `skills/verification-methods/examples/empty-result.md`

## Ohne das System, mit dem System

| Ohne | Mit |
| --- | --- |
| Die Sitzung, die den Code geschrieben hat, sagt, er funktioniert. | Ein frischer Reviewer liest ihn, und jede Aussage hat eine Zeile mit Beleg und Bedingungen. |
| „Nichts gefunden" beendet die Suche. | Eine Gegenprobe zeigt, ob die Suche überhaupt etwas hätte finden können; sonst lautet der Befund „nicht feststellbar". |
| Der Fix repariert die gemeldete Stelle. | Die Geschwister-Suche fragt, wo es den Mechanismus noch gibt, und die Antwort wird aufgeschrieben. |
| Der Plan wird geprüft, wenn er gebaut ist. | Der Plan wird vor dem ersten Arbeitspaket geprüft. |
| Der Nutzer klickt sich durch eine Prüfliste. | Der Agent misst, was eine Maschine messen kann; in der Testanleitung steht nur, was einen Menschen braucht. |
| Eine Korrektur ist mit der Sitzung vergessen. | Sie steht sofort in den Skill-Notizen und wird am Ende der Phase einsortiert: Projekt-Fakt oder Skill. |

## Voraussetzungen

- Claude Code 2.1.275 oder neuer für die Installation in einem Schritt (die Version nennt `claude plugin validate`
  in Claude Code 2.1.358; geprüft am 26. Dezember 2026).
- Node.js im `PATH` für die Kontrollen und das Skript; Git für die Kontrolle nach der Verdichtung.

## Stand

Was belegt ist und was nicht, am Tag der Veröffentlichung.

- Die Methode stammt aus einer deutschen Arbeitsfassung, die der Autor in seinen eigenen Projekten nutzt. Die
  englische Ausgabe ist daraus neu geschrieben: Echte Vorfälle, Namen und Zahlen sind entfernt, die Regeln sind als
  Mechanismen erhalten. In dieser Form war sie noch nicht im Einsatz.
- Die zwei Agenten sind neu und noch nicht im Einsatz erprobt.
- Die Kontrollen haben Unit-Tests und wurden von Claude Code 2.1.358 unter Windows geladen. macOS und Linux in
  Claude Code sind nicht gemessen. Ohne Node.js im `PATH` laufen die Kontrollen nicht, die Sitzung läuft normal weiter.
- Ob die englischen Beschreibungen der Skills bei den richtigen Anfragen auslösen, ist nicht gemessen.
- Alle Beispiele sind erfunden und so gekennzeichnet.
- Aussagen über fremde Software nennen ihre Quelle und das Datum der Prüfung.

## Hintergrund

Wie die Teile zusammenspielen, Station für Station: `docs/guide.de.md`.

Das Whitepaper hinter dieser Methode: https://michel-trenkner.de/arbeitsweise

Mehr über den Autor: https://michel-trenkner.de

Wenn dir das System hilft, zeigt ein Stern anderen, dass sich ein Blick lohnt.

## Pflege

Dieses Repository wird aus dem privaten Arbeits-Repository des Autors zusammengestellt und folgt der deutschen
Arbeitsfassung in unregelmäßigen Abständen. Meldungen und Pull
Requests sind willkommen; eine Antwortzeit ist nicht zugesagt. Eine angenommene Änderung wird im Arbeits-Repository
umgesetzt und kommt mit der nächsten Veröffentlichung hierher, mit Nennung; der Pull Request selbst wird mit einem
Verweis auf diese Veröffentlichung geschlossen, weil die nächste Zusammenstellung einen Merge hier überschriebe.
Sicherheitsprobleme bitte vertraulich an hallo@michel-trenkner.de melden, nicht als öffentliche Meldung.

Wie du beiträgst: `CONTRIBUTING.md`. Sicherheit: `SECURITY.md`. Was sich geändert hat: `CHANGELOG.md` (alle drei englisch).

## Lizenz

MIT. Siehe `LICENSE`.
