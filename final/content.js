// do a random between 1 to 100 
// if it is 1 to 64 nothing happens
// if it is 65 to 79 whole page font changes
// if it is 80 to 89 every element of the page font is changed 
// if 90 to 94 every letter or something with various fonts whathef mode
// these modes only goes away if the user refreshes the page
// if 95 to 100 replace with various fonts while scrolling chaos mode reverts when scrolling stops

// this is basically schizophrenia simulator you will probably think you are crazy
const extensionAPI = globalThis.browser ?? globalThis.chrome;

async function getSliderSettings() {
    const result = await extensionAPI.storage.local.get("sliders");
    const sliderValues = result.sliders;
    return sliderValues;
}

// first get the fonts/unicode
async function getFonts() {
    const url = chrome.runtime.getURL("data/fonts.json"); // or browser.runtime.getURL
    const response = await fetch(url);
    return response.json();
  }

async function prepare_data() {
    const sliders = await getSliderSettings();
    const fonts = await getFonts();
    return [sliders, fonts];
}

// grab all text elements first
const elements = document.querySelectorAll("title, p")
elements.forEach(el => {
    el.dataset.originalText = el.textContent;
});

const rnd = 100

// mode functions
let chaosCleanup = null;
let runId = 0;

function restoreOriginalText() {
    elements.forEach(el => {
        el.textContent = el.dataset.originalText;
    });
}

// overall this fully
function scrambleText(original, fonts, fontCount, randomPerLetter = false) {
    let result = "";

    // Pick one font for the entire element unless randomPerLetter is enabled.

    // mode is an int change it with ifs
    const elementFont = randomPerLetter
        ? null
        : fonts.fonts[Math.floor(Math.random() * fontCount)];

    for (let char of original) {
        if (!/[a-zA-Z]/.test(char)) {
            result += char;
            continue;
        }

        const trollFont = randomPerLetter
            ? fonts.fonts[Math.floor(Math.random() * fontCount)]
            : elementFont;

        char = char.toUpperCase();
        result += trollFont.data.characters.letters.uppercase[char] ?? char;
    }

    return result;
}

let scrollTimeoutId = null;
let chaosListener = null;

function stopChaos() {
    if (chaosCleanup !== null) {
        chaosCleanup();
        chaosCleanup = null;
    }

    restoreOriginalText();
}

function startChaos(fonts) {

    const fontList = Object.values(fonts.fonts);

    let scrollTimeoutId = null;

    function scrambleVisibleText() {
        elements.forEach(el => {
            const original = el.dataset.originalText;

            el.textContent = scrambleText(
                original,
                { fonts: fontList },
                fontList.length,
                true
            );
        });

        clearTimeout(scrollTimeoutId);

        // Restore text after scrolling stops
        scrollTimeoutId = setTimeout(() => {
            restoreOriginalText();
            scrollTimeoutId = null;
        }, 180);
    }

    // Mouse wheel
    function onWheel() {
        scrambleVisibleText();
    }

    // Touchscreen scrolling
    function onTouchMove() {
        scrambleVisibleText();
    }

    // Keyboard scrolling
    function onKeyDown(event) {
        const scrollKeys = [
            "ArrowUp",
            "ArrowDown",
            "PageUp",
            "PageDown",
            "Home",
            "End",
            " "
        ];

        if (scrollKeys.includes(event.key)) {
            scrambleVisibleText();
        }
    }

    window.addEventListener("wheel", onWheel, {
        passive: true
    });

    window.addEventListener("touchmove", onTouchMove, {
        passive: true
    });

    window.addEventListener("keydown", onKeyDown);

    // Save cleanup function
    chaosCleanup = () => {
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("keydown", onKeyDown);

        clearTimeout(scrollTimeoutId);
        scrollTimeoutId = null;

        restoreOriginalText();
    };
}

// seperate into other functions test for bugs mainly in the scroll and change the way text is changed to only apply to text in the viewport for more intensive cases such as the scroll or maybe to all to improve performance
// now execute the whole script after having the fonts data
async function main() {
    stopChaos(); // Always clean up the previous chaos effect.
    const currentRun = ++runId;
    const [sliders, fonts] = await prepare_data();
    const fontCount = Object.keys(fonts.fonts).length;

    // Ignore outdated calls if another applyEffect happened while loading.
    if (currentRun !== runId) return;

    // Always deactivate the previous effect before applying another.
    if (chaosCleanup !== null) {
        chaosCleanup();
        chaosCleanup = null;
    }

    // Restore the original text before applying the new effect.
    restoreOriginalText();

    // get and calculate the chances
    let n_mode = sliders.find(s => s.id === "nothing-slider").value;
    let mode1 = n_mode + sliders.find(s => s.id === "mode1-slider").value;
    let mode2 = mode1 + sliders.find(s => s.id === "mode2-slider").value;
    let mode3 = mode2 + sliders.find(s => s.id === "mode3-slider").value;
    let mode4 = mode3 + sliders.find(s => s.id === "mode4-slider").value;

    // get a random number
    const mode_choice = Math.floor(Math.random() * rnd); // 0 to 99 is good in this case thats 100 numbers

    // do nothing
    if (mode_choice < n_mode) {
        return;
    }
    // change whole font
    else if (mode_choice < mode1) {
        // get random font
        const troll_font = fonts.fonts[Math.floor(Math.random() * fontCount)]

        elements.forEach(el => {
            const original = el.textContent;
            let result = "";

            for (let char of original) {
                if (!/[a-zA-Z]/.test(char)) {
                    result = result + char
                    continue;
                } else {
                    char = char.toUpperCase();
                    const troll_char = troll_font.data.characters.letters.uppercase[char]
                    result = result + troll_char
                    }
            }
            el.textContent = result});
    }

    // change every element font
    else if (mode_choice < mode2) {
        elements.forEach(el => {
            const original = el.textContent;
            let result = "";
            // get random font
            const troll_font = fonts.fonts[Math.floor(Math.random() * fontCount)]

             for (let char of original) {
                if (!/[a-zA-Z]/.test(char)) {
                    result = result + char
                    continue;
                } else {
                    char = char.toUpperCase();
                    const troll_char = troll_font.data.characters.letters.uppercase[char]
                    result = result + troll_char
                    }
            }
            el.textContent = result;
        })
    }


    // if whathef mode change all mixing unicode
    else if (mode_choice < mode3) {
        elements.forEach(el => {
            const original = el.textContent;
            let result = "";

            for (let char of original) {
                if (!/[a-zA-Z]/.test(char)) {
                    result = result + char
                    continue;
                } else {
                    // get random font
                    const troll_font = fonts.fonts[Math.floor(Math.random() * fontCount)]
                    char = char.toUpperCase();
                    const troll_char = troll_font.data.characters.letters.uppercase[char]
                    result = result + troll_char
                    }
            }
            el.textContent = result;
        })
    }

    // if chaos mode change unicode as well
    else if (mode_choice < mode4) {
        startChaos(fonts);
        }
}

main();

// listen for the apply/reroll
extensionAPI.runtime.onMessage.addListener((message) => {
    if (message.action === "applyEffect") {
        main();
    }
});
