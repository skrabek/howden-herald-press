# How a 1968 column was set

These values were measured from daily news pages printed between 1959 and 1968. One em is the size of Howden Herald Serif.

| Setting | On the page | In the stylesheet |
| --- | --- | --- |
| Line height | 0.88 to 0.96 em | 0.96 |
| Column width | 11.7 to 13.1 em, 28 to 30 characters | three columns on a desktop, two from 620 px, one up to 26 em on a phone |
| Between columns | a thin vertical rule | 1.15 em with a 1 px rule |
| Indent | 0.78 to 0.89 em, first paragraph included | 0.88 em |
| Space between paragraphs | none | none |
| Alignment | justified, last line flush left | the same |
| Hyphenation | about one line in four | words of six letters or more, two before the break, three after |
| Wide feature columns | 20 to 24 em, indent 1.4 to 1.8 em | `hh-wide`: 23 em, indent 1.5 em |

## Why the lines look the way they do

The casting machine filled each line by pushing wedges up between the words. A short line got wide word spaces, not looser letters. Uneven word spacing is correct here: do not smooth it with letter spacing.

## Habits of the page

- Headlines capitalize each main word, two or three lines deep.
- Wire stories open with the place in capitals and the agency in brackets.
- Bylines sit above a smaller credit in square brackets.
- Longer stories are divided by short crossheads, shown in capitals.
- Three stars or diamonds separate short items, and the next item opens with a few words in capitals.
- A short tapered rule ends a story.

Use these only where the supplied text already has the words for them.

## Changing the size

Set `font-size` on `.hh-article`. Everything else is in em and follows. At true newspaper size the type would be about 14 px, which is too small to read comfortably on a screen.
