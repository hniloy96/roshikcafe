// The look of each poster, plus a spare copy of the menu. The menu itself comes from the Roshik admin (see siteData.js);
// the items and prices here only show if the café's system can't be reached. Prices are in taka. key: the category's number in the admin.
// photo: a square picture in public/images/food (stand-ins for now, see CREDITS.md there); caption: the note under it.
export const SECTIONS = [
  {
    id: 'cha', key: 1, bn: 'চা', en: 'Cha & Coffee', tone: 'blue', photo: '/images/food/cha.webp', caption: 'Cha time!',
    items: [
      { name: 'Milk Tea', price: 20 },
      { name: 'Lemon Tea', price: 20 },
      { name: 'Ginger Tea', price: 10 },
      { name: 'Special Malai Cha', price: 50 },
      { name: 'Shahi Masala Milk Tea', price: 50 },
      { name: 'Milk Coffee', price: 60 },
      { name: 'Black Coffee', price: 40 },
      { name: 'Pora Ruti + Malai Cha', qty: 'রসিক Special', price: 70 },
    ],
  },
  {
    id: 'snacks', key: 2, bn: 'নাশতা', en: 'Snacks', tone: 'purple', photo: '/images/food/snacks.webp', caption: 'Crunchy!',
    items: [
      { name: 'Steamed Chicken Momo', qty: '5 pcs', price: 120 },
      { name: 'Aloo Paratha', price: 60 },
      { name: 'Mini Pizza', price: 50 },
      { name: 'Chicken Nuggets', qty: '5 pcs', price: 100 },
      { name: 'Chicken Chop', price: 50 },
      { name: 'Chicken Veg Roll', price: 50 },
      { name: 'Naga Mini Shingara', qty: '5 pcs', price: 40 },
      { name: 'Mini Somucha', qty: '5 pcs', price: 40 },
    ],
  },
  {
    id: 'pitha', key: 3, bn: 'মিষ্টিমুখ', en: 'Sweet Treats', tone: 'green', photo: '/images/food/pitha.webp', caption: 'Sweet treats',
    items: [
      { name: 'Nokshi Pitha', price: 40 },
      { name: 'Narkel Puli Pitha', price: 30 },
      { name: 'Patishapta Pitha', price: 50 },
    ],
  },
  {
    id: 'drinks', key: 4, bn: 'ঠান্ডা', en: 'Drinks', tone: 'red', photo: '/images/food/thanda.webp', caption: 'Thanda!',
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
  { name: 'Cha + Mini Shingara', what: 'Milk tea + naga mini shingara (5 pcs)', price: 55, save: 5 },
  { name: 'Breakfast Plate', what: 'Aloo paratha + milk tea', price: 70, save: 10 },
  { name: 'Momo + Cha', what: 'Steamed chicken momo (5 pcs) + milk tea', price: 125, save: 15 },
  { name: 'Malai Moment', what: 'Special malai cha + mini somucha (5 pcs)', price: 80, save: 10 },
  { name: 'Pitha Plate', what: 'Nokshi + narkel puli + patishapta', price: 105, save: 15 },
  { name: 'Adda Pack', what: '5 milk teas + 5 plates of naga mini shingara', price: 270, save: 30 },
]

export const NOTES = ['All food is home made', 'Extra sauce & dip ৳10', 'All prices in taka']
