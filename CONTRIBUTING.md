# Contributing to HeadKit

Bug reports, examples and pull requests are welcome. English and Turkish are both fine.

## Reproduce a problem

Include the browser, device, steps and expected result. For a portrait problem, attach a screenshot and the smallest JSON example that shows it. Remove personal names or data you do not want to share publicly.

## Propose a change

1. Fork the project and create a branch for one change.
2. Install dependencies with `npm ci` and start the editor with `npm start`.
3. Run `npm test` and `npm run offline`. For a change to the editor, try both a narrow phone layout and a desktop layout.
4. Open a pull request explaining what changed and how you checked it. Include before and after images for visual changes.

## Language and player data

Use `t(turkish, english)` from `src/ui/i18n.js` for interface text, including accessible labels and messages. Evaluate the text when the control renders. Try both languages using the toolbar menu. To add a portrait option, append its name in `src/art/catalog.js` and its English label at the same index in `src/ui/options.js`. Saved player files refer to these indices. Keep user-entered names intact.

## Artwork and export

For portraits, check the front and both side views, blinking and a wide smile. Preserve existing player JSON where possible. New catalogue entries should keep previous indices stable. Regenerate affected thumbnails with a command such as `npm run thumbs -- hair`.

For selection and ZIP changes, try selecting across tabs, cancelling a download and reloading an exported JSON. Confirm that a transparent PNG keeps its alpha channel.

Please contribute only material you have permission to share. Code contributions are offered under this project’s MIT license. Document licenses for any new dependencies or assets.
