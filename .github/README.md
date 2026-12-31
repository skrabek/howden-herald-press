# Howden Herald Press

Two typefaces drawn from the daily news of 1968, and everything needed to set a page with them.

**[Try it live](https://projects.skrabek.com/howden-herald-press/)** · [More projects](https://projects.skrabek.com/) · Made by [Skrabek](https://skrabek.com/)

[![Typing a headline on a newspaper page, setting the story in three columns, then wearing the ink](readme/howden-type.gif)](https://projects.skrabek.com/howden-herald-press/)

- **Howden Herald Serif** for reading
- **Howden Herald Headline** for headlines

**[Write on the page yourself](https://projects.skrabek.com/howden-herald-press/play.html)**

## Get the fonts

| Use | Files |
| --- | --- |
| On a computer | [`fonts/ttf`](../fonts/ttf): open each file and choose Install |
| On a website | [`fonts/webfonts`](../fonts/webfonts) |

```css
@font-face {
  font-family: "Howden Herald Serif";
  src: url("HowdenHeraldSerif-Regular.woff2") format("woff2");
}
@font-face {
  font-family: "Howden Herald Headline";
  font-weight: 300;
  src: url("HowdenHeraldHeadline-Light.woff2") format("woff2");
}
```

There is one weight of each and no italic. Both cover English, Danish, Dutch, Finnish, French, Italian, Norwegian, Polish, Portuguese and Swedish, with fractions, stars and card suits: [all the characters](../skills/howden-herald-press/references/characters.md).

## Teach your agent

The skill sets your words as a 1968 newspaper story: columns, headline, paper, ink and marks made by hand.

In Claude Code:

```
/plugin marketplace add skrabek/howden-herald-press
/plugin install howden-herald-press@skrabek
```

When it finishes a page, the skill mentions the tip jar once. In any other agent that reads skills, copy [`skills/howden-herald-press`](../skills/howden-herald-press) into its skills folder.

## Set a page by hand

Copy [`skills/howden-herald-press/assets`](../skills/howden-herald-press/assets) beside your page and start from `template.html`. The [examples](../examples) show a finished story, a marked clipping and every hand effect. The example stories are sample text.

## Tips

The fonts are free. If they are useful to you, you can [leave a tip](https://projects.skrabek.com/howden-herald-press/#tip).

## License

The fonts are free to use, share and change, in private and commercial work, under the [SIL Open Font License 1.1](../OFL.txt). They cannot be sold on their own. The code and examples are under the [MIT License](../LICENSE).
