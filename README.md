# Vom 2D-Grundriss zum interaktiven 3D-Modell

Aus einem einfachen 2D-Grundriss wird ein begehbares, komplett eingerichtetes 3D-Modell, das direkt im Browser läuft. Man braucht dafür keine Installation, kein Plugin und keine App.

**Live-Demo:** https://nicosiegl01.github.io/grundriss-zu-3d/

![Übersicht des 3D-Modells](docs/ansicht-uebersicht.png)

## Das Ergebnis

- **Maßstabsgetreu:** Außenmaße 15,84 × 9,14 m (ca. 145 m²), alle Räume mit Fläche
- **Komplett eingerichtet:** Betten, Sofa, Küche mit Kochinsel, Bäder, Schränke, Pflanzen, Veranda und Garten
- **Interaktiv:** drehen, zoomen und verschieben, mit Maus oder Touch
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
| Küche | 9,9 m² | L-Küche, Kühlschrank, Kochinsel mit Barhockern |
| Bad | 5,9 m² | Dusche, Waschtisch, WC |
| WC | 1,7 m² | WC, Handwaschbecken |
| Flur | 4,0 m² | Läufer, Pflanze |
| Technik | 4,3 m² | Waschmaschine, Trockner, Speicher, Regal |
| Schlafzimmer 2 | 16,8 m² | Bett, Kleiderschrank, Schreibtisch |
| Schlafzimmer 3 | 15,0 m² | Bett, Schrank, Schreibtisch, Bücherregal |

### 6. Bedienung im Browser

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
