import { loadSkohubEnum } from './vocabService';

global.fetch = jest.fn();

const mockSkohubPayload = {
  id: 'https://w3id.org/toRoll/vocs/taginOM/',
  type: 'ConceptScheme',
  title: {
    en: 'TOM Letters',
    de: 'TOM Buchstaben',
  },
  hasTopConcept: [
    {
      id: 'https://w3id.org/toRoll/vocs/taginOM/alef',
      prefLabel: { en: 'alef', de: 'alef' },
      narrower: [
        {
          id: 'https://w3id.org/toRoll/vocs/taginOM/alef_0001',
          prefLabel: { en: 'alef_0001', de: 'alef_0001' },
          definition: {
            en: 'Variant 0001',
            de: 'Variante 0001',
          },
          hiddenLabel: {
            en: ['1tag'],
            de: ['1tag'],
          },
        },
        {
          id: 'https://w3id.org/toRoll/vocs/taginOM/alef_0002',
          prefLabel: { en: 'alef_0002', de: 'alef_0002' },
          hiddenLabel: { en: ['pretzel'], de: ['Kringel'] },
        },
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Tests                                                              */
/* ------------------------------------------------------------------ */

describe('vocabService – loadSkohubEnum', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('loads and extracts non-top concepts as enum options', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => mockSkohubPayload,
    });

    const result = await loadSkohubEnum('https://w3id.org/toRoll/vocs/taginOM/index.json', {
      lang: 'en',
      useUriAsValue: true,
    });

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      'https://w3id.org/toRoll/vocs/taginOM/index.json',
      expect.objectContaining({
        headers: { Accept: 'application/json' },
      }),
    );

    //Retrieve and return english values
    expect(result).toEqual([
      {
        value: 'https://w3id.org/toRoll/vocs/taginOM/alef_0001',
        label: 'alef_0001',
        definition: 'Variant 0001',
        keywords: ['1tag'],
      },
      {
        value: 'https://w3id.org/toRoll/vocs/taginOM/alef_0002',
        label: 'alef_0002',
        definition: undefined,
        keywords: ['pretzel'],
      },
    ]);

    //Retrieve and return german values
    const result2 = await loadSkohubEnum('https://w3id.org/toRoll/vocs/taginOM/index.json', {
      lang: 'de',
      useUriAsValue: true,
    });

    expect(result2).toEqual([
      {
        value: 'https://w3id.org/toRoll/vocs/taginOM/alef_0001',
        label: 'alef_0001',
        definition: 'Variante 0001',
        keywords: ['1tag'],
      },
      {
        value: 'https://w3id.org/toRoll/vocs/taginOM/alef_0002',
        label: 'alef_0002',
        definition: undefined,
        keywords: ['Kringel'],
      },
    ]);
  });

  it('does not include top concepts in the enum', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSkohubPayload,
    });

    const result = await loadSkohubEnum('https://w3id.org/toRoll/vocs/taginOM/index.json');

    const values = result.map((r) => r.value);

    expect(values).not.toContain('https://w3id.org/toRoll/vocs/taginOM/alef');
  });

  it('throws if fetch fails', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
    });

    await expect(loadSkohubEnum('https://w3id.org/toRoll/vocs/taginOM/index.json')).rejects.toThrow(
      'Failed to load vocabulary',
    );
  });
});
