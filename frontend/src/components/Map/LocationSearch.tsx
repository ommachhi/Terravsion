import { useState } from 'react'
import { Search } from 'lucide-react'

export default function LocationSearch() {
  const [query, setQuery] = useState('')

  const handleSearch = async (value: string) => {
    setQuery(value)
    if (value.length > 2) {
      // TODO: Call geocoding API and show suggestions
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-3">
        <Search size={20} className="text-gray-500" />
        <input
          type="text"
          placeholder="Search location..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="flex-1 bg-transparent outline-none text-white placeholder-gray-500"
        />
      </div>
    </div>
  )
}
