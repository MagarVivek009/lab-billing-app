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
  const pendingAllergy = [];

  extractedTests.forEach((testName) => {
    const results = fuse.search(testName);

    if (results.length > 0) {
      const bestMatch = results[0].item.originalItem;

      if (bestMatch.category) {
        // ← category is now included ✅
        pendingAllergy.push({
          extractedName: testName,
          category: bestMatch.category,
        });
      } else {
        matched.push({
          extractedName: testName,
          matchedName: bestMatch.name,
          price: bestMatch.price,
        });
      }
    } else {
      // Word-based fallback when Fuse finds nothing
      if (testName.toLowerCase().includes("allergy")) {
        pendingAllergy.push({
          extractedName: testName,
          category: "allergy",
        });
      } else if (testName.toLowerCase().includes("chikungunya")) {
        pendingAllergy.push({
          extractedName: testName,
          category: "chikungunya",
        });
      } else if (testName.toLowerCase().includes("dengue")) {
        pendingAllergy.push({
          extractedName: testName,
          category: "dengue",
        });
      } else if (testName.toLowerCase().includes("culture")) {
        pendingAllergy.push({
          extractedName: testName,
          category: "culture",
        });
      } else if (testName.toLowerCase().includes("fever")) {
        pendingAllergy.push({
          extractedName: testName,
          category: "fever",
        });
      } else {
        unmatched.push(testName);
      }
    }
  });

  const total = matched.reduce((sum, item) => sum + item.price, 0);

  return { matched, unmatched, pendingAllergy, total };
}
