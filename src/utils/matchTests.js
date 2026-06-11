import Fuse from "fuse.js";

export function matchTests(extractedTests, priceList) {
  // Build a flat searchable list from all names and aliases
  const searchList = [];

  priceList.forEach((item) => {
    // Add the main name
    searchList.push({
      searchTerm: item.name,
      originalItem: item,
    });

    // Add each alias
    if (item.aliases) {
      item.aliases.forEach((alias) => {
        searchList.push({
          searchTerm: alias,
          originalItem: item,
        });
      });
    }
  });

  // Set up Fuse.js for fuzzy matching
  const fuse = new Fuse(searchList, {
    keys: ["searchTerm"],
    threshold: 0.3, // 0 = exact match, 1 = match anything
    includeScore: true, // include how confident the match is
  });

  const matched = [];
  const unmatched = [];

  extractedTests.forEach((testName) => {
    const results = fuse.search(testName);

    if (results.length > 0) {
      const bestMatch = results[0].item.originalItem;
      matched.push({
        extractedName: testName, // what Gemini found
        matchedName: bestMatch.name, // what we found in database
        price: bestMatch.price,
      });
    } else {
      unmatched.push(testName);
    }
  });

  // Calculate total
  const total = matched.reduce((sum, item) => sum + item.price, 0);

  return { matched, unmatched, total };
}
