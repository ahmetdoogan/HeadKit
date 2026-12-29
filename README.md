![HeadKit — Football portrait studio](docs/headkit.jpg)

[**Türkçe**](README.tr.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

HeadKit is a browser-based character editor for illustrated football portraits. Start from one of 24 players, turn the head, change the expression, or generate a whole squad. The artwork is drawn in code on layered 3D meshes and rendered with Three.js.

The current editor is in Turkish. The steps below include the exact button labels. Portraits and saved players stay on your device.

![Editing an expression in the HeadKit studio](docs/studio.jpg)

## Run locally

Use Node.js 22.12 or later, npm and a browser with WebGL 2 support. If you already have the source, run the last two commands from the project directory.

```sh
git clone https://github.com/ahmetdoogan/HeadKit.git
cd HeadKit
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). The start command builds the app before serving it. Restart it after source changes.

- **Offline copy** — Run `npm run offline` to build a single `dist/HeadKit.html` with the app, fonts, thumbnails and notices embedded. Some browsers restrict local file storage or downloads.
- **Static site** — Run `npm run build` and serve the contents of `public/` together over HTTP or HTTPS.
- **Tests** — Run `npm test` for face generation, feature locks, expressions, motion, meshes, ZIP archives and the thumbnail inventory.

## Make a squad

1. Open **Hazır oyuncular** for the lineup. Choose a player, drag the portrait to look around and try **Mimik** for expressions. The head is designed for turns up to 26° to either side.
2. Choose **Karıştır** to change the face. Use the adjacent settings button to lock features. **Arka planı da karıştır** also changes the scene and its color. The default keeps your background.
3. Open **Toplu üret**, enter a count from 1 to 50, and press **Üret**. The batch uses the current locks, country and position. Players get sequential names and shirt numbers. The two checkboxes vary backgrounds and kits independently.
4. Pick faces using the check marks. You can combine results, presets and saved players in one selection. **Tümünü seç** selects the visible list. **Kadroya ekle** saves the selection in this browser.
5. Choose **ZIP indir**. Export PNG portraits, editable JSON files, or both. Matching pairs use the same filename stem. **Şeffaf arka plan** removes the background from the PNGs.

![Generated players selected for export](docs/batch.jpg)

**Keep your work.** Generated previews last until you refresh or close the page. Saved players in **Kadrom** use local browser storage on this site. Save JSON backups before switching devices, clearing browser data or moving to a different site. To restore a player, extract its JSON from the ZIP and use the folder button (**Oyuncu dosyası aç**) in the studio toolbar.

## Output

| Format | What you get |
| --- | --- |
| PNG | 512, 1024 or 2048 px square, with a scene or transparency. Batch portraits use the front view and each player’s expression. Use **Dışa aktar** for the current individual pose. |
| JSON | A player recipe with appearance, kit, expression and motion settings. |
| ZIP | One archive of selected players. Choose PNG, JSON or both. |
| Video | A single animation at 30 fps. MP4 or WebM depends on browser codec support. Try **Klip** to arrange a 12-second sequence. |

For a large batch on a phone, start with 512 px. Rendering takes place locally and memory use increases with image size.

## How it works

- [Artwork](src/art/model.js) builds the head, facial features, hair, accessories, shirt and scene. [Casting](src/art/casting.js) selects related facial proportions.
- [Renderer](src/three.js) draws textured geometry with an orthographic camera. [Pose controls](src/art/pose.js) animate expressions, gaze and breathing.
- [Squad editor](src/ui/batch.js) manages selection across tabs. [Batch rendering](src/ui/batch-render.js) reuses a renderer and writes files to a ZIP one player at a time.

## Made with HeadKit

Built a game, a team sheet or a squad you like? Feel free to share a screenshot or link in a GitHub issue titled **Made with HeadKit**. Sharing is optional.

HeadKit’s original code is distributed under the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for bundled fonts and libraries.
