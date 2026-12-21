# A Christmas card

A card you send as a link. Your friend types their name, holds a gift open, and reads something you wrote for them while a dark valley fills with light.

## See it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open the address it shows. To jump straight to one part while you edit, add `?from=letter` to the address (or `gift`, `messages`, `star`, `finale`). Add `?flat` to the address to see the simpler version that phones without 3D get.

## Make it yours

| What | Where |
| --- | --- |
| How the letter ends, and your name | `signOff` and `signedBy`, near the top of `src/words.ts` |
| How fast the letter types itself | `typingSpeed` in `src/words.ts` |
| Every message, letter, first line and button | `src/words.ts` |
| A private line for one friend | `secretNotes` in `src/words.ts` |
| The music at the end | Replace `src/music/carols.mp3` with another MP3 of the same name |

In the texts, `{name}` turns into the name your friend typed.

Secret notes only appear when that name is typed, but they are part of a public page. Someone who knows how to look through a page's code could find them, so don't put anything truly private there.

## Publish it with GitHub Pages

1. Create a repository on GitHub. With a free account it has to be public for Pages to work.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch.

After a minute or two the card is at `https://your-username.github.io/your-repository/`. Every later push updates it.

The page asks search engines not to list it. Anyone who has the link can still open it.

## What is saved

The typed name, the sound setting and which messages were already shown are kept in your friend's own browser, so they get a different message each time. Nothing is sent anywhere.

## Music

A music box plays "Silent Night" (Franz Xaver Gruber, 1818) while the letter is read. When the star is lit, a piano plays "O Holy Night" (Adolphe Adam, 1847), "The First Noel" and "Auld Lang Syne" (both traditional). The melodies are in the public domain, and the arrangements were made for this card.

The piano is the [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
