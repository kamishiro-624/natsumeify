const Hypher = require('./libs/hypher');
const english = require('./libs/en-us');

const h = new Hypher(english);

ChatLib.chat("&d&l[ NatsumeIfy ] &r&9Currently Natsume-ifying messaGES! Escape normal chat with &7/g&9, or run &7/natsume&9 to toggle the modULE.");

function natsumeIfy(sentence) {
    const words = sentence.split(" ");
    const punctuation = [".", ",", "!", "?", ";", ":", "-", "\"", "'", "(", ")", "[", "]", "{", "}"];
    const newSentence = [];

    if (sentence.includes("/g")) {
        ChatLib.chat("&d&l[ NatsumeIfy ] &r&9This message was escaped with [ /g ].");
        return sentence.replaceAll("/g","").trim(); // [ /g ] to mark genuine speech
    }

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
let toggled = true;

register("messageSent", (message, event) => {
    const validPrefix = ["/pc", "/ac", "/gc", "/r", "/msg"]

    if (!toggled || isSending) return;
    if (message.startsWith("/") && validPrefix.every(prefix => !message.startsWith(prefix))) return;

    cancel(event);

    let formatted = natsumeIfy(message);
    if (formatted.length > 100) {
        formatted = formatted.substring(0, 100);
    }

    isSending = true;
    ChatLib.say(formatted);
    isSending = false;
});

const display = new Display();
const text = `&7NatsumeIfy is currently ${toggled ? '&aON' : '&cOFF'}`
display.addLine(text);
display.setRenderLoc((Renderer.screen.getWidth() / 2) - (Renderer.getStringWidth(text) / 2), 300);
// add a loop or sm to make sure it stays positioned correctly

/*
register("postGuiRender", (mouseX, mouseY, gui) => {
  Renderer.drawString(`Mouse: ${mouseX}, ${mouseY}`, (Renderer.screen.getWidth() / 2), (Renderer.screen.getHeight() / 2));
});
*/

register("command", () => {
    toggled = !toggled;
    ChatLib.chat(`&d&l[ NatsumeIfy ] &r&9NatsumeIfy is currently ${toggled ? '&aON' : '&cOFF'}`);
    display.setLine(0, `&7NatsumeIfy is currently ${toggled ? '&aON' : '&cOFF'}`);
}).setName("natsume");
