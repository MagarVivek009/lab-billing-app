import { useState } from 'react'
import { useDropzone } from 'react-dropzone'

function UploadBox({ onImageSelect }) {
  const [preview, setPreview] = useState(null)

  const handleFile = (file) => {
    if (!file) return
    setPreview(URL.createObjectURL(file))
    onImageSelect(file)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => handleFile(acceptedFiles[0]),
    accept: { 'image/*': [] },
    multiple: false
  })

  return (
    <div className="max-w-lg mx-auto mt-10 p-6">

      {/* Drag and Drop Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
          ${isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-400 hover:border-blue-500 hover:bg-blue-50'
          }`}
      >
        <input {...getInputProps()} />
        <div className="text-5xl mb-3">🖼️</div>
        <p className="text-gray-600 font-medium">Click or drag prescription here</p>
        <p className="text-gray-400 text-sm mt-1">Supports JPG, PNG</p>
      </div>

      {/* Camera Button for Mobile */}
      <div className="text-center mt-4">
        <label className="px-4 py-2 bg-green-500 text-white rounded-lg cursor-pointer hover:bg-green-600 transition-colors">
          📷 Take Photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </label>
      </div>

      {/* Preview */}
      {preview && (
        <div className="mt-6">
          <p className="text-gray-500 text-sm mb-2">Prescription Preview:</p>
          <img
            src={preview}
            alt="Prescription preview"
            className="rounded-xl w-full object-contain max-h-64 shadow-md"
          />
        </div>
      )}

    </div>
  )
}

export default UploadBox