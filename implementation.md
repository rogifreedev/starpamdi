# Star Pamdi - Implementation Plan

Stand: 30. Juni 2026

## Ziel

Dieses Dokument beschreibt die technische Umsetzung für den ersten spielbaren Prototypen von Star Pamdi: ein browserbasiertes 3D-On-Rails-Spaceshooter-Level mit Gegnerwellen, Pickups, HUD, Score und Bosskampf.

## Technologie-Entscheidung

### Kernstack

- TypeScript für robuste Spielsysteme und Datenmodelle.
- Vite als schneller Entwicklungsserver und Build-Tool.
- Three.js für 3D-Rendering, Szene, Kamera, Meshes, Animation und Partikel.
- Web Audio API für Soundeffekte und Musiksteuerung.
- Gamepad API für Controller-Unterstützung.
- CSS/HTML Overlay für Menüs und HUD.

### Rendering-Strategie

Der erste stabile Pfad sollte Three.js mit WebGL2 nutzen. WebGPU kann als progressive Enhancement-Schicht vorbereitet werden, aber der MVP sollte nicht davon abhängen.

Begründung:

- Three.js dokumentiert `WebGPURenderer` als moderne Alternative mit WebGPU-Ziel und WebGL2-Fallback.
- WebGPU ist spannend für spätere Effekte, Partikel und Compute-ähnliche Workflows, kann aber in Tooling und Browsern mehr Reibung erzeugen.
- Für einen schnellen, zuverlässigen MVP sind Gameplay, Kamera, Gegnerwellen und Bosslogik wichtiger als ein reines WebGPU-Ziel.

Empfehlung:

- MVP: `WebGLRenderer`.
- Architektur: Renderer-Abstraktion so bauen, dass später `WebGPURenderer` getestet werden kann.
- Shader: Erst einfache Three.js-Materialien, später TSL/Node-Materialien prüfen.

## Projektstruktur

Vorgeschlagene Struktur:

```text
.
+-- index.html
+-- package.json
+-- tsconfig.json
+-- vite.config.ts
+-- product.md
+-- implementation.md
+-- public/
|   +-- assets/
|       +-- audio/
|       +-- models/
|       +-- textures/
+-- src/
    +-- main.ts
    +-- game/
    |   +-- Game.ts
    |   +-- GameLoop.ts
    |   +-- GameState.ts
    |   +-- Time.ts
    +-- rendering/
    |   +-- Renderer.ts
    |   +-- SceneFactory.ts
    |   +-- CameraRig.ts
    |   +-- Lighting.ts
    |   +-- Effects.ts
    +-- player/
    |   +-- PlayerShip.ts
    |   +-- PlayerController.ts
    |   +-- PlayerWeapons.ts
    +-- enemies/
    |   +-- Enemy.ts
    |   +-- EnemyFactory.ts
    |   +-- EnemySystem.ts
    |   +-- patterns.ts
    +-- boss/
    |   +-- Boss.ts
    |   +-- BossPhase.ts
    |   +-- ScrapMantaBoss.ts
    +-- level/
    |   +-- Level.ts
    |   +-- RailPath.ts
    |   +-- WaveDirector.ts
    |   +-- level-01.ts
    +-- combat/
    |   +-- Projectile.ts
    |   +-- ProjectileSystem.ts
    |   +-- CollisionSystem.ts
    |   +-- Damage.ts
    +-- pickups/
    |   +-- Pickup.ts
    |   +-- PickupSystem.ts
    +-- ui/
    |   +-- Hud.ts
    |   +-- Menus.ts
    |   +-- UiState.ts
    +-- input/
    |   +-- InputManager.ts
    |   +-- KeyboardMouseInput.ts
    |   +-- GamepadInput.ts
    +-- audio/
    |   +-- AudioManager.ts
    |   +-- SoundBank.ts
    +-- data/
    |   +-- enemies.ts
    |   +-- weapons.ts
    |   +-- balance.ts
    +-- utils/
        +-- math.ts
        +-- pools.ts
        +-- dispose.ts
```

## Architektur

### Hauptprinzip

Die Spiellogik wird in klar getrennten Systemen organisiert:

- `Game` hält den Lebenszyklus.
- `GameLoop` ruft `update(dt)` und `render()` auf.
- Systeme verwalten Listen von Objekten.
- Daten wie Gegnerwerte, Spawnzeiten und Waffenwerte liegen in `src/data`.
- Three.js-Objekte bleiben nah an Rendering-/Entity-Klassen, aber Gameplaydaten werden sauber typisiert.

Eine vollständige ECS-Library ist für den MVP nicht nötig. Ein leichtes systembasiertes Modell ist schneller umzusetzen und leichter zu debuggen.

## Game States

Benötigte Zustände:

- `boot`: Assets und Renderer initialisieren.
- `menu`: Startscreen.
- `playing`: Level läuft.
- `paused`: Pause.
- `bossIntro`: kurze Boss-Inszenierung.
- `levelComplete`: Ergebnisbildschirm.
- `gameOver`: Neustart anbieten.

Die Zustände sollen zentral verwaltet werden, damit Input, HUD und Audio nicht verstreut über Sonderfälle entscheiden müssen.

## Render Loop

Grundmodell:

```ts
function tick(now: number) {
  const dt = time.update(now);

  input.update();
  game.update(dt);
  renderer.render(scene, camera);

  requestAnimationFrame(tick);
}
```

Regeln:

- `dt` clampen, zum Beispiel auf maximal 1/30 Sekunde, damit Tab-Wechsel keine Physikexplosion erzeugen.
- Rendern und Gameplay trennen, aber im MVP in einem Loop halten.
- Später optional feste Simulationsschritte für Kollisionen.

## Rail Path und Kamera

### RailPath

Der Levelpfad wird als Spline definiert. Three.js bietet Kurven wie `CatmullRomCurve3`, die für den MVP ausreichen.

Datenmodell:

```ts
export type RailPoint = {
  position: [number, number, number];
  lookAt?: [number, number, number];
  speed?: number;
  roll?: number;
};
```

### CameraRig

Die Kamera folgt der Route und schaut nach vorne. Das Spielerschiff bewegt sich relativ zur Kamera in einem lokalen 2D-Fenster.

Wichtige Aufgaben:

- `railT` von 0 bis 1 über Levelzeit bewegen.
- Kamera-Position aus Spline lesen.
- Look-ahead-Punkt leicht vor der aktuellen Position berechnen.
- Optional Roll/Banking pro Abschnitt anwenden.
- Bildschirmfenster für Spielerbewegung in Weltkoordinaten umrechnen.

## Spielersteuerung

Die Eingabe wird in eine normalisierte Absicht übersetzt:

```ts
export type PlayerIntent = {
  moveX: number;
  moveY: number;
  fire: boolean;
  special: boolean;
  pause: boolean;
};
```

Das Schiff bewegt sich nicht frei im Raum, sondern innerhalb eines erlaubten Rechtecks relativ zur Kamera.

Bewegungsregeln:

- Sanfte Beschleunigung und Dämpfung.
- Maximalposition clampen.
- Kleine Roll-/Pitch-Animation abhängig von Input.
- Keine echte Newton-Physik im MVP, weil Präzision wichtiger ist.

## Kampfsystem

### Projektile

Es gibt mindestens zwei Projektilteams:

- `player`
- `enemy`

Projektil-Daten:

```ts
export type ProjectileSpec = {
  team: "player" | "enemy";
  speed: number;
  damage: number;
  radius: number;
  lifetime: number;
};
```

Projektile sollten gepoolt werden, weil in Shootern sehr viele kurzlebige Objekte entstehen.

### Kollisionen

Für den MVP genügen Bounding Spheres:

- Spieler gegen Gegnerprojektile.
- Spieler gegen Rammgegner/Hindernisse.
- Spielerprojektile gegen Gegner.
- Spielerprojektile gegen Boss-Hitboxes.
- Pickups gegen Spieler.

Optimierung:

- Erst einfache Schleifen.
- Danach Spatial Hash/Grid nur einführen, wenn Performance messbar leidet.

## Gegner und Wellen

### Enemy

Jeder Gegner hat:

- Mesh oder Gruppe.
- HP.
- Collision Radius.
- Bewegungsfunktion.
- Angriffsfunktion.
- Score-Wert.

### Bewegungsmuster

Muster werden als Funktionen definiert:

- Formation von links/rechts einfliegen.
- Sinus-Ausweichbewegung.
- Gerade auf Spieler zufliegen.
- Stationär relativ zur Levelgeometrie.

Beispiel:

```ts
export type EnemyPattern = (enemy: Enemy, dt: number, context: EnemyContext) => void;
```

### WaveDirector

Der `WaveDirector` spawnt Gegner anhand von Levelzeit oder Rail-Fortschritt.

```ts
export type WaveEvent = {
  at: number;
  type: "spawn";
  enemyId: string;
  count: number;
  formation: "line" | "vee" | "arc" | "random";
  side?: "left" | "right" | "top" | "bottom" | "front";
};
```

Für den MVP ist ein datengetriebener `level-01.ts` ausreichend. Ein externer Editor ist nicht nötig.

## Boss-System

Der Boss ist ein eigener State-Machine-Kampf.

```ts
export type BossPhase = {
  id: string;
  enter(): void;
  update(dt: number): void;
  exit(): void;
  isComplete(): boolean;
};
```

### Scrap Manta MVP

Objektstruktur:

- Root Group.
- Linker Flügel mit Turret-Hitbox.
- Rechter Flügel mit Turret-Hitbox.
- Zentraler Core mit aktiver/inaktiver Hitbox.
- Mehrere Muzzle-Punkte für Projektilmuster.

Phasen:

1. Turret-Phase: Spieler zerstört beide Seitenturrets.
2. Core-Window-Phase: Core öffnet sich periodisch, Drohnen spawnen.
3. Final-Phase: Core dauerhaft verwundbar, Boss feuert schnelle Salven.

## Assets

### MVP-Assetstrategie

Am Anfang werden bewusst einfache Assets genutzt:

- Schiff: zusammengesetzte Three.js-Primitives oder erstes Low-Poly-GLB.
- Gegner: einfache geometrische Silhouetten.
- Boss: mehrere einfache Meshes in einer Gruppe.
- Partikel: Points, Instanced Meshes oder einfache Sprites.
- Texturen: wenige handgemachte Gradients/Noise-Maps.

So kann die Entwicklung Gameplay-first bleiben. GLB-Modelle können später ersetzt werden, solange Hitboxen und Objektanker stabil bleiben.

### Asset Loading

Empfohlen:

- Three.js `LoadingManager`.
- `GLTFLoader` für spätere Modelle.
- `TextureLoader` für Sprites/Noise.
- Asset-Registry statt verstreuter Loader-Aufrufe.

## UI und HUD

Das HUD sollte als HTML/CSS Overlay über dem Canvas laufen:

- Schnell zu stylen.
- Guter Text-Render.
- Einfach responsive.
- Keine unnötige Three.js-Text-Komplexität.

Die UI liest aus einem kleinen `UiState`:

```ts
export type UiState = {
  hp: number;
  maxHp: number;
  score: number;
  combo: number;
  specialCharges: number;
  bossHp?: number;
  bossMaxHp?: number;
};
```

## Audio

Audio wird zentral verwaltet:

- `AudioManager` initialisiert `AudioContext` erst nach Nutzerinteraktion.
- `SoundBank` lädt und cached Soundeffekte.
- Musik kann als HTMLAudioElement oder Web Audio Buffer starten.

Priorität:

1. Schuss.
2. Treffer.
3. Explosion.
4. Pickup.
5. Warnung.
6. Boss-Phase.

## Performance-Ziele

Ziel: 60 FPS.

Regeln:

- Object Pooling für Projektile, Explosionen und Score-Pops.
- Instancing für wiederholte Gegner oder Partikel prüfen.
- Geometrien und Materialien wiederverwenden.
- Texturen klein halten.
- Keine unnötigen Allokationen im Frame-Loop.
- Debug-Helfer nur im Development-Modus aktivieren.
- Draw Calls beobachten, besonders bei Partikeln und Projektilen.

## Qualitätseinstellungen

MVP-Grafikoptionen:

- Low: weniger Partikel, keine schweren Postprocessing-Effekte.
- Medium: Standard.
- High: mehr Partikel, Bloom optional.

Postprocessing sollte erst nach dem spielbaren Kern eingebaut werden. Bloom sieht gut aus, kann aber Lesbarkeit verschlechtern, wenn Projektile und HUD zu stark leuchten.

## Entwicklungsschritte

### Phase 1: Projektbasis

- Vite + TypeScript einrichten.
- Three.js Canvas rendern.
- Game Loop und Resize Handling.
- Leere Szene mit Kamera, Licht und Sternenfeld.

### Phase 2: Fluggefühl

- RailPath und CameraRig.
- Spielerschiff als Platzhaltermodell.
- Input für Tastatur/Maus.
- Bewegung im Bildschirmfenster.

### Phase 3: Schießen und Kollision

- Spielerprojektile.
- Enemy-Basisklasse.
- Bounding-Sphere-Kollision.
- Trefferfeedback und Explosionen.

### Phase 4: Gegnerwellen

- WaveDirector.
- 3 Gegnertypen.
- Spawnformationen.
- Score und Combo.

### Phase 5: Levelstruktur

- Nebula-Run-Route.
- Asteroiden/Hindernisse.
- Stationäre Turrets.
- Pickups.

### Phase 6: Bosskampf

- Scrap-Manta-Modell als Primitive-Gruppe.
- Boss-Hitboxes.
- 3 Phasen.
- Boss-HUD.
- Levelabschluss.

### Phase 7: Polish

- Menüs.
- Audio.
- Partikel.
- Screenshake-Tuning.
- Grafikoptionen.
- Gamepad-Unterstützung.
- Balancing.

## Testplan

### Manuelle Tests

- Spiel startet aus frischem Browser-Reload.
- Resize funktioniert.
- Pause und Resume funktionieren.
- Spieler kann Level gewinnen.
- Spieler kann sterben.
- Neustart setzt Score, Gegner, Projektile und Boss sauber zurück.
- Keine Projektile bleiben nach Levelende aktiv.
- Bossphasen wechseln zuverlässig.
- Input funktioniert mit Tastatur/Maus und später Gamepad.

### Automatisierbare Tests

- Datenvalidierung für Level- und Gegnerdefinitionen.
- Unit-Tests für Score/Combo.
- Unit-Tests für Damage und HP.
- Unit-Tests für Pooling.
- Smoke-Test: App baut erfolgreich mit `npm run build`.

## Debug Tools

Nützliche Dev-Overlays:

- FPS.
- Anzahl Gegner.
- Anzahl Projektile.
- Aktueller Rail-Fortschritt.
- Aktuelle Wave.
- Bossphase.
- Hitbox-Anzeige ein/aus.

Debug-Tasten nur im Development-Modus aktivieren:

- Levelzeit vorspulen.
- Direkt zum Boss springen.
- Unverwundbarkeit.
- Alle Gegner entfernen.

## Risiken und Gegenmaßnahmen

### Risiko: Scope wird zu groß

Gegenmaßnahme: MVP strikt auf ein Level, drei Gegner und einen Boss begrenzen.

### Risiko: WebGPU kostet zu viel Zeit

Gegenmaßnahme: WebGL2 als stabilen Hauptpfad nutzen, WebGPU nur als optionale Erweiterung vorbereiten.

### Risiko: Fluggefühl wird schwammig

Gegenmaßnahme: Sehr früh spielbares Movement bauen und häufig testen.

### Risiko: Boss ist technisch fertig, aber langweilig

Gegenmaßnahme: Bossphasen über Angriffsmuster und Verwundbarkeitsfenster definieren, nicht nur über HP.

### Risiko: Performance bricht durch Projektile/Partikel ein

Gegenmaßnahme: Pooling und Instancing früh einplanen.

## Definition of Done für den MVP

- `npm run dev` startet das Spiel lokal.
- `npm run build` läuft ohne Fehler.
- Ein komplettes Level ist spielbar.
- Mindestens drei Gegnertypen erscheinen.
- Boss mit drei Phasen ist besiegbar.
- HUD zeigt HP, Score, Combo und Boss-HP.
- Start, Pause, Game Over und Level Complete funktionieren.
- Spiel ist ohne Konsolenfehler spielbar.

## Referenzen

- Three.js Dokumentation: https://threejs.org/docs/
- Three.js WebGPURenderer: https://threejs.org/docs/pages/WebGPURenderer.html
- Three.js WebGPU Capability Helper: https://threejs.org/docs/pages/WebGPU.html
- Vite Getting Started: https://vite.dev/guide/
- Vite Features: https://vite.dev/guide/features
