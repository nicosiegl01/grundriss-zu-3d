# Vom 2D-Grundriss zum interaktiven 3D-Modell

Aus einem einfachen 2D-Grundriss wird ein begehbares, komplett eingerichtetes 3D-Modell, das direkt im Browser läuft. Man braucht dafür keine Installation, kein Plugin und keine App.

**Live-Demo:** https://nicosiegl01.github.io/grundriss-zu-3d/
**360°-Begehung:** https://nicosiegl01.github.io/grundriss-zu-3d/#begehung
**Video-Rundgang:** [docs/rundgang.mp4](docs/rundgang.mp4) · direkt im Browser: https://nicosiegl01.github.io/grundriss-zu-3d/#rundgang

![Übersicht des 3D-Modells](docs/ansicht-uebersicht.png)

## 360°-Begehung

[![360°-Begehung](docs/ansicht-begehung.jpg)](https://nicosiegl01.github.io/grundriss-zu-3d/#begehung)

Wie bei einer virtuellen Hausbesichtigung steht man an 21 Standpunkten im und ums Haus und kann sich frei umschauen. Die Standpunkte liegen in jedem Raum, auf der Veranda und im Garten.

- **Umschauen:** Maus oder Finger ziehen, in alle Richtungen, auch nach oben und unten.
- **Gehen:** Ein Klick auf einen der weißen Kreise am Boden bringt einen dorthin. Ein Klick auf den Boden in der Nähe eines Kreises funktioniert auch. Die Kamera geht dabei durch die Türen und dreht sich in Laufrichtung.
- **Mini-Karte:** zeigt Standort und Blickrichtung. Ein Klick auf einen Punkt springt direkt in den Raum.
- **Zoomen:** mit dem Mausrad oder per Pinch.
- **Tastatur:** Mit ← und → dreht man sich, mit ↑ geht man zum nächsten Standpunkt in Blickrichtung. Esc beendet die Begehung.

Alle Wege zwischen den Standpunkten wurden rechnerisch gegen die Wanddaten geprüft. Keiner führt durch eine Wand, jeder geht durch eine Türöffnung.

## Video-Rundgang

[![Video-Rundgang durchs Haus](docs/rundgang-vorschau.gif)](docs/rundgang.mp4)

Ein Rundgang auf Augenhöhe von etwa 1,6 m: von der Veranda durch die Eingangstür in den Wohn- und Essbereich, in die Küche, ins Hauptschlafzimmer, über den Flur in die beiden weiteren Schlafzimmer und zum Schluss hinauf in die Vogelperspektive. Ein Klick auf das Bild öffnet das Video in voller Länge.

## Das Ergebnis

- **Maßstabsgetreu:** Außenmaße 15,84 × 9,14 m (ca. 145 m²), alle Räume mit Fläche
- **Komplett eingerichtet:** Betten, Sofa, Küche mit Kochinsel, Bäder, Schränke, Pflanzen, Veranda und Garten
- **Interaktiv:** drehen, zoomen und verschieben, mit Maus oder Touch
- **360°-Begehung:** frei umschauen und per Klick von Raum zu Raum gehen
- **Rundgang:** automatische Kamerafahrt auf Augenhöhe durch alle Räume, mit Raumnamen als Untertitel
- **Raumansicht:** ein Klick auf einen Raum fährt die Kamera dorthin
- **Draufsicht:** Ansicht von oben wie ein Grundriss
- **Wände niedrig:** Schnittansicht, um in die Räume zu schauen
- **Tag und Nacht:** abends mit warmem Licht in allen Räumen
- **Läuft auf Desktop, Tablet und Smartphone**

| Draufsicht | Wohnbereich (Wände niedrig) |
|---|---|
| ![Draufsicht](docs/ansicht-draufsicht.png) | ![Wohnbereich](docs/ansicht-wohnbereich.png) |

| Nachtansicht | Smartphone |
|---|---|
| ![Nacht](docs/ansicht-nacht.png) | <img src="docs/ansicht-mobil.png" width="260" alt="Smartphone"> |

## Vorgehen

### 1. Grundriss auswerten

Grundlage ist ein bemaßter 2D-Grundriss. Zuerst werden die Maße aus dem Plan übernommen:

- **Breite:** 12'9" + 26'5¾" + 12'9" = 51'11¾" ≈ **15,84 m**
- **Tiefe:** 30'0" ≈ **9,14 m**
- Innenwände, Türen und Fenster, die im Plan nicht einzeln bemaßt sind, werden aus der Zeichnung abgegriffen und über die angegebenen Raumflächen gegengeprüft.

Gerechnet wird in Fuß, wie im Plan. Für die Darstellung wird die ganze Szene mit 1 ft = 0,3048 m auf Meter skaliert. So lassen sich alle Werte direkt mit dem Plan vergleichen.

### 2. Grundriss digitalisieren

Jede Wand wird als Linie mit Stärke und Öffnungen erfasst (`js/haus.js`, Abschnitt *Wände*):

```js
// [x1, z1, x2, z2, Wandstärke, Öffnungen]
[0, D, W, D, E, [win(4.5,7.5,4,7), win(15,18.5,3.7,7), door(24.5,27.5), ...]],
[12.75, 0, 12.75, D, I, [door(9.5,12.5)]],
```

- Außenwände sind ca. 20 cm stark, Innenwände ca. 12 cm.
- Ein **Fenster** hat Anfang, Ende, Brüstungshöhe und Sturzhöhe.
- Eine **Tür** hat Anfang, Ende und Durchgangshöhe.

Aus denselben Daten entsteht auch wieder ein sauberer 2D-Plan. So lässt sich prüfen, ob alles stimmt (`node tools/plan-svg.js`):

![Digitalisierter Grundriss](docs/grundriss-digitalisiert.png)

### 3. Wände in 3D erzeugen

Jede Wand wird an ihren Öffnungen in Teilstücke zerlegt:

- volle Wandhöhe zwischen den Öffnungen
- unter Fenstern die Brüstung, darüber der Sturz
- in die Öffnungen kommen Glasscheiben, Fensterbänke und Türblätter

Für die Schnittansicht werden die Wände einfach mit geringerer Höhe neu aufgebaut.

### 4. Böden und Materialien

Holzdielen und Fliesen werden als Texturen direkt im Code gezeichnet. Wohnräume bekommen Holz, Bäder, Küche und Technikraum Fliesen. Licht und Schatten kommen von einer Sonne, die realistische Schatten wirft. Im Nachtmodus übernehmen warme Raumleuchten.

### 5. Einrichtung

Die Möbel sind aus einfachen Grundformen aufgebaut (Quader, Zylinder, Kugeln) und als wiederverwendbare Bausteine angelegt: `bed()`, `sofa()`, `counter()`, `wardrobe()`, `vanity()` und so weiter. Jedes Möbelstück wird mit Position und Drehung im Raum platziert, mit realistischen Maßen und Abständen:

| Raum | Fläche | Einrichtung |
|---|---|---|
| Hauptschlafzimmer | 17,4 m² | Doppelbett, Nachttische, Sessel, Kommode |
| Ankleide | 5,7 m² | Schrankwände, Hocker, Spiegel |
| Hauptbad | 8,1 m² | Badewanne, Dusche, Doppelwaschtisch, WC |
| Wohnen & Essen | 42,1 m² | Sofa, TV-Lowboard, Regal, Esstisch für 4 |
| Küche | 9,9 m² | Detailmodell: Marmor, Eiche, Anthrazit, Kochinsel, Thermomix (siehe unten) |
| Bad | 5,9 m² | Dusche, Waschtisch, WC |
| WC | 1,7 m² | WC, Handwaschbecken |
| Flur | 4,0 m² | Läufer, Pflanze |
| Technik | 4,3 m² | Waschmaschine, Trockner, Speicher, Regal |
| Schlafzimmer 2 | 16,8 m² | Bett, Kleiderschrank, Schreibtisch |
| Schlafzimmer 3 | 15,0 m² | Bett, Schrank, Schreibtisch, Bücherregal |

### Die Küche als Detailmodell

Die Küche ist bewusst deutlich realistischer ausgearbeitet als der Rest des Hauses. Sie zeigt, wie weit sich ein einzelner Raum im Browser ausarbeiten lässt:

![Küche im Detail](docs/kueche.jpg)

- **Materialien mit echten Reflexionen:** Arbeitsplatte, Rückwand und Insel sind aus Calacatta-Marmor mit Klarlack-Glanz. Dazu kommen grifflose Fronten in mattem Anthrazit, Hochschränke in Eiche, Armatur, Griffe und Barhocker in gebürstetem Messing sowie Edelstahl und schwarze Glaskeramik. Für die Spiegelungen sorgt eine Umgebungsbeleuchtung (Environment Map), die nur auf die Küche wirkt.
- **Abgerundete Kanten und echte Fugen:** Fronten, Geräte und Möbel haben gerundete Kanten statt harter Quader. Zwischen den Fronten liegen 3-mm-Fugen, die Sockel sind zurückgesetzt.
- **Geräte:** Hochschrank mit integriertem Kühlschrank, zwei Einbaubacköfen, ein bündiges Induktionskochfeld mit Topf, eine Dunstabzugshaube aus Edelstahl, eine Unterbauspüle mit Messing-Armatur, eine Espressomaschine und ein Thermomix mit Mixtopf, Deckel, Messbecher und Display.
- **Kochinsel:** Marmorplatte mit Wasserfallkanten, Stauraum zur Küchenseite und drei Barhocker mit Lederpolster auf der Wohnseite. Darüber hängen drei Pendelleuchten aus Opalglas.
- **Details:** offene Eichenregale mit Geschirr, Vorratsgläsern und Kochbüchern, LED-Streifen unter Regalen, Haube und Insel (leuchten im Nachtmodus), Schneidebrett mit Messer, Ölflaschen, Obstschale, ein Tablett mit Wein und großformatige Bodenfliesen in Steinoptik.

### 6. Rundgang und Video

Der Rundgang ist eine Kamerafahrt entlang festgelegter Wegpunkte (`js/haus.js`, Abschnitt *Rundgang*). Jeder Wegpunkt besteht aus Kameraposition, Blickziel, Dauer und optionalem Untertitel:

```js
// [Kamera x,y,z], [Blickziel x,y,z], Dauer (s), Untertitel
[[26.4, EYE, 26], [24, 4, 8], 3.2, 'Wohnen & Essen'],
```

- Kamera und Blickziel laufen auf weichen Kurven (Catmull-Rom) und werden an jedem Wegpunkt sanft abgebremst.
- Die Wege führen durch die Türöffnungen und an den Möbeln vorbei.
- Für den Rundgang wird eine Decke eingeblendet, die nur von unten sichtbar ist. In der Vogelperspektive bleibt das Haus offen.

Das Video entsteht aus genau dieser Kamerafahrt: Die Seite wird Bild für Bild mit 25 fps gerendert, und die Einzelbilder werden mit ffmpeg zu einem MP4 (H.264, 1280×720) zusammengesetzt. So läuft das Video ruckelfrei, unabhängig davon, wie schnell der Rechner ist.

### 7. Bedienung im Browser

- Kamerasteuerung mit Maus und Touch
- Raum-Buttons mit Kamerafahrt in den Raum
- Raumnamen werden über dem Modell eingeblendet und laufen beim Drehen mit
- auf schmalen Bildschirmen zoomt die Kamera automatisch passend heraus

## Technik

- **[three.js](https://threejs.org)** (r147) für die 3D-Darstellung im Browser, liegt lokal in `js/vendor/`
- reines HTML, CSS und JavaScript, ohne Build-Schritt und ohne Server-Logik
- läuft als statische Seite, zum Beispiel über GitHub Pages

```
index.html               Seite und Bedienelemente
css/style.css            Oberfläche
js/haus.js               Grundriss-Daten, Wände, Böden, Möbel, Kamera
js/vendor/               three.js und OrbitControls (MIT-Lizenz)
tools/plan-svg.js        erzeugt den 2D-Kontrollplan aus den Wanddaten
docs/                    Screenshots und digitalisierter Grundriss
```

### Lokal starten

```bash
git clone https://github.com/nicosiegl01/grundriss-zu-3d.git
cd grundriss-zu-3d
python3 -m http.server 8000   # dann http://localhost:8000 öffnen
```

Man kann `index.html` auch einfach per Doppelklick öffnen.

## Für Ihr Projekt

Ihren Grundriss als Skizze, PDF oder Plan setze ich auf die gleiche Weise in ein interaktives 3D-Modell um. Die Einrichtung und der Stil werden dabei auf Ihre Wünsche abgestimmt. Das Ergebnis ist ein Link, den Sie an Kunden, Käufer oder Mieter weitergeben können.
