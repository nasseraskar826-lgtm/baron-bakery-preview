/* Baron Bakery — all menu + builder content lives here.
   Prices come from the shop menu (Drive "mobile.pdf"). Lines marked TODO are placeholders to confirm with the client. */

window.BARON = {
  /* only used by the cart: which branch gets the WhatsApp order */
  branches: [
    { id: "barouk", name: "Al Barouk", area: "Main Road, Barouk View Center, Mount Lebanon", hours: "Mon – Sun · 8:00 am – 11:00 pm", phones: ["71 796 861", "25 241 699"], wa: "96171796861", geo: "33.709884,35.6761423" },
    { id: "aley", name: "Aley", area: "Industrial Zone, Aley, Mount Lebanon", hours: "Mon – Sun · 8:00 am – 11:00 pm", phones: ["79 065 622", "25 559 259"], wa: "96179065622", geo: "33.7989581,35.6093618" },
    { id: "jamhour", name: "Jamhour", area: "Jamhour, Baabda", hours: "Coming soon", soon: true, phones: [], wa: "", geo: "33.8291946,35.5733531" },
  ],

  /* ---------------- MENU ---------------- */
  menu: {
    pizza: {
      title: "Pizza", ar: "بيتزا",
      intro: "Each pie is a work of art — fresh ingredients, oven-fired. Every one can be customized in the Pizza Lab.",
      items: [
        { id: "margherita", name: "Margherita", desc: "Tomato sauce, cheeses, oregano", price: 12, img: "pizza-margherita" },
        { id: "fourcheese", name: "Four Cheeses", desc: "Red Italian base, roquefort, cheddar, mozzarella, akkawi, oregano", price: 14, img: "pizza-fourcheese" },
        { id: "pepperoni", name: "Pepperoni", desc: "Italian red base, cheeses, pepperoni slices, oregano", price: 14, img: "pizza-pepperoni" },
        { id: "bbqchicken", name: "Barbecue Chicken", desc: "Italian BBQ base, chicken, corn, mozzarella, cheddar, kashkaval, BBQ topping", price: 14, img: "pizza-bbqchicken" },
        { id: "telyenipesto", name: "Telyeni Pesto", desc: "Pesto sauce, telyeni, corn, mozzarella, cheddar", price: 14, img: "pizza-pestochicken" },
        { id: "lebanese", name: "Lebanese", desc: "Lebanese pizza sauce, mushrooms, corn, olives, pepper, cheeses, ham", price: 12, img: "pizza-lebanese" },
        { id: "turkeycheese", name: "Turkey & Cheese", desc: "Red Italian base, cheese, smoked turkey, oregano", price: 13, img: "pizza-turkeycheese" },
        { id: "pestochicken", name: "Pesto Chicken", desc: "Pesto base, grilled chicken, cheeses, basil, pesto topping", price: 16, img: "pizza-pestochicken" },
        { id: "bacon", name: "Bacon", desc: "Red Italian base, cheeses, bacon, oregano", price: 16, img: "pizza-bacon" },
        { id: "neapolitan", name: "Neapolitan", desc: "Tomato sauce, mozzarella di bufala, oregano", price: 16, img: "pizza-neapolitan" },
        { id: "bresaola", name: "Bresaola", desc: "Truffled Italian base, cheeses, bresaola, rocca", price: 17, img: "pizza-bresaola" },
        { id: "salami", name: "Salami", desc: "Red Italian sauce, cheeses, salami, pepper, olives, oregano", price: 15, img: "pizza-salami" },
        { id: "vegetarian", name: "Vegetarian", desc: "Lebanese tomato sauce, mushrooms, corn, olives, cheeses, pepper", price: 11, img: "pizza-vegetarian" },
      ],
    },
    baked: {
      title: "Baked Delights", ar: "معجنات",
      intro: "Oven-fired manakish, kaak and bites. Add fresh veggies or extra cheese to any of them.",
      items: [
        { name: "Manouche Cheese", desc: "Single $2.83 · Veggie $3.15 · 3 cheeses $3.42 · 4 cheeses $3.80", price: 2.83, from: true, img: "baked-cheese" },
        { name: "Zaatar", price: 1.36, img: "baked-zaatar" },
        { name: "Keshek", price: 1.80, img: "baked-keshek" },
        { name: "Coktail", desc: "Cheese & zaatar", price: 2.20, img: "baked-coktail" },
        { name: "Sejouk Cheese", price: 5.71, img: "baked-sejouk" },
        { name: "Lahme B'ajin", desc: "Plain $2.17 · With cheese $3.80", price: 2.17, from: true, img: "baked-lahme" },
        { name: "Manouche Duplex", desc: "Cheese & zaatar $3.50 · 3 cheeses $4.30 · 4 cheeses $4.50 · Cheese & ham $3.80", price: 3.50, from: true, img: "baked-duplex" },
        { name: "Bouchettes", desc: "Cheese, zaatar, keshek, lahme, spinach, pizza, pepperoni, sejouk", price: 0.20, from: true, img: "baked-bouchettes" },
        { name: "Kaaki Traboulseye", desc: "3 cheeses, 4 cheeses, cheese & kafta, cheese & pepperoni, kafta", price: 4.30, from: true, img: "baked-traboulseye" },
        { name: "Kaaki Asrouneye", desc: "Zaatar, cheese & ham, 3 / 4 cheeses, labne & veggies, picon", price: 2.00, from: true, img: "baked-asrouneye" },
        { name: "Ftiri Spinach", price: 1.40 },
        { name: "Saroukh", desc: "2 / 3 / 4 cheese — $4.00 / $4.40 / $5.11", price: 4.00, from: true },
        { name: "Meshtah", desc: "Zaatar & khodra $2.20 · Zaatar & cheese $4.00 · Keshek & khodra $3.15 · Cheese $4.20 · Lahem b'ajin $4.00", price: 2.20, from: true },
        { name: "Manouche Bayd Bawarma", price: 4.80 },
        { name: "Manouche Mhammara", price: 1.68 },
        { name: "Manouche Cheese & Chatta Harra", price: 2.70 },
        { name: "Manouche Nutella", price: 5.00 },
      ],
    },
    charcuterie: {
      title: "Charcuterie", ar: "لحوم وأجبان",
      intro: "Our cheeses and cold cuts — add any of them to a pizza, a manouche or an open croissant.",
      items: [
        { id: "manchego", name: "Manchego", price: 4.0, img: "../lab/chip/manchego", kind: "cheese" },
        { id: "emmental", name: "Emmental Suisse", price: 3.9, img: "../lab/chip/emmental", kind: "cheese" },
        { id: "goudacumin", name: "Gouda Cumin", price: 2.5, img: "../lab/chip/goudacumin", kind: "cheese" },
        { id: "provolone", name: "Provolone", price: 3.0, img: "../lab/chip/provolone", kind: "cheese" },
        { id: "edam", name: "Edam", price: 1.7, img: "../lab/chip/edam", kind: "cheese" },
        { id: "smokedcheddar", name: "Smoked Cheddar", price: 1.8, img: "../lab/chip/smokedcheddar", kind: "cheese" },
        { id: "roquefort", name: "Roquefort", price: 3.1, img: "../lab/chip/roquefort", kind: "cheese" },
        { id: "sejouk", name: "Sejouk", price: 4.0, img: "../lab/chip/sejouk", kind: "meat" },
        { id: "jambon", name: "Jambon", price: 3.3, img: "../lab/chip/jambon", kind: "meat" },
        { id: "turkey", name: "Turkey", price: 4.2, img: "../lab/chip/turkey", kind: "meat" },
        { id: "bacon", name: "Bacon", price: 4.0, img: "../lab/chip/bacon", kind: "meat" },
        { id: "telyeni", name: "Telyeni", price: 1.8, img: "../lab/chip/telyeni", kind: "meat" },
        { id: "bresaola", name: "Bresaola", price: 5.5, img: "../lab/chip/bresaola", kind: "meat" },
        { id: "salami", name: "Salami", price: 3.3, img: "../lab/chip/salami", kind: "meat" },
        { id: "pepperoni", name: "Pepperoni", price: 3.05, img: "../lab/chip/pepperoni", kind: "meat" },
        { id: "mortadella", name: "Mortadella", price: 2.3, img: "../lab/chip/mortadella", kind: "meat" },
      ],
    },
    bakery: {
      title: "Croissants & Bread", ar: "كرواسان وخبز",
      intro: "Buttery croissants, French rustics and buns — baked every morning.",
      items: [
        { name: "Croissant Cheese", price: 2.17, img: "cr-cheese" },
        { name: "Croissant Zaatar", price: 1.84, img: "cr-zaatar" },
        { name: "Croissant Zaytoun", price: 2.00, img: "cr-plain" },
        { name: "Croissant Chocolate", price: 2.45, img: "cr-chocolate" },
        { name: "Croissant Chocolate + Topping", desc: "Pistachio or Lotus", price: 3.00, img: "cr-pistachio" },
        { name: "Pain de Campagne", price: 1.65, img: "br-campagne" },
        { name: "Ciabatta", price: 1.50, img: "br-ciabatta" },
        { name: "Baguette", price: 1.50, img: "br-baguette" },
        { name: "Kaaki Asrouneye", price: 1.35, img: "br-asrouneye" },
        { name: "Kaaki Traboulseye", price: 1.08, img: "baked-traboulseye" },
        { name: "Fajita Bun", price: 0.50, img: "br-fajita" },
        { name: "Burger Bun", price: 0.50, img: "br-burger" },
        { name: "Cereal Bun", price: 0.50, img: "br-cereal" },
      ],
    },
    drinks: {
      title: "Drinks", ar: "مشروبات",
      intro: "Hot, iced and frappé. Regular / Large.",
      items: [
        { name: "Espresso Single", price: 0.81 }, { name: "Espresso Double", price: 1.08 },
        { name: "Macchiato", price: 1.70 }, { name: "Americano", price: 2.20, l: 3.30 },
        { name: "Latte", price: 3.23, l: 4.30 }, { name: "Vanilla Latte", price: 3.80, l: 5.00 },
        { name: "Caramel Latte", price: 3.80, l: 5.00 }, { name: "Cazel Latte", price: 4.40, l: 5.50 },
        { name: "Cappuccino", price: 3.30, l: 4.40 }, { name: "Caramel Macchiato", price: 4.40, l: 5.50 },
        { name: "Hot Chocolate", price: 2.20, l: 2.75 }, { name: "Mocha", price: 3.80, l: 5.00 },
        { name: "Iced Americano", price: 2.20, l: 3.30 }, { name: "Iced Latte", price: 3.80, l: 5.00 },
        { name: "Ice Tea", price: 3.30, l: 4.40 },
        { name: "Baron Frap", price: 5.50, l: 6.30 }, { name: "Espresso Frap", price: 4.20, l: 5.50 },
        { name: "Caramel Frap", price: 4.40, l: 5.50 }, { name: "Mocha Frap", price: 4.40, l: 5.50 },
        { name: "Baron Cream", price: 5.26, l: 6.26 }, { name: "Choco Cream", price: 5.50, l: 6.60 },
        { name: "Strawberry & Cream", price: 3.16, l: 4.20 }, { name: "Mango & Cream", price: 3.16, l: 4.20 },
        { name: "Passion Fruit", price: 3.16, l: 4.20 },
      ],
    },
    cakes: {
      title: "Mini Cakes", ar: "قوالب صغيرة",
      intro: "One slice of happiness.",
      items: [
        { name: "Strawberry Cheesecake", price: 3.26 }, { name: "Lazy Cake", price: 3.26 },
        { name: "Opera", price: 3.26 }, { name: "Crispy Snickers", price: 3.26 },
        { name: "Bahamas", price: 3.26 }, { name: "Lotus Cheesecake", price: 3.26 },
      ],
    },
  },

  /* ---------------- PIZZA LAB ---------------- */
  lab: {
    /* TODO client: confirm dough surcharges + price of a blank "build from scratch" pizza and veggie/sauce add-ons */
    blankPrice: 10,
    /* TODO client: confirm size prices. Menu and lab prices are for a Medium; Small and Large adjust them. */
    sizes: [
      { id: "s", name: "Small", cm: "25 cm", add: -3, scale: 0.84 },
      { id: "m", name: "Medium", cm: "30 cm", add: 0, scale: 0.92 },
      { id: "l", name: "Large", cm: "36 cm", add: 4, scale: 1 },
    ],
    doughs: [
      { id: "traditional", name: "American", sub: "Classic, even crust", add: 0 }, // id kept: photos and saved carts use it
      /* TODO client: confirm the price of the Italian dough */
      { id: "italian", name: "Italian", sub: "Airy, uneven, fire-charred", add: 0 },
      { id: "pan", name: "Pan", sub: "Thick, baked in the pan", add: 1 },
      { id: "stuffed", name: "Stuffed Crust", sub: "Cheese inside the edge", add: 2 },
    ],
    sauces: [
      { id: "red", name: "Red Italian", color: "#B8321E", add: 0 },
      { id: "lebanese", name: "Lebanese Tomato", color: "#C9502C", add: 0 },
      { id: "pesto", name: "Pesto", color: "#5B7F2B", add: 0.5 },
      { id: "bbq", name: "Barbecue", color: "#5E2512", add: 0.5 },
      { id: "truffle", name: "Truffle Cream", color: "#E7D6AE", add: 1 },
    ],
    /* melt = spreads as a layer; piece = sits on top as slices/cubes */
    cheeses: [
      { id: "mozzarella", name: "Mozzarella", color: "#FBF3D9", style: "melt", add: 1 },
      { id: "cheddar", name: "Cheddar", color: "#F2A93B", style: "melt", add: 1 },
      { id: "kashkaval", name: "Kashkaval", color: "#F6DC8E", style: "melt", add: 1 },
      { id: "akkawi", name: "Akkawi", color: "#FFF8E8", style: "melt", add: 1 },
      { id: "halloumi", name: "Halloumi", color: "#F4ECD6", style: "piece", piece: "halloumi", add: 1.5 },
      { id: "bufala", name: "Mozzarella di Bufala", color: "#FFFDF5", style: "piece", piece: "bufala", add: 2 },
    ],
    veggies: [
      { id: "mushroom", name: "Mushrooms", piece: "mushroom", add: 0.5 },
      { id: "corn", name: "Corn", piece: "corn", add: 0.5 },
      { id: "olives", name: "Black Olives", piece: "olive", add: 0.5 },
      { id: "pepper", name: "Green Pepper", piece: "pepper", add: 0.5 },
      { id: "tomato", name: "Tomatoes", piece: "tomato", add: 0.5 },
      { id: "onion", name: "Onion", piece: "onion", add: 0.5 },
      { id: "rocca", name: "Rocca", piece: "rocca", add: 0.5 },
      { id: "basil", name: "Basil", piece: "basil", add: 0.5 },
      { id: "chicken", name: "Grilled Chicken", piece: "chicken", add: 2.5 },
      { id: "oregano", name: "Oregano", piece: "oregano", add: 0 },
    ],
    /* how each charcuterie item lands on the pizza */
    charcuteriePieces: {
      manchego: "wedge", emmental: "swiss", goudacumin: "cube", provolone: "melt:#F7E3A6", edam: "melt:#F6D36B",
      smokedcheddar: "cube", roquefort: "blue", sejouk: "sejouk", jambon: "ham", turkey: "turkey",
      bacon: "bacon", telyeni: "telyeni", bresaola: "bresaola", salami: "salami", pepperoni: "pepperoni",
      mortadella: "mortadella",
    },
    /* menu pizzas -> starting layers */
    presets: {
      margherita: { sauce: "red", items: ["mozzarella", "oregano"] },
      fourcheese: { sauce: "red", items: ["mozzarella", "cheddar", "akkawi", "roquefort", "oregano"] },
      pepperoni: { sauce: "red", items: ["mozzarella", "pepperoni", "oregano"] },
      bbqchicken: { sauce: "bbq", items: ["mozzarella", "cheddar", "kashkaval", "chicken", "corn"] },
      telyenipesto: { sauce: "pesto", items: ["mozzarella", "cheddar", "telyeni", "corn"] },
      lebanese: { sauce: "lebanese", items: ["mozzarella", "jambon", "mushroom", "corn", "olives", "pepper"] },
      turkeycheese: { sauce: "red", items: ["mozzarella", "turkey", "oregano"] },
      pestochicken: { sauce: "pesto", items: ["mozzarella", "chicken", "basil"] },
      bacon: { sauce: "red", items: ["mozzarella", "bacon", "oregano"] },
      neapolitan: { sauce: "red", items: ["bufala", "oregano"] },
      bresaola: { sauce: "truffle", items: ["mozzarella", "bresaola", "rocca"] },
      salami: { sauce: "red", items: ["mozzarella", "salami", "pepper", "olives", "oregano"] },
      vegetarian: { sauce: "lebanese", items: ["mozzarella", "mushroom", "corn", "olives", "pepper"] },
    },
  },
};
