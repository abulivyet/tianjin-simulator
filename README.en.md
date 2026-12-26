# Tianjin Simulator · Haihe River Walk

[Explore the river](https://abulivyet.github.io/tianjin-simulator/) · [Watch 45 seconds](https://abulivyet.github.io/tianjin-simulator/media/haihe.mp4) · [中文](README.md)

![The Tianjin Eye at dusk](media/eye.webp)

Take a boat under eight bridges, hop off near Ancient Culture Street or ride the upper deck of a sightseeing bus. This independent adaptation by 开源探物 uses the geometry, materials and player controller from [Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator). The city, street traffic, river route and camera tours are specific to Tianjin.

## Try it

Choose a starting point and press 进入漫游. The Chinese interface supports mouse, keyboard and touch. Use a WebGPU browser with hardware acceleration. The landing page includes four stills and an edited recording of the 8.0 scenery if 3D is unavailable. Mobile performance varies.

Drag to look around, use WASD to move and F to fly or land. Press T for a 90-second flyover, M for the map, G for close-ups, R for rain and V for ambient audio. Select 坐游船 to board the boat. The [bus](https://abulivyet.github.io/tianjin-simulator/play.html#bus) runs a short simulated route near Ancient Culture Street.

## Build and test

Use Node.js 24, npm and the zip tool. From the repository root run the following commands.

```sh
npm ci --ignore-scripts
npm run build
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://localhost:8080/). Keep the entire dist directory together for offline use. Serve its contents over HTTPS for remote access. The gh-pages branch contains the deployed build. See [scene notes](SCENES.md) for sources and optional rendering checks.

The simulated 4.45 km voyage covers part of central Tianjin. Many heights, façades, street details and traffic patterns are estimates. Do not use this model for navigation. Please include device, browser, starting point and steps in [issue reports](https://github.com/abulivyet/tianjin-simulator/issues).

## Credits

[Based on Toronto by Houssam Haidar](https://github.com/hhaidar/toronto-simulator). The program uses the [Toronto Simulator License 1.0](LICENSE), including nonviolence, attribution and corresponding source terms. Distributed without warranty. See [NOTICE](NOTICE) and [audio credits](Audio.md).

[OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Map data and derived databases are distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
