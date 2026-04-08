/**
 * vocabService.js
 *
 * Helpers for loading and extracting data
 * from Skohub-published SKOS vocabularies.
 */

/**
 * Load skohub vocab
 * @param url pointing to the index.json provided by skohub
 * @returns {Promise<any>} json payload for vocab
 */
export async function loadVocabulary(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load vocabulary: ${url}`);
  }

  const skos = await response.json();
  return skos;
}

/**
 * Flattens vocab into array of concepts
 * @param skos json payload from skohub
 * @returns {*[]} array of concepts
 */
export function collectAllConcepts(skos) {
  const result = [];

  function visit(concept) {
    result.push(concept);

    if (Array.isArray(concept.narrower)) {
      for (const child of concept.narrower) {
        visit(child);
      }
    }
  }

  for (const topConcept of skos.hasTopConcept ?? []) {
    visit(topConcept);
  }

  return result;
}

/**
 * Checks if concept has a hiddenLabel property
 * @param concept
 * @returns {boolean}
 */
export function hasHiddenLabel(concept) {
  return Boolean(concept.hiddenLabel);
}

/**
 * Filter concepts by a check function
 * @param skos json payload from skohub
 * @param filter check function to return true/false on concepts
 * @returns {*[]} concepts matching the filter
 */
export function selectConcepts(skos, { filter = hasHiddenLabel } = {}) {
  return collectAllConcepts(skos).filter(filter);
}

/**
 * convert json payload from skohub into an array of options
 * @param skos json payload by skohub
 * @param lang language to use for options
 * @param useUriAsValue if full concept id should be used as value
 * @param filter filter function to filter concepts to return (default: hiddenLabel)
 * @returns {{keywords, definition: *, label, value: *}[]} options array with concept metadata
 */
export function extractEnumOptions(skos, { lang = 'en', useUriAsValue = true, filter } = {}) {
  const concepts = selectConcepts(skos, { filter });

  return concepts.map((concept) => ({
    value: useUriAsValue ? concept.id : concept.id.split('/').pop(),

    label: concept.prefLabel?.[lang] ?? concept.prefLabel?.en ?? concept.id.split('/').pop(),

    definition: concept.definition?.[lang],
    keywords: concept.hiddenLabel?.[lang] ?? [],
  }));
}

export async function loadSkohubEnum(url, options = {}) {
  const skos = await loadVocabulary(url);
  return extractEnumOptions(skos, options);
}
