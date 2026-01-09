import { useState } from 'react'

export default function TopProducts() {
  const [products] = useState([
    {
      id: 1,
      name: 'Royal Canin Mini Adult',
      category: 'Thức ăn cho chó',
      sold: 245,
      revenue: '12.250.000đ',
      image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=100&h=100&fit=crop'
    },
    {
      id: 2,
      name: 'Whiskas Kitten Ocean Fish',
      category: 'Thức ăn cho mèo',
      sold: 198,
      revenue: '8.910.000đ',
      image: 'https://images.unsplash.com/photo-1589883661923-6476cb0ae9f2?w=100&h=100&fit=crop'
    },
    {
      id: 3,
      name: 'Pedigree Adult Chicken',
      category: 'Thức ăn cho chó',
      sold: 176,
      revenue: '7.040.000đ',
      image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=100&h=100&fit=crop'
    },
    {
      id: 4,
      name: 'Me-O Adult Tuna',
      category: 'Thức ăn cho mèo',
      sold: 154,
      revenue: '6.160.000đ',
      image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=100&h=100&fit=crop'
    },
    {
      id: 5,
      name: 'Smart Heart Puppy',
      category: 'Thức ăn cho chó',
      sold: 132,
      revenue: '5.280.000đ',
      image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=100&h=100&fit=crop'
    }
  ])

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-xl font-bold text-gray-900">Sản phẩm bán chạy</h2>
      </div>

      <div className="p-6 space-y-4">
        {products.map((product, index) => (
          <div key={product.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-sm">
              {index + 1}
            </div>
            <img
              src={product.image}
              alt={product.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.category}</p>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900">{product.revenue}</div>
              <div className="text-sm text-gray-500">{product.sold} đã bán</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
