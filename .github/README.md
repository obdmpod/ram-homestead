# The Homestead

[Play in your browser](https://obdmpod.github.io/ram-homestead/)

Tap to walk, meet the animals and help Mom in the garden. Open **Requests** to find a friend, look for an item or return it. Use **Reset All Requests** to play again. Your browser saves progress on this device.

## Local play

Run `python3 -m http.server 8088 --bind 127.0.0.1 --directory game` and open [the local game](http://127.0.0.1:8088/).

## Publish

Every push or merge to `main` starts [Publish The Homestead](https://github.com/obdmpod/ram-homestead/actions/workflows/pages.yml). GitHub Actions checks the files and JavaScript syntax, then deploys only `game/` to GitHub Pages. If a check fails, the previous game stays live.

Use `git push origin main` after committing your changes. The optional `./publish.sh` shortcut checks the file list of each new commit before pushing. Keep reference media outside the game and never force-add ignored files.
