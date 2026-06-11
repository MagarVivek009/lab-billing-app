import { useState } from "react";
import axios from "axios";
import UploadBox from "./components/UploadBox";
import { matchTests } from "./utils/matchTests";

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [matched, setMatched] = useState([]);
  const [unmatched, setUnmatched] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageSelect = async (file) => {
    setSelectedImage(file);
    setMatched([]);
    setUnmatched([]);
    setTotal(0);
    setError(null);
    setLoading(true);

    try {
      // Step 1 — Convert image to Base64
      const base64 = await convertToBase64(file);

      // Step 2 — Send to serverless function
      const response = await axios.post("/api/extract-tests", {
        imageBase64: base64,
        mimeType: file.type,
      });

      const extractedTests = response.data.tests;

      // Step 3 — Fetch price list
      const priceResponse = await fetch("/prices.json");
      const priceList = await priceResponse.json();

      // Step 4 — Match tests to prices
      const { matched, unmatched, total } = matchTests(
        extractedTests,
        priceList,
      );

      setMatched(matched);
      setUnmatched(unmatched);
      setTotal(total);
    } catch (err) {
      console.error(err);
      setError("Failed to extract tests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
        Lab Billing App
      </h1>

      <UploadBox onImageSelect={handleImageSelect} />

      {/* Loading State */}
      {loading && (
        <div className="text-center mt-6">
          <p className="text-blue-500 font-medium animate-pulse">
            Reading prescription...
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="max-w-lg mx-auto mt-4 p-4 bg-red-50 border border-red-300 rounded-xl">
          <p className="text-red-500">{error}</p>
        </div>
      )}

      {/* Matched Tests */}
      {matched.length > 0 && (
        <div className="max-w-lg mx-auto mt-6 p-6 bg-white rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-gray-700 mb-4">
            matched Tests
          </h2>
          <ul className="space-y-2">
            {matched.map((item, index) => (
              <li
                key={index}
                className="flex justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <span className="text-gray-700">{item.matchedName}</span>
                <span className="text-green-600 font-medium">
                  ₹{item.price}
                </span>
              </li>
            ))}
          </ul>

          {/* Total */}
          <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
            <span className="text-xl font-bold text-gray-700">Total</span>
            <span className="text-xl font-bold text-blue-600">₹{total}</span>
          </div>
        </div>
      )}

      {/* Unmatched Tests */}
      {unmatched.length > 0 && (
        <div className="max-w-lg mx-auto mt-4 p-6 bg-yellow-50 rounded-xl border border-yellow-200">
          <h2 className="text-lg font-bold text-yellow-700 mb-3">
            ⚠️ Tests Not Found in Database
          </h2>
          <ul className="space-y-2">
            {unmatched.map((test, index) => (
              <li key={index} className="text-yellow-700 text-sm">
                • {test}
              </li>
            ))}
          </ul>
          <p className="text-yellow-600 text-xs mt-3">
            Please check these manually and add them to your price list.
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
