// src/processing/signMapper.ts

export interface GestureSequence {
    word: string;
    emoji: string;
    description: string;
}

// In Option B, we are translating words into gesture representations and sequences to animate the avatar logic.
const signLanguageDict: Record<string, Omit<GestureSequence, 'word'>> = {
    hello: { emoji: '👋', description: 'Wave hand smoothly from side to side' },
    good: { emoji: '👍', description: 'Hand extending forward from chin' },
    morning: { emoji: '🌅', description: 'Flat hand crossing resting arm' },
    student: { emoji: '🧑‍🎓', description: 'Mimic opening a book, then gesture person' },
    teacher: { emoji: '🧑‍🏫', description: 'Both hands pull out from forehead, then person gesture' },
    book: { emoji: '📖', description: 'Both palms pushed together, then open like reading' },
    learn: { emoji: '🧠', description: 'Grab from palm and pull up to forehead' },
    science: { emoji: '🧪', description: 'Pouring unseen test tubes into each other' },
    water: { emoji: '💧', description: 'Tap ' + "'W'" + ' sign (index, middle, ring finger up) to chin' },
    sun: { emoji: '☀️', description: 'Draw a circle in the sky, open fingers out like rays' },
};

export const tokenizeSignGestures = (text: string): GestureSequence[] => {
    const words = text.replace(/[.,!?]/g, '').split(/\s+/).filter(w => w.length > 0);

    return words.map(word => {
        const lower = word.toLowerCase();
        if (signLanguageDict[lower]) {
            return { word, ...signLanguageDict[lower] };
        }
        // Fingerspelling fallback for unknown words
        return {
            word,
            emoji: '🔤',
            description: `Fingerspell: ${word.toUpperCase()}`
        };
    });
};

export const processSignLanguage = async (text: string): Promise<GestureSequence[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(tokenizeSignGestures(text));
        }, 20); // Fast tokenizer
    });
}
