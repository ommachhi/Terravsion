export default function SideBySide() {
  return (
    <div className="w-full h-96 bg-gray-900 rounded-lg border border-gray-700 grid grid-cols-2 gap-4 p-4">
      {/* TODO: Implement side-by-side image comparison */}
      <div className="bg-gray-800 rounded flex items-center justify-center text-gray-500">
        Year A
      </div>
      <div className="bg-gray-800 rounded flex items-center justify-center text-gray-500">
        Year B
      </div>
    </div>
  )
}
