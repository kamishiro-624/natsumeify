// THIS VERSION IS USED FOR CTJS 26.2
//
// REPLACE THE EXISTING INDEX.JS AND RENAME THIS FILE TO "INDEX.JS"
// OR CHANGE ENTRY POINT IN metadata.json

const Hypher = require('./libs/hypher');
const english = require('./libs/en-us');

const h = new Hypher(english);

ChatLib.chat("&d&l[ NatsumeIfy ] &r&9Currently Natsume-ifying mesSAGES! Escape normal chat with &7/g&9, or run &7/natsume&9 to toggle the modULE.");

function natsumeIfy(sentence) {
    if (sentence.includes("/g")) {
        ChatLib.chat("&d&l[ NatsumeIfy ] &r&9This message was escaped with [ /g ].");
        return sentence.replaceAll("/g", "").trim();
    }

    const words = sentence.split(" ");
    const punctuation = [".", ",", "!", "?", ";", ":", "-", "\"", "'", "(", ")", "[", "]", "{", "}"];
    const newSentence = [];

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
                cleanWord = cleanWord.slice(0, -1);
                index++;
            }

            if (cleanWord.length === 0) {
                newSentence.push(words[i]);
                continue;
            }

            const brokenWord = h.hyphenate(cleanWord);

            if (brokenWord.length > 1) {
                brokenWord[brokenWord.length - 1] = brokenWord[brokenWord.length - 1].toUpperCase();
            } else {
                brokenWord[0] = brokenWord[0].slice(0, -1) + brokenWord[0].slice(-1).toUpperCase();
            }

            brokenWord[brokenWord.length - 1] += words[i].slice(-index);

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
let toggled = true;

register("messageSent", (message, event) => {
    const validPrefixes = ["/pc ", "/ac ", "/gc ", "/r ", "/msg "];

    if (!toggled || isSending) return;
    
    const matchedPrefix = validPrefixes.find(prefix => message.startsWith(prefix));
    if (message.startsWith("/") && !matchedPrefix) return;

    cancel(event);

    let formatted;
    if (matchedPrefix) {
        const content = message.slice(matchedPrefix.length);
        formatted = matchedPrefix + natsumeIfy(content);
    } else {
        formatted = natsumeIfy(message);
    }

    if (formatted.length > 256) {
        formatted = formatted.substring(0, 256);
    }

    isSending = true;
    ChatLib.say(formatted);
    isSending = false;
});

const statusText = new Text("", 0, 0).setShadow(true);

register("renderOverlay", (ctx) => {
    const str = toggled ? "&7NatsumeIfy is currently &aON" : "&7NatsumeIfy is currently &cOFF";
    statusText
        .setString(str)
        .setX((Renderer.screen.getWidth() / 2) - (Renderer.getStringWidth(str) / 2))
        .setY(Renderer.screen.getHeight() - 60)
        .draw(ctx);
});

register("command", () => {
    toggled = !toggled;
    ChatLib.chat(`&d&l[ NatsumeIfy ] &r&9NatsumeIfy is currently ${toggled ? '&aON' : '&cOFF'}`);
}).setName("natsume");
