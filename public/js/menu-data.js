/* ==================================================================
   menu-data.js
   The full list of dishes we sell. Both menu.html and index.html
   read from this one list, so I only have to update prices here.
   ================================================================== */

const MENU = [
  {
    id: 1,
    name: "Chicken Biryani",
    desc: "Basmati rice layered with spiced chicken, fried onions and fresh raita on the side.",
    price: 350,
    category: "Desi",
    img: "images/biryani.jpg",
    popular: true,
  },
  {
    id: 2,
    name: "Chicken Karahi (Half)",
    desc: "Slow cooked in tomatoes, green chillies and ginger. Best with hot naan.",
    price: 1200,
    category: "Desi",
    img: "images/karahi.jpg",
    popular: true,
  },
  {
    id: 3,
    name: "Mutton Pulao",
    desc: "Fragrant rice tossed with tender mutton pieces, served with salad and chutney.",
    price: 450,
    category: "Desi",
    img: "images/pulao.jpg",
  },
  {
    id: 4,
    name: "Chicken Haleem",
    desc: "Thick and rich haleem topped with fried onions, lemon and fresh coriander.",
    price: 400,
    category: "Desi",
    img: "images/haleem.jpg",
  },
  {
    id: 5,
    name: "Chicken Tikka",
    desc: "Charcoal grilled marinated chicken, smoked the classic BBQ way.",
    price: 320,
    category: "BBQ",
    img: "images/tikka.jpg",
    popular: true,
  },
  {
    id: 6,
    name: "Seekh Kebab (4 pcs)",
    desc: "Hand-rolled minced beef kebabs with lemon wedges and mint chutney.",
    price: 380,
    category: "BBQ",
    img: "images/kebab.jpg",
  },
  {
    id: 7,
    name: "Zinger Burger",
    desc: "Crispy fried chicken fillet, mayo and lettuce in a toasted sesame bun.",
    price: 550,
    category: "Fast Food",
    img: "images/zinger.jpg",
    popular: true,
  },
  {
    id: 8,
    name: "Chicken Shawarma",
    desc: "Grilled chicken wrapped in pita with garlic sauce and pickles.",
    price: 300,
    category: "Fast Food",
    img: "images/shawarma.jpg",
  },
  {
    id: 9,
    name: "Chicken Chowmein",
    desc: "Wok tossed noodles with chicken and garden vegetables in soy sauce.",
    price: 480,
    category: "Fast Food",
    img: "images/chowmein.jpg",
  },
  {
    id: 10,
    name: "Paratha Roll",
    desc: "Flaky paratha rolled around chicken, onions and our special sauce.",
    price: 280,
    category: "Fast Food",
    img: "images/roll.jpg",
  },
  {
    id: 11,
    name: "Kheer",
    desc: "Slow cooked rice pudding with cardamom, pistachio and almonds.",
    price: 200,
    category: "Desserts",
    img: "images/kheer.jpg",
  },
  {
    id: 12,
    name: "Gulab Jamun (4 pcs)",
    desc: "Warm, soft jamuns soaked in sugar syrup. The classic desi dessert.",
    price: 250,
    category: "Desserts",
    img: "images/gulabjamun.jpg",
  },
];

// small helper: show a price the Pakistani way, like "Rs. 350"
function fmtRs(n) {
  return "Rs. " + Number(n).toLocaleString("en-PK");
}
