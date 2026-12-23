import heroImg from '../assets/images/hero_freshbasket_1798005360514.jpg';
import fruitsImg from '../assets/images/cat_fruits_1798005360696.jpg';
import vegetablesImg from '../assets/images/cat_vegetables_1798005361788.jpg';
import dairyBakeryImg from '../assets/images/cat_dairy_bakery_1798005363032.jpg';
import grainsSnacksImg from '../assets/images/cat_grains_snacks_1798005362798.jpg';
import beveragesHomeImg from '../assets/images/cat_beverages_home_1798005363262.jpg';
import {ImageKey} from '../types';

export const IMAGE_MAP: Record<ImageKey, string> = {
  hero: heroImg,
  fruits: fruitsImg,
  vegetables: vegetablesImg,
  dairy_bakery: dairyBakeryImg,
  grains_snacks: grainsSnacksImg,
  beverages_home: beveragesHomeImg,
};

export const IMAGE_LABELS: { key: ImageKey; label: string }[] = [
  {key: 'fruits', label: 'Fresh Fruits Flatlay'},
  {key: 'vegetables', label: 'Farm Vegetables Counter'},
  {key: 'dairy_bakery', label: 'Dairy & Artisan Bakery'},
  {key: 'grains_snacks', label: 'Grains, Dal & Dry Fruits'},
  {key: 'beverages_home', label: 'Beverages & Home Care'},
  {key: 'hero', label: 'Harvest Basket'},
];
