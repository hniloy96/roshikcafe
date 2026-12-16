// The menu. Change prices here: everything on the page reads from this file. Prices are in taka.
// photo: a square picture in public/images/food (stand-ins for now, see CREDITS.md there); caption: the note under it.
export const SECTIONS = [
  {
    id: 'cha', bn: 'চা', en: 'Cha', tone: 'blue', photo: '/images/food/cha.webp', caption: 'Cha time!',
    items: [
      { name: 'Milk Tea', price: 20 },
      { name: 'Lemon Tea', price: 10 },
      { name: 'Ginger Tea', price: 20 },
      { name: 'Special Malai Cha', price: 50 },
      { name: 'Shahi Masala Tea', price: 50 },
      { name: 'Pora Ruti & Malai Cha', price: 75 },
    ],
  },
  {
    id: 'snacks', bn: 'নাশতা', en: 'Snacks', tone: 'purple', photo: '/images/food/snacks.webp', caption: 'Crunchy!',
    items: [
      { name: 'Momo', qty: '5 pcs', price: 120 },
      { name: 'Chicken Nuggets', qty: '5 pcs', price: 100 },
      { name: 'Aloo Paratha', price: 60 },
      { name: 'Mini Pizza', price: 60 },
      { name: 'Chicken Chop', price: 50 },
      { name: 'Chicken Veg Roll', price: 50 },
      { name: 'Shingara', price: 50 },
      { name: 'Mini Shingara', qty: '5 pcs', price: 40 },
      { name: 'Mini Somucha', qty: '5 pcs', price: 40 },
    ],
  },
  {
    id: 'pitha', bn: 'শীতের পিঠা', en: 'Winter Pitha', tone: 'green', photo: '/images/food/pitha.webp', caption: 'Winter treats',
    items: [
      { name: 'Nokshi Pitha', price: 50 },
      { name: 'Puli Pitha', price: 25 },
      { name: 'Patishapta Pitha', price: 35 },
    ],
  },
]

export const COMBO_PHOTO = { photo: '/images/food/combo.webp', caption: 'Adda time' }

export const COMBOS = [
  { name: 'Cha + Shingara', what: 'Milk tea + 1 shingara', price: 60, save: 10 },
  { name: 'Breakfast Plate', what: 'Aloo paratha + milk tea', price: 75, save: 5 },
  { name: 'Momo + Cha', what: '5 momos + milk tea', price: 130, save: 10 },
  { name: 'Malai Moment', what: 'Malai cha + mini somucha (5 pcs)', price: 80, save: 10 },
  { name: 'Winter Pitha Plate', what: 'Nokshi + puli + patishapta', price: 100, save: 10 },
  { name: 'Adda Pack', what: '5 milk teas + 5 plates of mini shingara', price: 270, save: 30 },
]

export const NOTES = ['All prices in taka', 'Snacks served with sauce', 'Takeaway available']
