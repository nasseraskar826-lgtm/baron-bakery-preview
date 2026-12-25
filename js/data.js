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
      intro: "Oven-fired manakish, kaak and bites.",
      /* opts = choices with their own price; items without opts have one price */
      items: [
        { id: "cheese", name: "Manouche Cheese", desc: "Melted white cheese on fresh dough", img: "baked-cheese", opts: [{ name: "Single", price: 2.83 }, { name: "Veggie", price: 3.15 }, { name: "3 cheeses", price: 3.42 }, { name: "4 cheeses", price: 3.80 }] },
        { id: "zaatar", name: "Zaatar", desc: "Zaatar and olive oil on fresh dough", price: 1.36, img: "baked-zaatar" },
        { id: "keshek", name: "Keshek", desc: "Keshek spread, baked on fresh dough", price: 1.80, img: "baked-keshek" },
        { id: "coktail", name: "Coktail", desc: "Half cheese, half zaatar", price: 2.20, img: "baked-coktail" },
        { id: "sejouk", name: "Sejouk Cheese", desc: "Spiced sejouk with melted cheese", price: 5.71, img: "baked-sejouk" },
        { id: "lahme", name: "Lahme B'ajin", desc: "Seasoned minced meat on thin dough", img: "baked-lahme", opts: [{ name: "Plain", price: 2.17 }, { name: "With cheese", price: 3.80 }] },
        { id: "duplex", name: "Manouche Duplex", desc: "Two layers of dough with the filling inside", img: "baked-duplex", opts: [{ name: "Cheese & zaatar", price: 3.50 }, { name: "3 cheeses", price: 4.30 }, { name: "4 cheeses", price: 4.50 }, { name: "Cheese & ham", price: 3.80 }] },
        { id: "saroukh", name: "Saroukh", desc: "Rolled dough filled with melted cheese", img: "baked-saroukh", opts: [{ name: "2 cheeses", price: 4.00 }, { name: "3 cheeses", price: 4.40 }, { name: "4 cheeses", price: 5.11 }] },
        { id: "meshtah", name: "Meshtah", desc: "Southern flatbread with seeds, topped your way. Khodra = fresh vegetables.", img: "baked-meshtah", opts: [{ name: "Zaatar & khodra", price: 2.20 }, { name: "Zaatar & cheese", price: 4.00 }, { name: "Keshek & khodra", price: 3.15 }, { name: "Cheese", price: 4.20 }, { name: "Lahem b'ajin", price: 4.00 }] },
        { id: "traboulseye", name: "Kaaki Traboulseye", desc: "Round sesame kaak, filled and toasted", img: "baked-traboulseye", opts: [{ name: "3 cheeses", price: 4.30 }, { name: "4 cheeses", price: 4.50 }, { name: "Cheese & kafta", price: 5.44 }, { name: "Cheese & pepperoni", price: 4.50 }, { name: "Kafta", price: 4.35 }] },
        { id: "asrouneye", name: "Kaaki Asrouneye", desc: "Big sesame kaak, filled and toasted", img: "baked-asrouneye", opts: [{ name: "Zaatar", price: 2.00 }, { name: "Picon", price: 2.00 }, { name: "Labne & veggies", price: 3.50 }, { name: "Cheese & ham", price: 3.80 }, { name: "3 cheeses", price: 4.30 }, { name: "4 cheeses", price: 4.50 }] },
        { id: "bouchettes", name: "Bouchettes", desc: "Bite-size bakes, priced by the piece", img: "baked-bouchettes", opts: [{ name: "Keshek", price: 0.20 }, { name: "Spinach", price: 0.25 }, { name: "Zaatar", price: 0.30 }, { name: "Lahme", price: 0.33 }, { name: "Sejouk", price: 0.40 }, { name: "Cheese", price: 0.44 }, { name: "Pizza", price: 0.44 }, { name: "Pepperoni", price: 1.05 }] },
        { id: "bayd", name: "Bayd Bawarma", desc: "Manouche with eggs and awarma", price: 4.80, img: "baked-bayd" },
        { id: "chatta", name: "Cheese & Chatta Harra", desc: "Manouche with melted cheese and hot chili", price: 2.70, img: "baked-chatta" },
        { id: "mhammara", name: "Mhammara", desc: "Manouche with red pepper spread", price: 1.68, img: "baked-mhammara" },
        { id: "spinach", name: "Ftiri Spinach", desc: "Closed pastry filled with spinach", price: 1.40, img: "baked-spinach" },
        { id: "nutella", name: "Manouche Nutella", desc: "Warm dough and Nutella", price: 5.00, img: "baked-nutella" },
      ],
    },
    charcuterie: {
      title: "Charcuterie", ar: "لحوم وأجبان",
      intro: "Cheeses and cold cuts, cut to the weight you want: from one وقية (200 g) up to 2 kg.",
      /* TODO client: price per kilo of each one. Put it in kg (for example kg: 28) and the site works out the price of every weight.
         While kg is empty the order says "price by weight". price = one portion on a Pizza Lab pizza (shop menu). */
      items: [
        { id: "manchego", name: "Manchego", price: 4.0, kg: null, img: "../lab/chip/manchego", kind: "cheese" },
        { id: "emmental", name: "Emmental Suisse", price: 3.9, kg: null, img: "../lab/chip/emmental", kind: "cheese" },
        { id: "goudacumin", name: "Gouda Cumin", price: 2.5, kg: null, img: "../lab/chip/goudacumin", kind: "cheese" },
        { id: "provolone", name: "Provolone", price: 3.0, kg: null, img: "../lab/chip/provolone", kind: "cheese" },
        { id: "edam", name: "Edam", price: 1.7, kg: null, img: "../lab/chip/edam", kind: "cheese" },
        { id: "smokedcheddar", name: "Smoked Cheddar", price: 1.8, kg: null, img: "../lab/chip/smokedcheddar", kind: "cheese" },
        { id: "roquefort", name: "Roquefort", price: 3.1, kg: null, img: "../lab/chip/roquefort", kind: "cheese" },
        { id: "sejouk", name: "Sejouk", price: 4.0, kg: null, img: "../lab/chip/sejouk", kind: "meat" },
        { id: "jambon", name: "Jambon", price: 3.3, kg: null, img: "../lab/chip/jambon", kind: "meat" },
        { id: "turkey", name: "Turkey", price: 4.2, kg: null, img: "../lab/chip/turkey", kind: "meat" },
        { id: "bacon", name: "Bacon", price: 4.0, kg: null, img: "../lab/chip/bacon", kind: "meat" },
        { id: "telyeni", name: "Telyeni", price: 1.8, kg: null, img: "../lab/chip/telyeni", kind: "meat" },
        { id: "bresaola", name: "Bresaola", price: 5.5, kg: null, img: "../lab/chip/bresaola", kind: "meat" },
        { id: "salami", name: "Salami", price: 3.3, kg: null, img: "../lab/chip/salami", kind: "meat" },
        { id: "pepperoni", name: "Pepperoni", price: 3.05, kg: null, img: "../lab/chip/pepperoni", kind: "meat" },
        { id: "mortadella", name: "Mortadella", price: 2.3, kg: null, img: "../lab/chip/mortadella", kind: "meat" },
      ],
    },
    bakery: {
      title: "Croissants & Bread", ar: "كرواسان وخبز",
      intro: "Buttery croissants, French rustics and buns, baked every morning.",
      items: [
        { id: "cr-cheese", name: "Croissant Cheese", desc: "Flaky croissant filled with cheese", price: 2.17, img: "cr-cheese" },
        { id: "cr-zaatar", name: "Croissant Zaatar", desc: "Flaky croissant with zaatar", price: 1.84, img: "cr-zaatar" },
        { id: "cr-zaytoun", name: "Croissant Zaytoun", desc: "Flaky croissant with olives", price: 2.00, img: "cr-plain" },
        { id: "cr-chocolate", name: "Croissant Chocolate", desc: "Flaky croissant filled with chocolate", price: 2.45, img: "cr-chocolate" },
        { id: "cr-topping", name: "Croissant Chocolate + Topping", desc: "Filled, then finished with pistachio or Lotus", img: "cr-pistachio", opts: [{ name: "Pistachio", price: 3.00, img: "cr-pistachio" }, { name: "Lotus", price: 3.00, img: "cr-lotus" }] },
        { id: "campagne", name: "Pain de Campagne", desc: "French country loaf", price: 1.65, img: "br-campagne" },
        { id: "ciabatta", name: "Ciabatta", desc: "Light Italian loaf with an open crumb", price: 1.50, img: "br-ciabatta" },
        { id: "baguette", name: "Baguette", desc: "Crisp French baguette", price: 1.50, img: "br-baguette" },
        { id: "asrouneye", name: "Kaaki Asrouneye", desc: "Sesame kaak ring, plain", price: 1.35, img: "br-asrouneye" },
        { id: "traboulseye", name: "Kaaki Traboulseye", desc: "Round sesame kaak, plain", price: 1.08, img: "baked-traboulseye" },
        { id: "fajita", name: "Fajita Bun", desc: "Soft long sandwich bun", price: 0.50, img: "br-fajita" },
        { id: "burger", name: "Burger Bun", desc: "Soft round bun", price: 0.50, img: "br-burger" },
        { id: "cereal", name: "Cereal Bun", desc: "Soft bun with cereals and seeds", price: 0.50, img: "br-cereal" },
      ],
    },
    drinks: {
      title: "Drinks", ar: "مشروبات",
      intro: "Hot, iced and blended. Most come in Regular and Large.",
      /* price = Regular, l = Large.
         TODO client: three drinks on the shop menu are not here yet because we need to know what is in them: Mount Frappuccino, Monut Cream, Strago Cream. */
      groups: [{ id: "hot", name: "Hot" }, { id: "iced", name: "Iced" }, { id: "frappe", name: "Frappé & cream" }],
      items: [
        { id: "espresso", g: "hot", name: "Espresso Single", desc: "One short, strong shot", price: 0.81, img: "dr-espresso" },
        { id: "espresso2", g: "hot", name: "Espresso Double", desc: "Two shots in one cup", price: 1.08, img: "dr-espresso2" },
        { id: "macchiato", g: "hot", name: "Macchiato", desc: "Espresso with a spoon of milk foam", price: 1.70, img: "dr-macchiato" },
        { id: "americano", g: "hot", name: "Americano", desc: "Espresso and hot water", price: 2.20, l: 3.30, img: "dr-americano" },
        { id: "cappuccino", g: "hot", name: "Cappuccino", desc: "Espresso, hot milk and thick foam", price: 3.30, l: 4.40, img: "dr-cappuccino" },
        { id: "latte", g: "hot", name: "Latte", desc: "Espresso and plenty of steamed milk", price: 3.23, l: 4.30, img: "dr-latte" },
        { id: "vanilla", g: "hot", name: "Vanilla Latte", desc: "Latte with vanilla", price: 3.80, l: 5.00, img: "dr-vanilla" },
        { id: "caramel", g: "hot", name: "Caramel Latte", desc: "Latte with caramel", price: 3.80, l: 5.00, img: "dr-caramel" },
        { id: "cazel", g: "hot", name: "Cazel Latte", desc: "Latte with cazel syrup", price: 4.40, l: 5.50, img: "dr-cazel" },
        { id: "caramelmacchiato", g: "hot", name: "Caramel Macchiato", desc: "Milk, espresso and caramel in layers", price: 4.40, l: 5.50, img: "dr-caramelmacchiato" },
        { id: "mocha", g: "hot", name: "Mocha", desc: "Espresso, chocolate and milk", price: 3.80, l: 5.00, img: "dr-mocha" },
        { id: "hotchocolate", g: "hot", name: "Hot Chocolate", desc: "Warm, rich chocolate", price: 2.20, l: 2.75, img: "dr-hotchocolate" },
        { id: "iced-americano", g: "iced", name: "Iced Americano", desc: "Espresso and cold water over ice", price: 2.20, l: 3.30, img: "dr-iced-americano" },
        { id: "iced-latte", g: "iced", name: "Iced Latte", desc: "Espresso and cold milk over ice", price: 3.80, l: 5.00, img: "dr-iced-latte" },
        { id: "iced-vanilla", g: "iced", name: "Iced Vanilla Latte", desc: "Iced latte with vanilla", price: 3.80, l: 5.00, img: "dr-iced-vanilla" },
        { id: "iced-caramel", g: "iced", name: "Iced Caramel Latte", desc: "Iced latte with caramel", price: 3.80, l: 5.00, img: "dr-iced-caramel" },
        { id: "iced-cazel", g: "iced", name: "Iced Cazel Latte", desc: "Iced latte with cazel syrup", price: 4.40, l: 5.50, img: "dr-iced-cazel" },
        { id: "iced-macchiato", g: "iced", name: "Iced Caramel Macchiato", desc: "Cold milk, espresso and caramel in layers", price: 4.40, l: 5.50, img: "dr-iced-macchiato" },
        { id: "icetea", g: "iced", name: "Ice Tea", desc: "Cold tea over ice", price: 3.30, l: 4.40, img: "dr-icetea" },
        { id: "frap-baron", g: "frappe", name: "Baron Frap", desc: "The house frappé", price: 5.50, l: 6.30, img: "dr-frap-baron" },
        { id: "frap-espresso", g: "frappe", name: "Espresso Frap", desc: "Blended iced coffee", price: 4.20, l: 5.50, img: "dr-frap-espresso" },
        { id: "frap-caramel", g: "frappe", name: "Caramel Frap", desc: "Blended iced coffee with caramel", price: 4.40, l: 5.50, img: "dr-frap-caramel" },
        { id: "frap-vanilla", g: "frappe", name: "Vanilla Frap", desc: "Blended iced coffee with vanilla", price: 4.20, l: 5.50, img: "dr-frap-vanilla" },
        { id: "frap-cazel", g: "frappe", name: "Cazel Frap", desc: "Blended iced coffee with cazel syrup", price: 4.40, l: 5.50, img: "dr-frap-cazel" },
        { id: "frap-mocha", g: "frappe", name: "Mocha Frap", desc: "Blended iced coffee with chocolate", price: 4.40, l: 5.50, img: "dr-frap-mocha" },
        { id: "cream-baron", g: "frappe", name: "Baron Cream", desc: "The house cream blend", price: 5.26, l: 6.26, img: "dr-cream-baron" },
        { id: "cream-choco", g: "frappe", name: "Choco Cream", desc: "Blended chocolate and cream", price: 5.50, l: 6.60, img: "dr-cream-choco" },
        { id: "cream-caramel", g: "frappe", name: "Caramel Cream", desc: "Blended caramel and cream", price: 4.20, l: 5.50, img: "dr-cream-caramel" },
        { id: "cream-vanilla", g: "frappe", name: "Vanilla Cream", desc: "Blended vanilla and cream", price: 4.20, l: 5.50, img: "dr-cream-vanilla" },
        { id: "cream-cazel", g: "frappe", name: "Cazel Cream", desc: "Blended cazel and cream", price: 4.20, l: 5.50, img: "dr-cream-cazel" },
        { id: "cream-strawberry", g: "frappe", name: "Strawberry & Cream", desc: "Blended strawberry and cream", price: 3.16, l: 4.20, img: "dr-cream-strawberry" },
        { id: "cream-mango", g: "frappe", name: "Mango & Cream", desc: "Blended mango and cream", price: 3.16, l: 4.20, img: "dr-cream-mango" },
        { id: "passion", g: "frappe", name: "Passion Fruit", desc: "Cold passion fruit", price: 3.16, l: 4.20, img: "dr-passion" },
      ],
    },
    cakes: {
      title: "Mini Cakes", ar: "قوالب صغيرة",
      intro: "One small cake each.",
      items: [
        { id: "strawberry", name: "Strawberry Cheesecake", desc: "Biscuit base, cream cheese, strawberry on top", price: 3.26, img: "ck-strawberry" },
        { id: "lazy", name: "Lazy Cake", desc: "Chocolate and biscuit pieces", price: 3.26, img: "ck-lazy" },
        { id: "opera", name: "Opera", desc: "Thin layers of coffee and chocolate", price: 3.26, img: "ck-opera" },
        { id: "snickers", name: "Crispy Snickers", desc: "Crunchy chocolate coating with cream", price: 3.26, img: "ck-snickers" },
        { id: "bahamas", name: "Bahamas", desc: "Round chocolate cake", price: 3.26, img: "ck-bahamas" },
        { id: "lotus", name: "Lotus Cheesecake", desc: "Biscuit base, cream cheese, Lotus on top", price: 3.26, img: "ck-lotus" },
      ],
    },
  },

  /* ---------------- PIZZA LAB ---------------- */
  lab: {
    /* TODO client: confirm dough surcharges + price of a blank "build from scratch" pizza and veggie/sauce add-ons */
    blankPrice: 10,
    /* cm and people: client's voice note, 2026-12-24.
       TODO client: confirm size prices. Menu and lab prices are for a Medium; Small and Large adjust them. */
    sizes: [
      { id: "s", name: "Small", cm: "20 cm", people: "1–2 people", add: -3, scale: 0.8 },
      { id: "m", name: "Medium", cm: "25 cm", people: "2–3 people", add: 0, scale: 0.9 },
      { id: "l", name: "Large", cm: "30 cm", people: "3–4 people", add: 4, scale: 1 },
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
      { id: "oregano", name: "Oregano", piece: "oregano", add: 0 },
    ],
    /* meats that are only for the pizza; the cold cuts come from the charcuterie menu */
    meats: [
      { id: "chicken", name: "Grilled Chicken", piece: "chicken", add: 2.5 },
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

/* small helpers shared by the menu, the product page and the cart */
Object.assign(window.BARON, {
  money: (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ""),
  find: (cat, id) => (window.BARON.menu[cat] ? window.BARON.menu[cat].items.find((i) => i.id === id) : null),
  /* every choice of an item as [{ name, price }]: its own options, or Regular / Large for drinks */
  opts: (it) => it.opts || (it.l ? [{ name: "Regular", price: it.price }, { name: "Large", price: it.l }] : null),
  weight: { min: 200, max: 2000, step: 100 }, // grams
  grams: (g) => (g < 1000 ? `${g} g` : `${g / 1000} kg`),
});
