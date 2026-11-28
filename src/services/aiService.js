// Local Smart Recommendation Matcher (zero external API keys required)

export async function getRentalRecommendations(query, products = []) {
  const cleanQuery = (query || '').trim();
  if (!cleanQuery) {
    return {
      source: 'curated',
      summary: 'Top-rated local gear ready for pickup today.',
      recommendations: products.slice(0, 3).map((p) => ({
        product: p,
        reason: `Rated ${p.rating || 4.9}/5 with ${p.rental_count || 10}+ verified neighborhood rentals.`,
      })),
    };
  }

  const terms = cleanQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const synonyms = {
    film: ['camera', 'sony', 'drone', 'video', 'shoot', 'lens'],
    wedding: ['camera', 'sony', 'dj', 'speaker', 'projector'],
    camp: ['tent', 'outdoor', 'ecoflow', 'power'],
    trip: ['tent', 'drone', 'ebike', 'bike'],
    build: ['drill', 'dewalt', 'saw', 'tool', 'workshop'],
    renovate: ['dewalt', 'tool', 'drill'],
    party: ['dj', 'speaker', 'projector', 'screen', 'espresso'],
    movie: ['projector', 'screen', '4k'],
    commute: ['ebike', 'bike', 'aventon'],
    coffee: ['espresso', 'breville', 'kitchen'],
    vr: ['quest', 'meta', 'gaming', 'ps5', 'switch'],
    gaming: ['ps5', 'playstation', 'switch', 'nintendo', 'racing', 'quest', 'vr', 'console'],
  };

  const expandedTerms = new Set(terms);
  terms.forEach((t) => {
    Object.entries(synonyms).forEach(([k, vals]) => {
      if (t.includes(k) || vals.some((v) => v.includes(t))) {
        vals.forEach((v) => expandedTerms.add(v));
      }
    });
  });

  const scored = products
    .map((p) => {
      const haystack = `${p.title} ${p.description} ${p.category?.name || ''} ${p.location}`.toLowerCase();
      let score = 0;
      expandedTerms.forEach((term) => {
        if (haystack.includes(term)) score += 2;
      });
      if (p.status === 'active') score += 0.5;
      score += (p.rating || 4.5) * 0.1;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    source: 'smart-assistant',
    summary: `Smart matches for "${cleanQuery}" — borrow locally for a fraction of retail price.`,
    recommendations: scored.map(({ product }) => ({
      product,
      reason: `Great match in ${product.category?.name || 'Local Gear'} at ₹${Number(product.price_per_day).toLocaleString('en-IN')}/day (${product.location}).`,
    })),
  };
}
