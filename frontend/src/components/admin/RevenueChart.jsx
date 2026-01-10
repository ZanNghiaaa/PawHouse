import { useState } from 'react'

export default function RevenueChart() {
  const [period, setPeriod] = useState('week')
  
  const data = {
    week: [
      { day: 'T2', value: 45, label: '4.5tr' },
      { day: 'T3', value: 62, label: '6.2tr' },
      { day: 'T4', value: 55, label: '5.5tr' },
      { day: 'T5', value: 78, label: '7.8tr' },
      { day: 'T6', value: 88, label: '8.8tr' },
      { day: 'T7', value: 95, label: '9.5tr' },
      { day: 'CN', value: 72, label: '7.2tr' }
    ],
    month: [
      { day: 'T1', value: 65, label: '65tr' },
      { day: 'T2', value: 78, label: '78tr' },
      { day: 'T3', value: 82, label: '82tr' },
      { day: 'T4', value: 70, label: '70tr' }
    ]
  }

  const currentData = data[period]
  const maxValue = Math.max(...currentData.map(d => d.value))

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Doanh thu</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setPeriod('week')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                period === 'week'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Tuần
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                period === 'month'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Tháng
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-end justify-between gap-4 h-64">
          {currentData.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center h-48 group">
                <div
                  className="w-full bg-gradient-to-t from-orange-500 to-amber-500 rounded-t-lg hover:opacity-80 transition-opacity relative"
                  style={{ height: `${(item.value / maxValue) * 100}%` }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.label}
                  </div>
                </div>
              </div>
              <span className="text-sm font-medium text-gray-600">{item.day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
