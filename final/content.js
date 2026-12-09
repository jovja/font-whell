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

function scrambleText(original, fonts, randomPerLetter = false) {
    let result = "";

    // Pick one font for the entire element unless randomPerLetter is enabled.
    const elementFont = randomPerLetter
        ? null
        : fonts.fonts[Math.floor(Math.random() * fonts.fonts.length)];

    for (let char of original) {
        if (!/[a-zA-Z]/.test(char)) {
            result += char;
            continue;
        }

        const trollFont = randomPerLetter
            ? fonts.fonts[Math.floor(Math.random() * fonts.fonts.length)]
            : elementFont;

        char = char.toUpperCase();

        result += trollFont.data.characters.letters.uppercase[char] ?? char;
    }

    return result;
}

function startChaos(fonts) {
    let scrollTimeoutId = null;

    function onScroll() {
        // Scramble the original text.
        elements.forEach(el => {
            const original = el.dataset.originalText;
            el.textContent = scrambleText(original, fonts, true);
        });

        // Reset the timer on every scroll event.
        clearTimeout(scrollTimeoutId);

        // Restore only when scrolling has stopped.
        scrollTimeoutId = setTimeout(() => {
            restoreOriginalText();
            scrollTimeoutId = null;
        }, 200);
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    // Return a cleanup function.
    return function stopChaos() {
        window.removeEventListener("scroll", onScroll);
        clearTimeout(scrollTimeoutId);
        scrollTimeoutId = null;
        restoreOriginalText();
    };
}

// seperate into other functions test for bugs mainly in the scroll and change the way text is changed to only apply to text in the viewport for more intensive cases such as the scroll or maybe to all to improve performance
// now execute the whole script after having the fonts data
async function main() {
    const currentRun = ++runId;
    const [sliders, fonts] = await prepare_data();

    // Ignore outdated calls if another applyEffect happened while loading.
    if (currentRun !== runId) return;

    // Always deactivate the previous effect before applying another.
    if (chaosCleanup !== null) {
        chaosCleanup();
        chaosCleanup = null;
    }

    // Restore the original text before applying the new effect.
    restoreOriginalText();

    // calculate the chances
    console.log(sliders)
    let n_mode = sliders.find(s => s.id === "nothing-slider").value;
    let mode1 = n_mode + sliders.find(s => s.id === "mode1-slider").value;
    let mode2 = mode1 + sliders.find(s => s.id === "mode2-slider").value;
    let mode3 = mode2 + sliders.find(s => s.id === "mode3-slider").value;
    let mode4 = mode3 + sliders.find(s => s.id === "mode4-slider").value;

    // get a random number
    const mode_choice = Math.floor(Math.random() * rnd); // 0 to 99 is good in this case thats 100 numbers
    console.log("Selected mode:", mode_choice);
    console.log(n_mode, mode1, mode2, mode3, mode4);

    // do nothing
    if (mode_choice < n_mode) {
        return;
    }
    // change whole font
    else if (mode_choice < mode1) {
        // get random font
        const troll_font = fonts.fonts[Math.floor(Math.random() * fonts.fonts.length)]

        elements.forEach(el => {
        el.textContent = scrambleText(
            el.dataset.originalText,
            { fonts: [troll_font] }
        );
    });
    }

    // change every element font
    else if (mode_choice < mode2) {
        elements.forEach(el => {

            // get random font
            const troll_font = fonts.fonts[Math.floor(Math.random() * fonts.fonts.length)]

            el.textContent = scrambleText(
            el.dataset.originalText,
            { fonts: [troll_font] }
            );
        })
    }


    // if whathef mode change all mixing unicode
    else if (mode_choice < mode3) {
        elements.forEach(el => {
            el.textContent = scrambleText(
            el.dataset.originalText,
            fonts,
            true
        );
        })
    }

    // if chaos mode change unicode as well
    else if (mode_choice < mode4) {
        let scrollTimeoutId = null;

        // 1. scramble immediately on scroll
        window.addEventListener("scroll", () => {
            // runs on *every* scroll event
            elements.forEach(el => {
                const original = el.dataset.originalText;
                let result = "";
    
                for (let char of original) {
                    if (!/[a-zA-Z]/.test(char)) {
                        result = result + char
                        continue;
                    } else {
                        // get random font
                        const troll_font = fonts.fonts[Math.floor(Math.random() * 77)]
                        char = char.toUpperCase();
                        const troll_char = troll_font.data.characters.letters.uppercase[char]
                        result = result + troll_char
                        }
                }
                el.textContent = result
            });

            // 2. reset "scroll stopped" timer
            if (scrollTimeoutId !== null) {
            clearTimeout(scrollTimeoutId);
            }

            // 3. schedule restore after user stops scrolling
            scrollTimeoutId = setTimeout(() => {
            elements.forEach(el => {
                const original = el.dataset.originalText;
                el.textContent = original;
            });
            }, 50);
        });
        }
}

main();

// listen for the apply/reroll
extensionAPI.runtime.onMessage.addListener((message) => {
    if (message.action === "applyEffect") {
        main();
    }
});
