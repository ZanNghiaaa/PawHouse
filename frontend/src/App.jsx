import { useState, useEffect } from 'react'

function App() {
  const [apiStatus, setApiStatus] = useState('Checking...')

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setApiStatus(data.message))
      .catch(() => setApiStatus('API not connected'))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-center text-indigo-600 mb-4">
          🐾 PawCare
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Welcome to PawCare - Your Pet Care Solution
        </p>
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <span className="text-sm text-gray-500">API Status: </span>
          <span className="text-sm font-medium text-indigo-600">{apiStatus}</span>
        </div>
      </div>
    </div>
  )
}

export default App
