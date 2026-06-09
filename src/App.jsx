import { useState } from 'react'
import UploadBox from './components/UploadBox'

function App() {
  const [selectedImage, setSelectedImage] = useState(null)

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
        Lab Billing App
      </h1>
      <UploadBox onImageSelect={(file) => setSelectedImage(file)} />
    </div>
  )
}

export default App