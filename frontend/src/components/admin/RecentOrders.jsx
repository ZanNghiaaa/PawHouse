import { useState } from 'react'

export default function RecentOrders() {
  const [orders] = useState([
    {
      id: 'ORD001',
      customer: 'Nguyễn Văn A',
      products: 3,
      total: '450.000đ',
      status: 'pending',
      time: '5 phút trước'
    },
    {
      id: 'ORD002',
      customer: 'Trần Thị B',
      products: 1,
      total: '280.000đ',
      status: 'shipping',
      time: '15 phút trước'
    },
    {
      id: 'ORD003',
      customer: 'Lê Văn C',
      products: 5,
      total: '890.000đ',
      status: 'completed',
      time: '1 giờ trước'
    },
    {
      id: 'ORD004',
      customer: 'Phạm Thị D',
      products: 2,
      total: '320.000đ',
      status: 'confirmed',
      time: '2 giờ trước'
    },
    {
      id: 'ORD005',
      customer: 'Hoàng Văn E',
      products: 4,
      total: '650.000đ',
      status: 'pending',
      time: '3 giờ trước'
    }
  ])

  const statusConfig = {
    pending: { label: 'Chờ xác nhận', color: 'bg-yellow-100 text-yellow-700' },
    confirmed: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-700' },
    shipping: { label: 'Đang giao', color: 'bg-purple-100 text-purple-700' },
    completed: { label: 'Hoàn thành', color: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-700' }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Đơn hàng gần đây</h2>
          <button className="text-orange-500 hover:text-orange-600 font-medium text-sm">
            Xem tất cả →
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mã đơn
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Khách hàng
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sản phẩm
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tổng tiền
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Trạng thái
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thời gian
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-medium text-gray-900">{order.id}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-gray-700">{order.customer}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-gray-700">{order.products} sản phẩm</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-semibold text-gray-900">{order.total}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[order.status].color}`}>
                    {statusConfig[order.status].label}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.time}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button className="text-orange-500 hover:text-orange-600 font-medium text-sm">
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
