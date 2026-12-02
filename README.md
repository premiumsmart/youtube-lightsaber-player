# ⚔️ YouTube Lightsaber Player (2026 update)

[![Install with Stylus](https://img.shields.io/badge/Install%20with-Stylus-116b59)](https://raw.githubusercontent.com/premiumsmart/youtube-lightsaber-player/main/youtube-lightsaber-player.user.css)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC%20BY--SA%204.0-lightgrey)](LICENSE)

Updated fork of **Star Wars | Youtube Lightsaber Player** by **Amavir**
([userstyles.org #122170](https://userstyles.org/styles/122170/star-wars-youtube-lightsaber-player), 2016),
fixed for the YouTube player as of December 2026.

The progress bar, the volume slider and the quality badge next to the settings gear become glowing lightsabers.
Every colour can be changed.

![The style on the 2026 YouTube player](docs/after.png)

<sub>Rendered by the mock test: the player controls styled with YouTube's real player stylesheet.
The gear icon is drawn by the test.</sub>

## Install

1. Install [Stylus](https://github.com/openstyles/stylus) (Chrome, Edge, Opera, Firefox).
2. Click **Install with Stylus** above. Stylus opens its install page: keep **Check for updates** ticked
   and click **Install style**.
3. Stylus remembers where the style came from: it checks this repository for new versions (by default once
   a day) and installs them. To check sooner, use the update check in the Stylus manager.

Already have the original (from userstyles.org or the USO Archive)? It does not turn into this version
by itself, because Stylus treats it as a separate style. Install this one, then delete the original
in Stylus, otherwise both run at once.

## What the 2026 update fixes

YouTube's new player (the "delhi" look) broke parts of the original style:

| Part | Original style on the 2026 player | Updated |
|---|---|---|
| Progress bar | glow clipped by `overflow: hidden` | glowing saber |
| HDR and "1080p Premium" badges | YouTube's own small badge | saber next to the gear |
| Gear badge in fullscreen | small red block in the corner | saber next to the gear |
| Volume slider in fullscreen | gap between the slider edge and the handle | continuous saber |

The original style on the 2026 player, for comparison (no glow on the progress bar):

![The original style on the 2026 YouTube player](docs/before.png)

The original CSS is unchanged. The fixes are one block at the end of the file, and the commit history
shows the imported original and each change.

## Options

Open the Stylus popup on YouTube and click the gear next to the style.

| Option | Default |
|---|---|
| Video progress bar color | `#5099FF` |
| Volume slider | `#ED0000` |
| Checked item | `#5099FF` |
| Unchecked item | `#ED0000` |
| HD settings gear display | `#ED0000` |
| HD settings gear display size | Long (40 px), Short (20 px) |

## Testing

`test/mockup-test.cjs` renders the player controls with YouTube's current player stylesheet, with and
without the 2026 block, saves screenshots and checks the computed styles (progress bar glow, gear badge,
volume saber, fullscreen).

```sh
npm i -g playwright && npx playwright install chromium   # once
node test/mockup-test.cjs                                  # downloads the current www-player.css
```

When YouTube changes the player again: run the test, compare the screenshots in `test/output/`,
fix the style, raise `@version` and commit. Stylus treats a higher `@version` as an update.

## Credits and license

- Original style: **Amavir**,
  [userstyles.org/styles/122170](https://userstyles.org/styles/122170/star-wars-youtube-lightsaber-player),
  archived copy in the [USO Archive](https://uso.kkx.one/style/122170).
- 2026 update: [premiumsmart](https://github.com/premiumsmart).
- License: [CC BY-SA 4.0](LICENSE), the same as the original. The changes are described above
  and in the commit history.

Star Wars is a trademark of Lucasfilm Ltd. This project is not affiliated with Lucasfilm, Disney or YouTube.

## 🇵🇱 Po polsku

Zaktualizowany fork stylu **Star Wars | Youtube Lightsaber Player** (autor: Amavir, 2016), poprawiony pod
odtwarzacz YouTube z grudnia 2026. Pasek postępu, suwak głośności i znaczek jakości przy zębatce wyglądają
jak świecące miecze świetlne, a kolory da się zmienić.

**Instalacja:** zainstaluj [Stylus](https://github.com/openstyles/stylus), kliknij **Install with Stylus**
na górze strony, zostaw zaznaczone „Sprawdź aktualizacje” i kliknij „Zainstaluj styl”. Stylus zapamięta,
skąd jest styl, i sam pobierze z tego repozytorium nowe wersje (domyślnie sprawdza raz na dobę).

**Masz oryginał** (z userstyles.org albo z archiwum USO)? Nie zamieni się on sam w tę wersję, bo dla Stylusa
to osobny styl. Zainstaluj tę wersję, a oryginał usuń w Stylusie, inaczej będą działać oba naraz.

**Poprawki 2026:** poświata paska postępu (nowy odtwarzacz ją ucinał), miecz przy zębatce także dla znaczków
HDR i „1080p Premium”, miecz zamiast małego klocka na pełnym ekranie i ciągły miecz głośności na pełnym ekranie.
