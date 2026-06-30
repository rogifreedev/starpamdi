# Star Pamdi - Product Specification

Stand: 30. Juni 2026

## Vision

Star Pamdi ist ein schneller, charmanter 3D-On-Rails-Spaceshooter im Browser. Der Spieler steuert einen roten Panda namens Pamdi in einem wendigen Raumschiff durch lineare, filmische Level, weicht Hindernissen aus, schießt Gegnerwellen ab und kämpft am Ende gegen einen großen Boss mit mehreren Phasen.

Das Spiel ist von klassischen 3D-Rail-Shootern inspiriert, soll aber eine eigene Welt, eigene Figuren, eigene Schiffe und eigene Bossdesigns haben. Keine fremden Marken, Namen, Modelle, Musik oder Level werden übernommen.

## Zielgefühl

Der erste spielbare Prototyp soll sich sofort nach "Arcade" anfühlen:

- Der Spieler fliegt automatisch vorwärts.
- Die Steuerung ist direkt und lesbar.
- Gegner erscheinen in klar inszenierten Wellen.
- Treffer, Ausweichmanöver und Explosionen geben starkes Feedback.
- Der Boss ist ein Höhepunkt, nicht nur ein großer Lebensbalken.

## Zielgruppe

Star Pamdi richtet sich an Spieler, die kurze, intensive Arcade-Sessions mögen:

- Fans von klassischen Space- und Rail-Shootern.
- Spieler, die ein zugängliches Browsergame ohne Installation wollen.
- Spieler, die ein leicht verspieltes, aber hochwertiges Sci-Fi-Setting mögen.

## Spiel-Fantasy

Pamdi ist ein mutiger roter Panda-Pilot, der mit seinem kleinen, aber hochgerüsteten Raumschiff durch das Sternensystem fliegt. Die Gegner sind Drohnen, Piraten, Minenschiffe und riesige Maschinenbosse. Die Tonalität ist abenteuerlich, schnell und leicht humorvoll, aber nicht albern.

## Core Pillars

### 1. Schnelle Lesbarkeit

Der Spieler muss jederzeit erkennen, was gefährlich ist, wo Schüsse herkommen und wie er ausweichen kann. Gegner, Projektile, Pickups und Boss-Angriffe brauchen klare Farben, Silhouetten und Bewegungsmuster.

### 2. Kinoreife Flugstrecke

Das Level ist keine offene Welt, sondern eine geführte Flugroute durch interessante Räume: Asteroidenfelder, Raumstation-Trümmer, Tunnel, Hangars, Energieschluchten und Boss-Arena.

### 3. Arcade-Feedback

Jede Aktion bekommt Feedback: Mündungseffekte, Hit Sparks, Kamerashake, kurze Slowdowns bei großen Treffern, Soundeffekte, Partikel und HUD-Reaktionen.

### 4. Beherrschbares Skill-System

Das Spiel soll leicht zu starten sein, aber besser werden belohnen: Ausweichen, Zielen, Timing für Bomben/Spezialwaffen und Abschussserien.

## Gameplay Loop

1. Level startet mit kurzer Einflugsequenz.
2. Spieler fliegt automatisch entlang einer Route.
3. Gegnerwellen erscheinen nach Zeit, Position oder Triggerpunkten.
4. Spieler schießt, weicht aus und sammelt Pickups.
5. Mini-Setpieces wechseln das Tempo: Tunnel, Asteroiden, Geschütztürme, Hindernisse.
6. Boss erscheint am Ende.
7. Boss wechselt Phasen, bis er besiegt ist.
8. Ergebnisbildschirm zeigt Score, Trefferquote, Zeit, Rang und freigeschaltete Verbesserungen.

## MVP Scope

Der MVP soll ein vollständiges, kurzes Level enthalten.

### Enthalten

- Ein spielbarer roter-Panda-Pilot im Spaceship.
- Ein Level mit On-Rails-Flugroute.
- 3 Gegnertypen:
  - Kleine Drohnen, die in Formationen fliegen.
  - Schwere Kanonen-Drohnen mit langsameren Projektilen.
  - Kamikaze- oder Rammgegner.
- Ein Boss mit 3 Phasen:
  - Phase 1: Zielbare Außenkanonen.
  - Phase 2: Schwachstellen öffnen sich nach Angriffsmustern.
  - Phase 3: Enrage mit schnellerem Feuer und finalem Core.
- Basiswaffe mit Dauerfeuer.
- Spezialwaffe oder Bombe mit begrenzten Ladungen.
- Trefferpunkte, Schilde, Score und Combo-Anzeige.
- Pickups für Schild, Punkte und Spezialwaffe.
- Pause-Menü und Ergebnisbildschirm.
- Tastatur/Maus-Unterstützung.
- Gamepad-Unterstützung als Ziel.

### Nicht im MVP

- Multiplayer.
- Level-Editor.
- Online-Ranglisten.
- Komplexe Story-Kampagne.
- Permanente Account-Progression.
- Mobile Touch-Steuerung als Hauptziel.

## Steuerung

### Tastatur und Maus

- Maus oder Pfeiltasten/WASD: Schiff innerhalb des Bildschirmfensters bewegen.
- Linke Maustaste oder Leertaste: Schießen.
- Rechte Maustaste oder Shift: Spezialwaffe/Bombe.
- Esc: Pause.

### Gamepad

- Linker Stick: Schiff bewegen.
- Rechter Trigger oder A: Schießen.
- Linker Trigger oder B: Spezialwaffe/Bombe.
- Start/Menu: Pause.

## Kamera und Bewegung

Das Schiff bewegt sich relativ zur Kamera in einem begrenzten Fenster, während die Welt entlang einer Route auf den Spieler zukommt. Die Kamera folgt einer vordefinierten Spline-Kurve, darf aber für Setpieces leicht kippen, zoomen oder schwenken.

Wichtig: Der Spieler soll sich frei genug fühlen, aber nie die Route verlieren.

## Level 1: Arbeitstitel "Nebula Run"

### Struktur

1. Intro-Flug durch ruhiges Sternenfeld.
2. Erste Drohnenformationen.
3. Asteroidenfeld mit Ausweichmomenten.
4. Trümmerzone mit stationären Geschützen.
5. Tunnel durch eine beschädigte Raumstation.
6. Offene Arena mit Zwischenwelle.
7. Boss: "The Scrap Manta".

### Boss-Konzept: The Scrap Manta

Ein riesiges manta-artiges Schrottschiff mit seitlichen Flügeln, rotierenden Kanonen und einem zentralen Energie-Core.

Boss-Phasen:

- Phase 1: Seitliche Turrets zerstören.
- Phase 2: Boss öffnet kurz Schwachstellen, während Drohnen spawnen.
- Phase 3: Core liegt frei, Boss feuert schnelle Salven und Laserbögen.

## Gegnerdesign

Gegner sollen visuell klar unterscheidbar sein:

- Scout Drone: klein, schnell, wenig HP, Formation.
- Bruiser Drone: mittelgroß, mehr HP, feuert langsame Projektile.
- Piercer: fliegt gerade auf den Spieler zu, hoher Kollisionsschaden.
- Turret Node: stationär an Level-Geometrie, feuert nach Warn-Telegraph.
- Boss Parts: getrennte Trefferzonen mit eigenen Lebenspunkten.

## Waffen und Trefferfeedback

### Spielerwaffe

Die Standardwaffe feuert schnelle Energiebolzen gerade nach vorne. Sie soll nicht überhitzen, damit der MVP sofort arcadig bleibt.

### Spezialwaffe

Eine Sternenbombe räumt Projektile auf, trifft alle sichtbaren Gegner und verursacht hohen Boss-Schaden. Ladungen sind begrenzt.

### Trefferfeedback

- Kleine Treffer: Funken, kurzer Sound, kleiner Score-Pop.
- Gegner zerstört: Explosion, Partikel, Combo-Erhöhung.
- Spieler getroffen: Schildflackern, kurzer Kamerashake, HUD-Pulse.
- Boss getroffen: sichtbare Schadenszonen, Materialglühen, Phasenübergang.

## Score und Progression

MVP-Score:

- Gegner zerstören gibt Punkte.
- Combo-Multiplikator steigt bei schnellen Abschüssen.
- Schaden am Spieler senkt den Endrang.
- Spezialwaffenverbrauch kann Bonus beeinflussen.

Ränge:

- S: sehr gute Trefferquote, wenig Schaden, hohe Combo.
- A: stark.
- B: bestanden.
- C: knapp geschafft.

Spätere Progression:

- Neue Schiffsskins.
- Alternative Waffen.
- Zusätzliche Level.
- Boss-Rush-Modus.

## UX und Menüs

### Startscreen

Direkt spielorientiert:

- Spiel starten.
- Steuerung.
- Audio an/aus.
- Grafikqualität.

### HUD

- Schild/HP links oben.
- Score und Combo rechts oben.
- Spezialwaffen-Ladungen unten links.
- Boss-HP nur im Bosskampf.
- Warnindikatoren am Bildschirmrand für Offscreen-Gefahren.

### Ergebnisbildschirm

- Score.
- Rang.
- Trefferquote.
- Besiegte Gegner.
- Genommener Schaden.
- Neustart / Hauptmenü.

## Art Direction

Star Pamdi soll farbenfroh, kontrastreich und lesbar sein:

- Held: warmer roter Panda, kleines schnelles Schiff mit roten und weißen Akzenten.
- Welt: tiefes All mit satten Nebelfarben, aber nicht so dunkel, dass Gameplay leidet.
- Gegner: kalte Metallfarben, Cyan/Grün/Violett als Energieakzente.
- Boss: große Silhouette, orange/rote Schadenskerne.

Der Stil darf stilisiert sein. Für den MVP sind einfache Low-Poly-Modelle, Primitive und Partikeleffekte akzeptabel, solange Bewegung, Timing und Lesbarkeit stimmen.

## Audio Direction

- Energievolle elektronische Arcade-Musik.
- Klare Sounds für Schüsse, Treffer, Explosionen und Warnungen.
- Bossmusik mit Phase-Intensität.
- Kurze Voice-/Text-Barks von Pamdi optional, aber nicht MVP-kritisch.

## Accessibility

MVP-Anforderungen:

- Kontrastreiche Projektile.
- Screenshake reduzierbar.
- Audio-Lautstärke separat regelbar.
- Keine kritischen Informationen nur über Farbe.
- Pausierbar.

Später:

- Remappable controls.
- Colorblind-friendly projectile palettes.
- Assist mode mit langsamerem Spieltempo.

## Technische Produktziele

- Läuft lokal im Browser ohne Server-Backend.
- Ziel: 60 FPS auf durchschnittlichen Desktop-/Laptop-Geräten.
- Responsives Layout für 16:9 und kleinere Fenster.
- Erste Priorität: Desktop-Browser.
- Moderne Rendering-Pipeline mit Three.js.
- Progressive Enhancement: WebGPU nutzen, wenn stabil verfügbar; WebGL2-Fallback unterstützen.

## Erfolgskriterien für den MVP

Der MVP ist erfolgreich, wenn:

- Ein Spieler ohne Erklärung starten und das erste Level abschließen kann.
- Das Fluggefühl nach wenigen Sekunden klar und reaktionsschnell wirkt.
- Es mindestens drei unterscheidbare Gegnertypen gibt.
- Der Bosskampf erkennbar aus mehreren Phasen besteht.
- Das Spiel stabil 60 FPS anpeilt.
- Neustart und Ergebnisbildschirm funktionieren.

## Offene Designfragen

- Soll Pamdi sichtbar im Cockpit sein oder nur als Portrait/HUD-Figur?
- Soll das Schiff eher niedlich, sportlich oder militärisch wirken?
- Soll der MVP deutsche oder englische UI-Texte verwenden?
- Soll das Spiel später mobil spielbar werden oder klar Desktop-first bleiben?
- Soll die Kamera sehr nah und dramatisch oder eher weit und übersichtlich sein?
