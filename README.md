# ⚔️ YouTube Lightsaber Player (2026 update)

<p align="center">
  <a href="https://raw.githubusercontent.com/premiumsmart/youtube-lightsaber-player/main/youtube-lightsaber-player.user.css"><img alt="Install this version with Stylus" src="https://img.shields.io/badge/Install%20this%20version%20with%20Stylus-116b59?style=for-the-badge"></a>
  <a href="#po-polsku"><img alt="Instrukcja po polsku" src="https://img.shields.io/badge/Instrukcja%20po%20polsku-dc143c?style=for-the-badge"></a>
</p>

![The style on the 2026 YouTube player](docs/after.png)

<sub>Preview rendered by the mock test with YouTube's current player stylesheet.</sub>

Star Wars lightsabers on the YouTube player: the progress bar, the volume slider and the quality badge next to
the settings gear glow like lightsabers, and every color can be changed. An updated fork of the 2016 style
by **Amavir**, fixed for the YouTube player as of December 2026.

## Install

1. Install the **Stylus** extension:
   [Chrome, Edge, Opera](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne)
   or [Firefox](https://addons.mozilla.org/firefox/addon/styl-us/).
2. Open the style file
   **[youtube-lightsaber-player.user.css](https://raw.githubusercontent.com/premiumsmart/youtube-lightsaber-player/main/youtube-lightsaber-player.user.css)**
   (or click the green button above). Stylus opens its install page.
3. Keep **Check for updates** ticked and click **Install style**.

Done. Stylus updates the style from this repository by itself (by default it checks once a day).

> [!IMPORTANT]
> Install this version from the link above, not the original from userstyles.org. The original is the
> 2016 version: it is partly broken on the new player and never turns into this version, because Stylus
> treats them as two separate styles. Already have the original? Delete it in Stylus after installing
> this one, otherwise both run at once.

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
| HD settings gear display size | Long (40 px); the other choice is Short (20 px) |

## Testing

`test/mockup-test.cjs` renders the player controls with YouTube's current player stylesheet, with and
without the 2026 block, saves screenshots and checks the computed styles (progress bar glow, gear badge,
volume saber, fullscreen).

```sh
npm i -g playwright && playwright install chromium   # once
node test/mockup-test.cjs                            # downloads the current www-player.css
```

When YouTube changes the player again: run the test, compare the screenshots in `test/output/`,
fix the style, raise `@version` and commit. Stylus treats a higher `@version` as an update.

## Credits and license

- Original style (2016): **Amavir**,
  [userstyles.org/styles/122170](https://userstyles.org/styles/122170/star-wars-youtube-lightsaber-player),
  archived copy in the [USO Archive](https://uso.kkx.one/style/122170).
- 2026 update: [premiumsmart](https://github.com/premiumsmart).
- License: [CC BY-SA 4.0](LICENSE), the same as the original. The changes are described above
  and in the commit history.

Star Wars is a trademark of Lucasfilm Ltd. This project is not affiliated with Lucasfilm, Disney or YouTube.

## Po polsku

Zaktualizowany fork stylu **Star Wars | Youtube Lightsaber Player** (autor: Amavir, 2016), poprawiony pod
odtwarzacz YouTube z grudnia 2026. Pasek postępu, suwak głośności i znaczek jakości przy zębatce wyglądają
jak świecące miecze świetlne, a kolory da się zmienić.

### Instalacja

1. Zainstaluj rozszerzenie **Stylus**:
   [Chrome, Edge, Opera](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne)
   albo [Firefox](https://addons.mozilla.org/firefox/addon/styl-us/).
2. Otwórz plik stylu
   **[youtube-lightsaber-player.user.css](https://raw.githubusercontent.com/premiumsmart/youtube-lightsaber-player/main/youtube-lightsaber-player.user.css)**
   (albo kliknij zielony przycisk na górze strony). Stylus otworzy swoją stronę instalacji.
3. Zostaw zaznaczone **„Sprawdź aktualizacje”** i kliknij **„Zainstaluj styl”**.

Gotowe. Nowe wersje Stylus pobierze sam z tego repozytorium (domyślnie sprawdza raz na dobę).

> [!IMPORTANT]
> Instaluj tę wersję z linku powyżej, a nie oryginał z userstyles.org. Oryginał to wersja z 2016 roku:
> na nowym odtwarzaczu działa tylko częściowo i nigdy nie zmieni się w tę wersję, bo dla Stylusa to dwa
> osobne style. Masz już oryginał? Po instalacji tej wersji usuń go w Stylusie, inaczej będą działać oba naraz.

### Co poprawia aktualizacja 2026

- poświata paska postępu (nowy odtwarzacz ją ucinał),
- miecz przy zębatce także dla znaczków HDR i „1080p Premium”,
- na pełnym ekranie miecz przy zębatce zamiast małego czerwonego klocka w rogu,
- ciągły miecz głośności na pełnym ekranie.

### Kolory i rozmiar

Kliknij ikonę Stylusa na YouTube, a potem zębatkę przy stylu. Zmienisz tam kolory mieczy i długość mieczyka
przy zębatce (40 albo 20 px).
