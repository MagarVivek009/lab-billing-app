import { useState } from "react";
import axios from "axios";
import UploadBox from "./components/UploadBox";
import AllergySelector from "./components/AllergySelector";
import { matchTests } from "./utils/matchTests";

function App() {
  const [categoryMap, setCategoryMap] = useState({});
  const [matched, setMatched] = useState([]);
  const [unmatched, setUnmatched] = useState([]);
  const [pendingAllergy, setPendingAllergy] = useState([]);
  const [allergyTests, setAllergyTests] = useState([]);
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
    setMatched([]);
    setUnmatched([]);
    setPendingAllergy([]);
    setTotal(0);
    setError(null);
    setLoading(true);

    try {
      const base64 = await convertToBase64(file);

      const response = await axios.post("/api/extract-tests", {
        imageBase64: base64,
        mimeType: file.type,
      });

      const extractedTests = response.data.tests;

      const priceResponse = await fetch("/prices.json");
      const priceList = await priceResponse.json();

      // Store all allergy tests for the selector dropdown
      // With this — build a map of all category groups:
      const categoryMap = {};
      priceList.forEach((item) => {
        if (item.category) {
          if (!categoryMap[item.category]) {
            categoryMap[item.category] = [];
          }
          categoryMap[item.category].push(item);
        }
      });
      console.log("categoryMap:", categoryMap); // ← ADD THIS
      setCategoryMap(categoryMap);

      const { matched, unmatched, pendingAllergy, total } = matchTests(
        extractedTests,
        priceList,
      );

      setMatched(matched);
      setUnmatched(unmatched);
      setPendingAllergy(pendingAllergy);
      setTotal(total);
    } catch (err) {
      console.error(err);
      setError("Failed to extract tests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Called when operator selects an allergy test
  const handleAllergySelect = (selectedTest, extractedName) => {
    // Add selected allergy test to matched list
    setMatched((prev) => [
      ...prev,
      {
        extractedName: extractedName,
        matchedName: selectedTest.name,
        price: selectedTest.price,
      },
    ]);

    // Add its price to total
    setTotal((prev) => prev + selectedTest.price);

    // Remove from pending
    setPendingAllergy((prev) =>
      prev.filter((item) => item.extractedName !== extractedName),
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
        Lab Billing App
      </h1>

      <UploadBox onImageSelect={handleImageSelect} />

      {/* Loading */}
      {loading && (
        <div className="text-center mt-6">
          <p className="text-blue-500 font-medium animate-pulse">
            Reading prescription...
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="max-w-lg mx-auto mt-4 p-4 bg-red-50 border border-red-300 rounded-xl">
          <p className="text-red-500">{error}</p>
        </div>
      )}

      {/* Allergy Selector — one card per pending allergy test */}
      {pendingAllergy.map((item, index) => (
        <AllergySelector
          key={index}
          extractedName={item.extractedName}
          allergyTests={categoryMap[item.category] || []}
          onSelect={(selectedTest) =>
            handleAllergySelect(selectedTest, item.extractedName)
          }
        />
      ))}

      {/* Matched Tests */}
      {matched.length > 0 && (
        <div className="max-w-lg mx-auto mt-6 p-6 bg-white rounded-xl shadow-md">
          <h2 className="text-xl font-bold text-gray-700 mb-4">
            Matched Tests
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

          {/* Total — only shows when no pending allergy tests remain */}
          {pendingAllergy.length === 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
              <span className="text-xl font-bold text-gray-700">Total</span>
              <span className="text-xl font-bold text-blue-600">₹{total}</span>
            </div>
          )}

          {/* Waiting message if allergy still pending */}
          {pendingAllergy.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-orange-500 text-sm text-center animate-pulse">
                ⏳ Waiting for allergy test selection...
              </p>
            </div>
          )}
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
