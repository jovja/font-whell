// do a random between 1 to 100 
// if it is 1 to 64 nothing happens
// if it is 65 to 79 whole page font changes
// if it is 80 to 89 every element of the page font is changed 
// if 90 to 94 every letter or something with various fonts whathef mode
// these modes only goes away if the user refreshes the page
// if 95 to 100 replace with various fonts while scrolling chaos mode reverts when scrolling stops

// this is basically schizophrenia simulator you will probably think you are crazy

// script snippet adapted from https://svelte.dev/playground/4c6cc08bc7534b108bb4ebdb3d27b16e?version=5.60.2

// TODO MAKE CHANGES CHANGEABLE WITH A FEW NUMBERS
/*
let sliders = [
    { id: 1, percentage: 100, mode: "mode1" },
    { id: 2, percentage: 100, mode: "mode2" },
    { id: 3, percentage: 100, mode: "mode3" },
    { id: 4, percentage: 100, mode: "mode4" },
    { id: 5, percentage: 100, mode: "mode5" },
];

sliders = sliders.map(slider => {
    slider.percentage = 100/sliders.length
    return slider
})

// mode 1 ("weird font for a website") chances
const mode1_upper = 
const mode1_lower = 

// mode 2 ("is something wrong with google?") chances
const mode2_upper = 
const mode2_lower = 

// mode 3 ("whathef") chances
const mode2_upper = 
const mode2_lower = 

// mode 4 ("it was just there I swear!"/"max schizophrenia"/"coincidence I think NOT! - some teacher") chances
const mode2_upper = 
const mode2_lower = 
*/

// define random (this does not change anything the bounds are the ones that count)
const rnd = 100

// first define the unicode

// f up unicode
async function getFonts() {
    const response = await fetch("out.json");
    return response.json();
}

// grab all text elements first
const elements = document.querySelectorAll("title, p, div")
elements.forEach(el => {
    el.dataset.originalText = el.textContent;
  });

// get a random number
const mode_choice = Math.floor(Math.random() * rnd);

// mode functions


// now execute the whole script after having the fonts data
getFonts().then(fonts => {
    console.log(fonts.fonts);

    // code that needs fonts goes here

    // change whole font
    if (mode_choice >= 65 && mode_choice <= 79) {
        // get random font
        const troll_font = fonts.fonts[Math.floor(Math.random() * 77)]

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
            el.textContent = result
        })
    }

    // change every element font
    if (mode_choice >= 80 && mode_choice <= 89) {
        elements.forEach(el => {
            const original = el.textContent;
            let result = "";

            // get random font
            const troll_font = fonts.fonts[Math.floor(Math.random() * 77)]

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
            el.textContent = result
        })
    }


    // if whathef mode change all mixing unicode
    if (mode_choice >= 90 && mode_choice <= 94) {
        elements.forEach(el => {
            const original = el.textContent;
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
        })
    }

    // if chaos mode change unicode as well
    if (mode_choice >= 95 && mode_choice <= 100) {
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
});

/*
// when adjusting sliders make the rng run
const handleInput = (event) => {
    const changedSlider = event.target;
    const sliderId = Number(changedSlider.dataset["slider"]);

    const slider = sliders.find((slider) => slider.id == sliderId)
    const currentValue = slider.percentage

    const newValue = Number(changedSlider.value);
    const difference = newValue - currentValue

    slider.percentage = newValue;

    const otherSliders = sliders.filter(slider => slider.id !== sliderId)
    const partialSum = otherSliders.reduce((sum, slider) => sum += slider.percentage, 0)
    const normaliser = (partialSum - difference) / partialSum

    otherSliders.forEach(slider => {
        if(partialSum > 0) {
            slider.percentage = slider.percentage * normaliser				
        }else {
            slider.percentage = -difference / otherSliders.length
        }
    })

    sliders = sliders

    // calculate mode ranges
    let mode1 = sliders.find(s => s.id === 1).percentage;
    let mode2 = mode1 + sliders.find(s => s.id === 2).percentage;
    let mode3 = mode2 + sliders.find(s => s.id === 3).percentage;
    let mode4 = mode3 + sliders.find(s => s.id === 4).percentage;
}
*/