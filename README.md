# Bunny Bounce

[Play Bunny Bounce](https://bsnooks.github.io/bunny-bounce/)

Bunny hops automatically. Hold the left and right buttons to steer, or choose **Settings → Tilt** on a phone. Tap **Bounce!** to jump higher and reach a friendly cat. Each cat chases away the wolf below it. Ten carrots earn an extra heart, and falling is safe.

Every 100 m brings a new scene, from Sunny Meadow to Cherry Grove, Sunset Sands, Snowy Stars and finally Fire Peak at 400 m. Bounce spends as many carrots as the level number. Wolves hop between two ledges in levels 2, 4 and 5. Ledges glide sideways in levels 3–5, carrying the carrots, cats and wolves. Fire Peak has more wolves than the other levels. Land on the family’s platform at 500 m to rescue the bunnies and win.

A red pulse and a broken heart show when a wolf costs Bunny a heart. At Game Over, choose one or three hearts to continue from your last safe ledge. You keep your carrots and highest point, with a protective bubble for the first 2.5 seconds.

Select **Levels** on the home screen or while paused to practice. Starting above 0 m gives you enough carrots for one Bounce and leaves your best score unchanged.

On a keyboard, steer with the arrow keys and press Space to bounce. To install the game on a phone, open the game link in Safari or Chrome and choose **Add to Home Screen** or **Install app**.

## Development

The files in `dist/` are the editable game source and the complete static website. There are no build dependencies.

- Run `node test.mjs` with Node.js 24 to test the game logic, Play button, controls and offline assets.
- Open the URL with `#damage` and leave the controls alone to try the hit animation and Game Over choices in a practice run.
- To test the ending, open the game with `#rescue` at the end of the URL. This practice run starts at 498 m with enough carrots for one Bounce.
- Run `python3 -m http.server 3000 --directory dist` and open http://localhost:3000/ to play locally.
- Keep asset paths relative so the game works under `/bunny-bounce/`. Keep the asset list in `dist/sw.js` in sync with the page.
- The home screen shows the version in the bottom right. The last number is the GitHub Actions run number on Pages. For local previews, use `node version.mjs 0` or another preview number to update the label, asset URLs and offline cache together.

## Publishing

Push to `main` to run the tests and publish `dist/` through [GitHub Actions](https://github.com/bsnooks/bunny-bounce/actions/workflows/pages.yml). You can also rerun the workflow manually from the Actions tab on `main`. The Pages source in repository settings is **GitHub Actions**.

The repository includes the [Apache 2.0 license](LICENSE). Font licenses are included for [Fredoka](dist/Fredoka-LICENSE.txt) and [Cherry Bomb One](Cherry-LICENSE.txt).
