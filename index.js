const Hypher = require('./libs/hypher');
const english = require('./libs/en-us');

const h = new Hypher(english);

ChatLib.chat("&d&l[ NatsumeIfy ] &r&9Currently Natsume-ifying messaGES! Escape normal chat with /g");

function natsumeIfy(sentence) {
    const words = sentence.split(" ");
    const punctuation = [".", ",", "!", "?", ";", ":", "-", "\"", "'", "(", ")", "[", "]", "{", "}"];
    const newSentence = [];

    if (sentence.includes("/g")) return sentence; // [ /g ] to mark genuine speech

    let modifiedEnd = false;
    if (punctuation.every(punct => words[words.length - 1].slice(-1) !== punct)) {
        words[words.length - 1] += ".";
        modifiedEnd = true;
    }

    for (let i = 0; i < words.length; i++) {
        if (punctuation.some(punct => words[i].slice(-1) === punct)) {
            let cleanWord = words[i];
            let index = 0;
            
            while (cleanWord.length > 0 && punctuation.some(punct => cleanWord.slice(-1) === punct)) {
                cleanWord = cleanWord.slice(0, -1); // remove trailing punctuation
                index++;
            }

            if (cleanWord.length === 0) {
                newSentence.push(words[i]);
                continue;
            }

            const brokenWord = h.hyphenate(cleanWord);

            if (brokenWord.length > 1) {
                brokenWord[brokenWord.length - 1] = brokenWord[brokenWord.length - 1].toUpperCase(); // capitalize last syllable
            } else {
                brokenWord[0] = brokenWord[0].slice(0, -1) + brokenWord[0].slice(-1).toUpperCase(); // capitalize last character
            }

            brokenWord[brokenWord.length - 1] += words[i].slice(-index); // put punctuation back

            if (modifiedEnd && i === words.length - 1) {
                brokenWord[brokenWord.length - 1] = brokenWord[brokenWord.length - 1].slice(0, -1);
            }

            newSentence.push(brokenWord.join(""));
        } else {
            newSentence.push(words[i]);
        }
    }

    return newSentence.join(" ");
}

let isSending = false;

register("messageSent", (message, event) => {
    if (isSending || message.startsWith("/")) return;

    cancel(event);

    let formatted = natsumeIfy(message);
    if (formatted.length > 100) {
        formatted = formatted.substring(0, 100);
    }

    isSending = true;
    ChatLib.say(formatted);
    isSending = false;
});