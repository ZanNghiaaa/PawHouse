import { AdminLayout, StatCard, RecentOrders, TopProducts, QuickActions, RevenueChart } from '../../components/admin'

export default function AdminDashboardPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon="💰"
            label="Doanh thu tháng này"
            value="48.5tr"
            trend="up"
            trendValue="+12.5%"
            color="orange"
          />
          <StatCard
            icon="🛍️"
            label="Đơn hàng mới"
            value="156"
            trend="up"
            trendValue="+8.2%"
            color="blue"
          />
          <StatCard
            icon="👥"
            label="Khách hàng mới"
            value="89"
            trend="up"
            trendValue="+5.4%"
            color="green"
          />
          <StatCard
            icon="📦"
            label="Sản phẩm bán ra"
            value="1,247"
            trend="down"
            trendValue="-2.1%"
            color="purple"
          />
        </div>

        {/* Revenue Chart & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RevenueChart />
          </div>
          <div>
            <QuickActions />
          </div>
        </div>

        {/* Recent Orders */}
        <RecentOrders />

        {/* Top Products */}
        <TopProducts />
      </div>
    </AdminLayout>
  )
}
