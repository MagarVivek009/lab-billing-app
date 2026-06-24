import Fuse from "fuse.js";

export function matchTests(extractedTests, priceList) {
  const searchList = [];

  priceList.forEach((item) => {
    searchList.push({
      searchTerm: item.name,
      originalItem: item,
    });
    if (item.aliases) {
      item.aliases.forEach((alias) => {
        searchList.push({
          searchTerm: alias,
          originalItem: item,
        });
      });
    }
  });

  const fuse = new Fuse(searchList, {
    keys: ["searchTerm"],
    threshold: 0.3,
    includeScore: true,
  });

  const matched = [];
  const unmatched = [];
  const pendingAllergy = []; // ← new: allergy tests waiting for selection

  extractedTests.forEach((testName) => {
    const results = fuse.search(testName);

    if (results.length > 0) {
      const bestMatch = results[0].item.originalItem;

      // If it's an allergy test, send to pending instead of matched
      if (bestMatch.category) {
        pendingAllergy.push({
          extractedName: testName, // what Gemini found
        });
      } else {
        matched.push({
          extractedName: testName,
          matchedName: bestMatch.name,
          price: bestMatch.price,
        });
      }
    } else {
      // Check if the word "allergy" appears — still trigger selector
      if (
        testName.toLowerCase().includes("allergy") ||
        testName.toLowerCase().includes("chikungunya")
      ) {
        pendingAllergy.push({
          extractedName: testName,
          category: bestMatch.category, // ← add this
        });
      } else {
        unmatched.push(testName);
      }
    }
  });

  const total = matched.reduce((sum, item) => sum + item.price, 0);

  return { matched, unmatched, pendingAllergy, total };
}
