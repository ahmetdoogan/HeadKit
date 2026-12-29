# Third-party notices

HeadKit ships the following code and fonts in its browser build. [The complete notices](public/lisanslar.txt) include [HeadKit’s MIT license](LICENSE) and each component’s original copyright statements and license texts. Keep them with the app when redistributing it.

| Component | Version | Purpose | License |
| --- | --- | --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) | 0.180.0 | WebGL rendering | MIT |
| [fflate](https://github.com/101arrowz/fflate) | 0.8.4 | ZIP archives | MIT |
| [Lucide](https://github.com/lucide-icons/lucide) | 1.96.0 | Interface icons | ISC, plus MIT for the listed icons derived from Feather |
| [Barlow Condensed](https://github.com/jpt/barlow) | Fontsource 6.0.0 | Display type | SIL OFL 1.1 |
| [Manrope](https://github.com/googlefonts/manrope) | Fontsource 6.0.0 | Interface type | SIL OFL 1.1 |
| [Mediabunny](https://github.com/Vanilagy/mediabunny) | 1.66.8 | Video export | MPL 2.0 |

## Source availability

HeadKit bundles Mediabunny without source changes. Download the [exact npm archive](https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.8.tgz) and open `package/src/` for the TypeScript source under the Mozilla Public License 2.0. When distributing a modified version of Mediabunny, make the corresponding covered source available under MPL 2.0 and update the source location in the notices.

## Maintaining these notices

The WOFF2 files in `public/fonts/` come from `@fontsource/barlow-condensed` and `@fontsource-variable/manrope`. Both families use Latin and Latin Extended subsets. Keep the copyright and license texts for both fonts.

If the project license changes, refresh the copy in the bundled notices. When updating a browser dependency, check the versions in `package-lock.json`, update this table and the bundled notices, and preserve the license comments in the JavaScript build. Development tools installed by npm are covered by the licenses in their respective packages.
