# Il presepe vivo: Christmas greeting, 9:16, 48.6 s

**Idea.** It is 8 pm on 24 December, guests are coming, and the statuettes of
the real nativity scene panic about the mess. Each blames somebody else until
the angel says who to call. White gloves tidy everything away, the comet lights
up, and the whole nativity says Buon Natale.

| Bars | Picture | Words |
| --- | --- | --- |
| 0-11 | Seven corners of the nativity, one speaker at a time, drawn clutter everywhere | speech bubbles |
| 12-13 | The angel | Calma, ragazzi. C'è Casa in Ordine! |
| 14-17 | The clutter flies into the box, one corner a bar | Piatti, Cucina, Tavola, Tutto |
| 18-21 | Comet and Holy Family, slow and quiet | Buon Natale, da Dalia, Surinay e tutto il presepe |
| 22-26 | Card with the logo; the sleeper wakes too late | Preventivo gratuito e senza impegno |

**Rules.** Jokes belong to the shepherds and animals; the Holy Family is never
moved or made to speak. Claims are only those of the website: the quote is free
and without obligation.

**Look.** The clips are only 480x864, so enlarged statuettes were unreadable.
The cast is therefore redrawn large in `cast.js`, in the website's style, after
the real statuettes (same clothes, hats and props). The real nativity stands
behind them, bright and out of focus (`scenes.py`). The Holy Family is the real
one: about 16 neighbouring video frames aligned and averaged, enlarged with
Real-ESRGAN, and shown as a photograph at a size where it stays sharp.

**Sound.** An original tarantella at 132 bpm, in A minor during the mess and A
major once it is tidy; the greeting plays the same tune slowly. Each statuette
speaks through its own instrument.

**Build.** `LIB=/path/to/lemo-opuscar sh build.sh`. `timeline.js` holds every
time, for picture and sound alike.
