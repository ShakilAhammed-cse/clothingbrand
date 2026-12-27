export type Department = "men" | "women" | "kids";
export type Garment = "shirt" | "jeans" | "hoodie" | "tee" | "jacket";
export const colorHex = {
  White: "#f6f6f1", Black: "#24272b", Gray: "#9aa0a3", Beige: "#d8c7a6", Brown: "#6f4a32", Olive: "#69683c",
  Green: "#4f9a6c", Teal: "#1f7f82", Sky: "#8fc3e8", Blue: "#4a6fa8", Navy: "#26314f", Purple: "#6d4c8f",
  Pink: "#e79ab4", Red: "#a92b35", Maroon: "#5f1a27", Orange: "#d9692e", Yellow: "#e3b62f",
};
export type Color = keyof typeof colorHex;
export const productTypes = ["Tops", "Outerwear", "Bottoms", "Dresses", "Panjabi", "Saree", "Three-piece", "Shoes", "Accessories"];

export type Product = {
  slug: string;
  name: string;
  price: number;
  departments: Department[];
  type: string;
  sizes: string[];
  colors: Color[];
  /** Photos in /public, or uploaded in the admin panel (/media/...). The first one is the main photo. */
  images: string[];
  /** Drawn in the chosen colour while a product has no photo. */
  garment?: Garment;
  /** The question this piece answers. Can be empty. */
  question: string;
  description: string;
  /** The price before a sale, shown crossed out. */
  oldPrice?: number;
  /** Shown in the big gallery at the top of the home page. */
  featured: boolean;
  /** Hidden products stay in the admin panel only. */
  active: boolean;
  /** Newest first in the shop. */
  createdAt: number;
  /** Pieces left per size. A size that is missing here is not counted and never runs out. */
  stock: Record<string, number>;
};

const adult = ["S", "M", "L", "XL"];
const kids = ["2-3Y", "4-5Y", "6-7Y", "8-9Y"];

type Seed = Omit<Product, "featured" | "active" | "createdAt" | "stock">;

/** The first products. As soon as something is saved in the admin panel, the database takes over from this list. */
const seed: Seed[] = [
  { slug: "olive-blazer", name: "Olive Blazer", price: 3200, departments: ["women"], type: "Outerwear", sizes: adult, colors: ["Olive"], images: ["/products/olive-blazer.jpg"], question: "Interview at ten?", description: "A single-breasted blazer in deep olive. Sharp over a plain black top, relaxed with washed jeans." },
  { slug: "denim-jacket", name: "Light Denim Jacket", price: 2600, departments: ["men"], type: "Outerwear", sizes: adult, colors: ["Blue"], images: ["/products/denim-jacket.jpg"], question: "Tea with friends?", description: "A pale-wash denim jacket with chest pockets and a button front. Wear it open over a white tee." },
  { slug: "red-floral-dress", name: "Red Floral Dress", price: 2800, departments: ["women"], type: "Dresses", sizes: adult, colors: ["Red"], images: ["/products/red-floral-dress.jpg"], question: "Dinner on Friday?", description: "A short wrap-front dress in a small floral print, with fluted sleeves and a tie at the waist." },
  { slug: "blue-print-shirt", name: "Blue Print Open Shirt", price: 1100, departments: ["kids"], type: "Tops", sizes: kids, colors: ["Blue"], images: ["/products/blue-print-shirt.jpg"], question: "Cousin's birthday?", description: "A long, loose printed shirt made to be worn open over a tee. Room to run in." },
  { slug: "black-crewneck", name: "Black Crewneck", price: 1700, departments: ["men"], type: "Tops", sizes: adult, colors: ["Black"], images: ["/products/black-crewneck.jpg"], question: "Late night drive?", description: "A plain black crewneck with a close fit through the body and sleeves. Goes with everything you own." },
  { slug: "grey-knit-poncho", name: "Grey Knit Poncho", price: 2400, departments: ["women"], type: "Tops", sizes: ["S/M", "L/XL"], colors: ["Gray"], images: ["/products/grey-knit-poncho.jpg"], question: "Winter in Sylhet?", description: "A roll-neck knit cut wide like a poncho, so it layers easily over long sleeves." },
  { slug: "camo-jacket", name: "Camo Field Jacket", price: 2900, departments: ["men"], type: "Outerwear", sizes: adult, colors: ["Olive"], images: ["/products/camo-jacket.jpg"], question: "Weekend out of town?", description: "A camouflage field jacket with a collar and a relaxed shape. Good with black denim and white sneakers." },
  { slug: "green-gingham-coat", name: "Green Gingham Coat", price: 1900, departments: ["kids"], type: "Outerwear", sizes: kids, colors: ["Green"], images: ["/products/green-gingham-coat.jpg"], question: "Cold school morning?", description: "A green and white checked coat that is easy to spot in a crowd and easy to layer under." },
  { slug: "navy-check-shirt", name: "Navy Check Shirt", price: 950, departments: ["kids"], type: "Tops", sizes: kids, colors: ["Navy"], images: ["/products/navy-check-shirt.jpg"], question: "Family photo?", description: "A small navy check with a proper collar. Buttoned up for photos, sleeves rolled for after." },
  { slug: "two-tone-sneaker", name: "Two-Tone Sneaker", price: 3400, departments: ["men", "women"], type: "Shoes", sizes: ["38", "39", "40", "41", "42", "43"], colors: ["White"], images: ["/products/two-tone-sneaker.jpg", "/products/two-tone-sneaker-worn.jpg"], question: "On your feet all day?", description: "A low white sneaker with a black heel block and a flat sole." },
  { slug: "classic-cotton-shirt", name: "Classic Cotton Shirt", price: 1200, departments: ["men", "women"], type: "Tops", sizes: adult, colors: ["White", "Black", "Blue"], images: [], garment: "shirt", question: "Office at nine?", description: "A button-front cotton shirt with a chest pocket, in three colours." },
  { slug: "premium-denim-jeans", name: "Premium Denim Jeans", price: 2200, departments: ["men", "women"], type: "Bottoms", sizes: ["30", "32", "34", "36"], colors: ["Blue", "Black"], images: [], garment: "jeans", question: "Same jeans all week?", description: "Five-pocket jeans in blue or black denim, sized by waist." },
  { slug: "comfort-fit-hoodie", name: "Comfort Fit Hoodie", price: 1800, departments: ["men", "women"], type: "Tops", sizes: adult, colors: ["Black", "Gray"], images: [], garment: "hoodie", question: "Staying in tonight?", description: "A roomy pullover hoodie with a front pocket and a drawcord hood." },
  { slug: "minimalist-t-shirt", name: "Minimalist T-Shirt", price: 900, departments: ["men", "women"], type: "Tops", sizes: adult, colors: ["White", "Black"], images: [], garment: "tee", question: "Too hot to think?", description: "A plain crew-neck tee with nothing printed on it." },
  { slug: "winter-jacket", name: "Winter Jacket", price: 3500, departments: ["men", "women"], type: "Outerwear", sizes: ["M", "L", "XL"], colors: ["Black"], images: [], garment: "jacket", question: "Fog on the highway?", description: "A quilted zip-up jacket with a high collar for the coldest weeks." },
];

export const seedProducts: Product[] = seed.map((p, i) => ({ ...p, featured: p.images.length > 0, active: true, createdAt: seed.length - i, stock: {} }));

export const departments: { id: Department; label: string }[] = [
  { id: "women", label: "Women" }, { id: "men", label: "Men" }, { id: "kids", label: "Kids" },
];

/** How many can still be ordered in this size. */
export const left = (p: Product, size: string) => Math.max(0, p.stock[size] ?? Infinity);
export const soldOut = (p: Product) => p.sizes.every((s) => left(p, s) === 0);
