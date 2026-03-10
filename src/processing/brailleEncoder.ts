// src/processing/brailleEncoder.ts

// Basic mapping from Latin alphabet to Unicode Braille patterns
const brailleMap: Record<string, string> = {
    a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑',
    f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚',
    k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕',
    p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞',
    u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵',
    '1': '⠼⠁', '2': '⠼⠃', '3': '⠼⠉', '4': '⠼⠙', '5': '⠼⠑',
    '6': '⠼⠋', '7': '⠼⠛', '8': '⠼⠓', '9': '⠼⠊', '0': '⠼⠚',
    ' ': ' ', '.': '⠲', ',': '⠂', '?': '⠦', '!': '⠖',
    ';': '⠆', ':': '⠒', '-': '⠤', '\'': '⠄', '"': '⠦',
};

export const convertTextToBraille = (text: string): string => {
    return text
        .toLowerCase()
        .split('')
        .map(char => brailleMap[char] || char) // fallback to original if not mapped
        .join('');
};

/**
 * Simulates a delay for an async worker converting a chunk
 */
export const processBrailleChunk = async (text: string): Promise<string> => {
    return new Promise((resolve) => {
        // Artificial latency < 50ms for performance emulation
        setTimeout(() => {
            resolve(convertTextToBraille(text));
        }, 10);
    });
};
