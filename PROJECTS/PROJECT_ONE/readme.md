# Un toit pour toustes

[Live version](https://nounoune666.github.io/CART353/PROJECTS/PROJECT_ONE/index.html)

An interactive map game about landlord ownership in the Villeray neighbourhood of Montréal.

Project by Amélie Barrette / Nou Noune, for CART 353 at Concordia University.

## Concept

Montréal is full of apartment buildings, and a small number of landlords own many of them. In this game, the player visits the buildings of the largest private landlords on the map and unionizes them, one by one. When every building of a landlord is unionized, that landlord is defeated. The game is won when all the landlords are defeated.

![screenshot](image.png)
![screenshot](image-1.png)

## How to play

1. Look at the map: each house icon is a building owned by one of the landlords listed in the side panel.
2. Click a house to open its popup (landlord, address, number of units, union status).
3. Press **Unionize!** in the popup. The icon changes and the counters update.
4. In the side panel, follow each landlord's progress (for example, 1/3 unionized). When all their buildings are unionized, the landlord is marked as fully unionized.
5. Unionize every building to win.

## How it works

- The building data comes from `data/villeray_2026.json` (12,657 entries).
- The code groups the entries by owner and keeps only the owners with at least 30 units in total (`minUnits` in `js/projectOne.js`).
- Social housing, co-ops and non-profits (OBNL) are left out, as well as entries with no owner name or no units.
- Entries at the same position (for example, several suites in one building) are merged into a single icon, and their units are added together.
- Each building is a Leaflet marker with a popup. The side panel is built from the same data.

## Built with

- [Leaflet](https://leafletjs.com/) 1.9.4 (map, markers and popups)
- [MapTiler SDK](https://docs.maptiler.com/sdk-js/) and the [Leaflet MapTiler plugin](https://docs.maptiler.com/leaflet/) (map design)
- HTML, CSS and JavaScript
- Google Fonts: Inconsolata, Redaction 35


## Project structure

```
projectOne.html
css/
    projectOne.css
js/
    projectOne.js
data/
    villeray_2026.json
img/
    house.png
    smiley.png
```

## MapTiler API key

The map uses a MapTiler API key in `js/projectOne.js`. I created my key at [maptiler.com](https://www.maptiler.com/)

## Ideas for future 

- **Choosing the difficulty:** a slider in the title bar to pick the minimum number of units, so players can play with fewer or more landlords.
- **Units on the map:** the number of apartments shown on each house icon.
- **French version** 
- **New game button:** restart the game without reloading the page.
- **More neighbourhoods:** the same game with data from all areas of Montréal.
- **Ressources:** ressources such as food banks and community centers and adding interaction with these.
- **CSS:** Further styling.

## Credits

- Design, code and concept: Nou Noune
- Data: kindly provided by the author of [fuckmylandlord.net](https://fuckmylandlord.net/montreal)
- Map design: MapTiler, Leaflet and OpenStreetMap contributors
- Slider: [Slider design code from w3schools] (https://www.w3schools.com/howto/howto_js_rangeslider.asp)
- Sabine: for her help.
- AI was used to better understand programming concepts and suggest ressources.