// src/processing/tribalDictionary.ts

export type TribalLanguage = 'Gondi' | 'Santhali' | 'Kurukh' | 'Bhili' | 'Toda';

// Concept-based mapping for demonstration without an external API key (which could block).
// In a full production pipeline, this interfaces with Bhashini API or similar translation models.
const dictionary: Record<string, Record<TribalLanguage, string>> = {
    hello: { Gondi: 'Sewa', Santhali: 'Johar', Kurukh: 'Jharkhandi', Bhili: 'Ram Ram', Toda: 'Poh' },
    welcome: { Gondi: 'Neeku swaagath', Santhali: 'Sagun daram', Kurukh: 'Barab', Bhili: 'Avo', Toda: 'Pudithiye' },
    student: { Gondi: 'Siksyarthi', Santhali: 'Pathua', Kurukh: 'Pell', Bhili: 'Vidhyarthi', Toda: 'Poodiyar' },
    teacher: { Gondi: 'Mastari', Santhali: 'Guru', Kurukh: 'Gurru', Bhili: 'Master', Toda: 'Maister' },
    science: { Gondi: 'Vigyan', Santhali: 'Bigan', Kurukh: 'Vigyan', Bhili: 'Vigyan', Toda: 'Vigyan' },
    book: { Gondi: 'Pustak', Santhali: 'Puthi', Kurukh: 'Pustak', Bhili: 'Chopdi', Toda: 'Puthk' },
    learn: { Gondi: 'Karch', Santhali: 'Ched', Kurukh: 'Sikh', Bhili: 'Shikh', Toda: 'Padik' },
    good: { Gondi: 'Besh', Santhali: 'Buge', Kurukh: 'Dau', Bhili: 'Haru', Toda: 'Olidh' },
    water: { Gondi: 'Eer', Santhali: 'Da', Kurukh: 'Amm', Bhili: 'Pani', Toda: 'Neer' },
    sun: { Gondi: 'Pord', Santhali: 'Singi', Kurukh: 'Biri', Bhili: 'Suraj', Toda: 'Nesh' },
};

const fallbackTranslations = (word: string, language: TribalLanguage) => `[${language}: ${word}]`;

export const translateToTribal = (text: string, language: TribalLanguage): string => {
    const words = text.split(/\b/);

    return words.map(chunk => {
        // Keep punctuation intact
        if (!/^[a-zA-Z]+$/.test(chunk)) return chunk;

        const lower = chunk.toLowerCase();

        if (dictionary[lower]) {
            // Return translated word with matched casing
            const translated = dictionary[lower][language];
            return chunk[0] === chunk[0].toUpperCase()
                ? translated.charAt(0).toUpperCase() + translated.slice(1)
                : translated;
        }

        // For unregistered words in this demo dictionary, show a heuristic transliteration style fallback
        return chunk;
    }).join('');
};

/**
 * Worker simulator latency
 */
export const processTribalTranslation = async (text: string, language: TribalLanguage): Promise<string> => {
    return new Promise((resolve) => {
        // Latency of 50ms-150ms simulating API translation call
        setTimeout(() => {
            resolve(translateToTribal(text, language));
        }, 100);
    });
};
