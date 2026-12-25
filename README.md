<div align="center">

![Quiet Garden: a teal shop with a pink awning and pots of flowers outside](images/share.jpg)

**[Visit the shop](https://bytiagodev.github.io/quiet-garden/)**

</div>

Quiet Garden is an invented flower shop. It sells flowers, seeds and old pots, and has a working basket, a rose of the month and a journal. Nothing is for sale and the page sends nothing anywhere.

## How it works

**The page looks like the shop.** The colours come from the painting of the shopfront. The products sit behind window panes under a striped awning, and the rose of the month is written on a chalkboard. The awning is one CSS gradient, cut into scallops with a mask.

**The door sign knows the time.** It reads the visitor's clock and says "Open until 18:00", or when the shop opens next.

**The basket.** Prices are stored in cents, so sums never pick up rounding errors. The basket is kept in the browser with `localStorage`. The two old pots and the watering can are single items, so the basket holds one of each.

**The windows.** Product details and the basket are `<dialog>` elements. The browser closes them with Escape and returns the focus to the button that opened them.

**Without JavaScript** the products, prices, opening hours and journal are all still there. The buttons that would do nothing are hidden.

It is plain HTML, CSS and JavaScript.

## Running it

Open `index.html` in a browser. There is nothing to install.

## Tests

```
node --test
```

They check the door sign at opening and closing time, the basket's sums, that every price on the page matches the price in the basket, and that every picture and link exists. They run on every push.

## Pictures

The shopfront was generated with AI, and its signs were lettered afterwards. The others are paintings from two museums, free to use under CC0. I cropped them, and whitened the paper behind the first five.

| Picture | Painting | Artist |
|---|---|---|
| Cactus | [Turkeyhead Cactus](https://americanart.si.edu/collections/search/artwork/?id=26404) | Mary Vaux Walcott |
| Poppies | [California Poppy](https://americanart.si.edu/collections/search/artwork/?id=25922) | Mary Vaux Walcott |
| Yellow pot | [Pa. German Flower Vase](https://www.nga.gov/artworks/15652), c. 1937 | Max Soltmann |
| Glass pot | [Flower Pot and Base](https://www.nga.gov/artworks/23674), c. 1937 | Janet Riza |
| Narcissus | [Narcissus calathinus](https://www.nga.gov/artworks/205897), 1802/1816 | Pierre-Joseph Redouté |
| Watering can | [Pa. German Watering Can](https://www.nga.gov/artworks/25120), c. 1936 | Margaret Stottlemeyer |
| Roses | [Pink Roses in a Vase](https://www.nga.gov/artworks/140352), 1838 | Attributed to Pierre-Joseph Redouté |
| Maple | [Red Maple](https://americanart.si.edu/collections/search/artwork/?id=26269) | Mary Vaux Walcott |
| Pussy willow | [Pussy Willow](https://americanart.si.edu/collections/search/artwork/?id=26246) | Mary Vaux Walcott |

The Walcott paintings are in the Smithsonian American Art Museum. The others are in the National Gallery of Art, Washington.

More of my work: [bytiago.com](https://bytiago.com/en/)
