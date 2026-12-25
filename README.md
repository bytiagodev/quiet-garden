![A crown imperial standing on dark soil, with a line showing its bulb goes 30 cm deep](share.png)

# Quiet Garden

Seven garden flowers: when to plant each one, and how deep.

**[Open the page](https://bytiagodev.github.io/quiet-garden/)**

Each flower stands on the soil, and a line under it shows how deep to plant it. The lines are drawn to scale, 6 pixels for every centimetre, so you can see that a crown imperial goes three times deeper than a crocus.

## How it works

**Pictures without a box.** The paintings are prints on old, yellowed paper. I cleaned the paper to white, and `mix-blend-mode: multiply` does the rest: multiplying a colour by white leaves it unchanged, so the white disappears and only the flower shows. The same crown imperial works on yellow and on white.

**Depths to scale.** Each plant carries two numbers in the HTML:

```html
<li class="plant" style="--stem: .052; --cm: 20">
```

`--cm` is the planting depth. CSS multiplies it by 6 pixels to draw the line. `--stem` says how far the stem is from the middle of the painting, so the line starts where the stem ends.

**Growing on scroll.** The flowers rise out of the soil as they come into view. This is a CSS scroll animation (`animation-timeline: view()`). Browsers without it show the flowers standing still, and so does the page when your system asks for less motion.

**No JavaScript.** Plain HTML and CSS, with the fonts and pictures in the repository.

## Tests

```sh
node --test
```

The tests check that every line is as long as its label says, that every picture has a description and its true size, that the links lead somewhere, and that the colours are readable. They run on every push and need nothing installed except Node.

## Sources

- **Paintings:** Pierre-Joseph Redouté, *Choix des plus belles fleurs*, Paris, 1827 to 1833. Plates [8](https://www.flickr.com/photos/biodivlibrary/7851403200), [10](https://www.flickr.com/photos/biodivlibrary/7851405394), [17](https://www.flickr.com/photos/biodivlibrary/7851412142), [35](https://www.flickr.com/photos/biodivlibrary/7851429834), [59](https://www.flickr.com/photos/biodivlibrary/7851452748), [63](https://www.flickr.com/photos/biodivlibrary/7851455956) and [100](https://www.flickr.com/photos/biodivlibrary/7851487576), scanned by the Biodiversity Heritage Library. Public domain.
- **Planting dates and depths:** the Royal Horticultural Society ([crown imperial](https://www.rhs.org.uk/plants/crown-imperial/growing-guide), [daffodil](https://www.rhs.org.uk/plants/daffodils/growing-guide), [tulip](https://www.rhs.org.uk/plants/tulip/growing-guide), [hyacinth](https://www.rhs.org.uk/plants/hyacinth/growing-guide), [saffron](https://www.rhs.org.uk/herbs/saffron), [dahlia](https://www.rhs.org.uk/plants/dahlia/growing-guide), [tiger flower](https://www.rhs.org.uk/plants/93864/tigridia-pavonia/details)) and [Gardeners' World](https://www.gardenersworld.com/plants/guide-to-bulb-planting-depths/). They are for the British climate.
- **Font:** [Asap](https://github.com/Omnibus-Type/Asap), under the SIL Open Font License.

Made by [Tiago Teixeira](https://bytiago.com/en/).
