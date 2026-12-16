// The menu. Change prices here: everything on the page reads from this file. Prices are in taka.
// photo: a square picture in public/images/food (stand-ins for now, see CREDITS.md there); caption: the note under it.
export const SECTIONS = [
  {
    id: 'cha', bn: 'চা', en: 'Cha & Coffee', tone: 'blue', photo: '/images/food/cha.webp', caption: 'Cha time!',
    items: [
      { name: 'Milk Tea', price: 20 },
      { name: 'Lemon Tea', price: 10 },
      { name: 'Ginger Tea', price: 20 },
      { name: 'Special Malai Cha', price: 50 },
      { name: 'Shahi Masala Milk Tea', price: 50 },
      { name: 'Milk Coffee', price: 60 },
      { name: 'Black Coffee', price: 40 },
      { name: 'Pora Ruti + Malai Cha', qty: 'রসিক Special', price: 70 },
    ],
  },
  {
    id: 'snacks', bn: 'নাশতা', en: 'Snacks', tone: 'purple', photo: '/images/food/snacks.webp', caption: 'Crunchy!',
    items: [
      { name: 'Steamed Chicken Momo', qty: '5 pcs', price: 120 },
      { name: 'Aloo Paratha', price: 60 },
      { name: 'Mini Pizza', price: 50 },
      { name: 'Chicken Nuggets', qty: '5 pcs', price: 100 },
      { name: 'Chicken Chop', price: 50 },
      { name: 'Chicken Veg Roll', price: 50 },
      { name: 'Shingara', price: 25 },
      { name: 'Naga Mini Shingara', qty: '5 pcs', price: 40 },
      { name: 'Mini Somucha', qty: '5 pcs', price: 40 },
    ],
  },
  {
    id: 'pitha', bn: 'মিষ্টিমুখ', en: 'Sweet Treats', tone: 'green', photo: '/images/food/pitha.webp', caption: 'Sweet treats',
    items: [
      { name: 'Nokshi Pitha', price: 40 },
      { name: 'Narkel Puli Pitha', price: 30 },
      { name: 'Patishapta Pitha', price: 50 },
    ],
  },
  {
    id: 'drinks', bn: 'ঠান্ডা', en: 'Drinks', tone: 'red', photo: '/images/food/drinks.webp', caption: 'Thanda!',
    items: [
      { name: 'Water', qty: '500 ml', price: 20 },
      { name: 'Coke', price: '25 / 30' },
      { name: 'Fanta', price: '25 / 30' },
      { name: 'Sprite', price: '25 / 30' },
    ],
  },
]

export const COMBO_PHOTO = { photo: '/images/food/combo.webp', caption: 'Adda time' }

// price = the items added up, minus about 10%; save = the real difference
export const COMBOS = [
  { name: 'Cha + Shingara', what: 'Milk tea + 1 shingara', price: 40, save: 5 },
  { name: 'Breakfast Plate', what: 'Aloo paratha + milk tea', price: 70, save: 10 },
  { name: 'Momo + Cha', what: 'Steamed chicken momo (5 pcs) + milk tea', price: 125, save: 15 },
  { name: 'Malai Moment', what: 'Special malai cha + mini somucha (5 pcs)', price: 80, save: 10 },
  { name: 'Pitha Plate', what: 'Nokshi + narkel puli + patishapta', price: 105, save: 15 },
  { name: 'Adda Pack', what: '5 milk teas + 5 plates of naga mini shingara', price: 270, save: 30 },
]

export const NOTES = ['All food is home made', 'Extra sauce & dip ৳10', 'All prices in taka']
