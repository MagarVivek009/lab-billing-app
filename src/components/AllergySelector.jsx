function AllergySelector({ extractedName, allergyTests, onSelect, category }) {
  return (
    <div className="max-w-lg mx-auto mt-4 p-6 bg-orange-50 border border-orange-300 rounded-xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">⚠️</span>
        <div>
          <h3 className="text-orange-700 font-bold text-lg">
            Multiple Options Found
          </h3>
          <p className="text-orange-600 text-sm">
            Prescription says: <strong>"{extractedName}"</strong>
          </p>
          <p className="text-orange-500 text-xs mt-1">
            Please select the correct test:
          </p>
        </div>
      </div>

      <div className="space-y-2 mt-4">
        {allergyTests.length === 0 && (
          <p className="text-red-500 text-sm">
            No options found for this category.
          </p>
        )}
        {allergyTests.map((test) => (
          <button
            key={test.code}
            onClick={() => onSelect(test)}
            className="w-full flex justify-between items-center p-3 bg-white border border-orange-200 rounded-lg hover:bg-orange-100 hover:border-orange-400 transition-colors cursor-pointer text-left"
          >
            <div>
              <span className="text-xs text-gray-400 font-mono">
                {test.code}
              </span>
              <p className="text-gray-700 font-medium text-sm">{test.name}</p>
            </div>
            <span className="text-orange-600 font-bold">₹{test.price}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default AllergySelector;
