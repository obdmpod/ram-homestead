# The Ramirez Homestead

[Play in your browser](https://obdmpod.github.io/ram-homestead/)

Tap to walk, meet the animals and help Mom in the garden. Open **Requests** to find a friend, look for an item or return it. Use **Reset All Requests** to play again. Your browser saves progress on this device.

## Local play

Run `python3 -m http.server 8088 --bind 127.0.0.1 --directory game` and open [the local game](http://127.0.0.1:8088/).

## Publish

Commit changes on `main`, then run `./publish.sh` from the project root. The script checks the committed file list and pushes the source and the game-only `gh-pages` branch together. GitHub Pages serves the root of `gh-pages`. There is no build step.
