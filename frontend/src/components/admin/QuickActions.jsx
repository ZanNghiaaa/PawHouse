export default function QuickActions() {
  const actions = [
    { icon: '➕', label: 'Thêm sản phẩm', color: 'from-orange-500 to-amber-500' },
    { icon: '📝', label: 'Tạo đơn hàng', color: 'from-blue-500 to-cyan-500' },
    { icon: '👥', label: 'Thêm khách hàng', color: 'from-green-500 to-emerald-500' },
    { icon: '🎫', label: 'Tạo khuyến mãi', color: 'from-purple-500 to-pink-500' }
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Thao tác nhanh</h2>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-gradient-to-r ${action.color} text-white hover:shadow-lg hover:-translate-y-1 transition-all`}
          >
            <span className="text-3xl">{action.icon}</span>
            <span className="font-medium text-sm">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
