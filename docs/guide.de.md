# Leitfaden: wie das Agent Engineering System arbeitet

[English](guide.md) | **Deutsch**

Das README zählt auf, was im Plugin steckt. Dieser Leitfaden erklärt, wie die Teile zusammenspielen, in der
Reihenfolge, in der du ihnen begegnest. Die meisten Abschnitte nennen die Datei dahinter, damit du die Regel selbst lesen
kannst. Skills, Agenten und Vorlagen sind zurzeit englisch.

## Worauf es antwortet

Code schreiben kann ein Agent. Schief geht in der Praxis das Drumherum:

- **Die Sitzung vergisst.** Was entschieden wurde und warum, steht in einem Chat, der endet. Die nächste Sitzung
  beginnt bei null und rollt Fragen wieder auf, die geklärt waren.
- **Wer baut, urteilt über sich selbst.** Die Sitzung, die die Änderung geschrieben hat, meldet, dass sie
  funktioniert.
- **„Nichts gefunden" beendet die Suche,** obwohl die Suche gar nichts hätte finden können.
- **Eine Korrektur gibt man einmal** und in der Woche darauf noch einmal.

Das System antwortet mit vier Dingen: Dokumenten neben dem Code, Sitzungen mit fester Rolle, Belegen statt
Behauptungen und einem Menschen, der entscheidet.

## Projektgedächtnis: Dokumente neben dem Code

Was ein Projekt weiß, liegt als einfache Dateien im Repository. Der Agent liest sie vor einer Aufgabe und schreibt
danach hinein. Für jede bringt das Plugin eine Vorlage mit:

| Dokument | Vorlage | Was darin steht |
| --- | --- | --- |
| Projektauftrag | `templates/project-brief.md` | Ziel und Richtung, in den Worten des Nutzers |
| Fahrplan | `templates/roadmap.md` | die Phasen in ihrer Reihenfolge |
| Entscheidungen | `templates/decision-log.md` | was entschieden wurde, wann und von wem |
| Backlog | `templates/backlog.md` | offene Punkte, jeder mit Nummer und Quelle |
| Lernlog | `templates/lessons-log.md` | Lehren aus den Phasen, mit Vorschlägen für Regeln |
| Build-Log | `templates/build-log.md` | was jede Phase geliefert hat, belegt mit Commits |
| Projektprofil | `templates/project-profile.md` | wo diese Dateien liegen, dazu Befehle und Gates des Projekts |

Eine Regel hält das ehrlich: Gedächtnis, alte Dokumente und das Backlog sind Hinweise, keine Belege. Vor einer
Aussage über den Code wird am Code geprüft (`templates/working-agreements.md`, Abschnitt „Evidence").

## Zwei Arten von Sitzung

**Die Strategie-Sitzung** entscheidet, was das Projekt als Nächstes baut, und ändert keinen Anwendungscode. Sie
liest die Übergaben, sortiert Funde ins Backlog, sieht das Lernlog durch und schreibt, wenn der Nutzer entschieden
hat, den Planungs-Prompt für die nächste Phase (`skills/strategy-session/SKILL.md`).

**Die Phasen-Sitzung** liefert eine Phase. Sie beginnt, wenn der Nutzer den Planungs-Prompt in eine frische
Sitzung einfügt, und behält diese Rolle bis zum Ende (`skills/phase-workflow/SKILL.md`).

Anfangen kannst du ohne die erste. Ohne Strategie-Sitzung nimmt der Nutzer ihren Platz ein, und die Beschreibung
der Aufgabe steht für den Planungs-Prompt.

## Die acht Stationen

**1. Auftrag.** Aus einem Wunsch wird eine Aufgabe, die eine frische Sitzung ohne Rückfrage aufnehmen kann. Der
Planungs-Prompt hat eine feste Form: Ziel und Grund in den Worten des Nutzers, das Rohmaterial, Leitplanken und
eine Definition von „fertig", die nur aus sachlichen Prüfungen besteht, etwa Tests, Zählungen und Exit-Codes
(`skills/planning-prompt/SKILL.md`). Ist eine Aufgabe zu flach, beantwortet `aes:deepen-prompt` vier Fragen dazu und
fasst sie neu, so lang wie das Original oder kürzer. Kommt die Idee aus einem Video oder einem Artikel, hält `aes:assess-source`
zuerst jede Behauptung gegen den echten Stand des Projekts.

**2. Plan.** Die Phasen-Sitzung analysiert nur lesend und stellt dann ihre Fragen gebündelt: höchstens vier auf
einmal, jede mit einer Empfehlung. Danach entstehen Spec und Umsetzungsplan. Nach der Freigabe des Nutzers liest
ein frischer Reviewer, `aes:plan-reviewer`, den Plan vor dem ersten Arbeitspaket. Ein Fehler im Plan kostet einen
Absatz; nach dem Bau gefunden, kostet er eine Runde.

**3. Bau.** Gearbeitet wird in Runden. Jedes Arbeitspaket hat ein Gate, eine Prüfung, die besteht oder scheitert.
Erst kommt der Test und scheitert; dann der Code, der ihn bestehen lässt. Ein Fix ist erst fertig, wenn die Frage
„Wo gibt es diesen Mechanismus noch?" eine schriftliche Antwort hat.

**4. Review.** Die Sitzung, die eine Runde gebaut hat, prüft sie nicht selbst. `aes:change-reviewer` liest sie
ohne den Verlauf der Sitzung. Ein Review-Befund ist kein Bauauftrag, wenn der Nutzer den Umfang begrenzt hat.

**5. Abnahme.** Jede Runde endet mit einer Testanleitung. Darin steht nur, was einen Menschen braucht: Augen,
Urteil, Konten. Was eine Maschine messen kann, hat der Agent gemessen und unter „Already verified" aufgeführt
(`skills/phase-workflow/references/test-guide.md`). Wie man eine Aussage belegt, ist das Thema von
`aes:verification-methods`: die Aussage ausschreiben, ihre Bedingungen mit denen der Messung vergleichen und zu
jedem „nicht gefunden" eine Gegenprobe fahren. Fehlt eine Vorbedingung, lautet das Ergebnis „inconclusive", also
nicht feststellbar, und nicht „nicht vorhanden".

**6. Auslieferung.** Ein Pull Request wird nur auf eine ausdrückliche Anweisung zu genau diesem Pull Request
gemergt. Die Freigabe eines Plans ist keine Anweisung zum Mergen.

**7. Betrieb.** Ein Radar-Lauf sieht nach, was sich außerhalb des Projekts geändert hat, etwa Sicherheitsmeldungen
zu den installierten Versionen. Ein Sicherheits-Patch kann die Schnellspur nehmen
(`skills/phase-workflow/references/fast-track.md`).

**8. Lernen.** Eine Korrektur des Nutzers kommt sofort in die Skill-Notizen, in seinen Worten. Am Ende der Phase
wird jede Erkenntnis einsortiert: Fakt über dieses Projekt oder Stoff für einen Skill
(`skills/skill-practice/SKILL.md`). Zwei Kontrollen arbeiten dafür in einer langen Sitzung: Die eine gibt vor
einer Verdichtung Vorgaben für die Zusammenfassung aus, die andere fügt danach den frisch gemessenen Stand in Git
hinzu (`hooks/README.md`).

## So fängst du an

1. Installiere das Plugin und kopiere `templates/working-agreements.md` in deine `CLAUDE.md`. Die Skills setzen
   sie voraus.
2. Probiere einen Skill an einer Aufgabe. `/aes:verification-methods` eignet sich gut als erster: Rufe ihn auf,
   wenn etwas gleich als erledigt gelten soll.
3. Für ein ganzes Projekt füllst du `templates/project-profile.md` aus, öffnest eine Sitzung mit
   `aes:strategy-session` und lässt sie den ersten Planungs-Prompt schreiben. Den fügst du in eine frische
   Sitzung ein.

Jeder Skill hat unter `skills/*/examples/` ein erfundenes Beispiel dessen, was er hervorbringt. Eines davon zu
lesen ist der schnellste Weg zu sehen, ob dir diese Arbeitsweise liegt.

## Was es nicht tut

- Es fügt deinem Produkt keine Funktionen hinzu.
- Es erzwingt von sich aus nichts. Die Regeln sind Text, dem der Agent folgt; die zwei Kontrollen fügen Kontext
  hinzu und sperren nichts.
- Skills, Agenten und Vorlagen sind englisch.
- In dieser englischen Form war es noch nicht im Einsatz. Der Stand jedes Teils steht im README unter „Stand".

## Woher es kommt

Die Methode stammt aus einer deutschen Arbeitsfassung, die der Autor in seinen eigenen Projekten nutzt. Das
Whitepaper dahinter: https://michel-trenkner.de/arbeitsweise
