const sliders = Array.from(document.querySelectorAll('input[type="range"][id$="-slider"]'));
const extensionAPI = globalThis.browser ?? globalThis.chrome;

const slidersData = sliders.map(element => ({
    element,
    previousValue: Number(element.value),
    output: document.getElementById(
        element.id.replace("-slider", "-value")
    )
}));

// build start up from storage
// Store previous values and output elements
async function loadSliderSettings() {
    const result = await extensionAPI.storage.local.get("sliders");

    if (!result.sliders) return;

    result.sliders.forEach(saved => {
        const slider = document.getElementById(saved.id);

        if (slider) {
            slider.value = saved.value;

            const output = document.getElementById(
                saved.id.replace("-slider", "-value")
            );

            if (output) {
                output.textContent = Math.round(saved.value);
            }
        }
    });

    // Update slidersData to reflect the loaded values
    slidersData.forEach(s => {
        s.previousValue = Number(s.element.value);
    });
}

async function saveSliderSettings() {
    const values = slidersData.map(s => ({
        id: s.element.id,
        value: Number(s.element.value)
    }));

    await extensionAPI.storage.local.set({
        sliders: values
    });

    console.log("Slider settings saved!");
}

loadSliderSettings();

sliders.forEach(slider => {
    // "nothing-slider" -> "nothing"
    const base = slider.id.replace(/-slider$/, '');
    const output = document.getElementById(base + '-value');
    if (!output) return; // safety

    // set initial values
    output.textContent = Math.round(slider.value);

    // update on slide
    slider.addEventListener('input', function () {
        output.textContent = Math.round(this.value);

        const sliderData = slidersData.find(s => s.element === this);
        const newValue = Number(this.value);

        const otherSliders = slidersData.filter(s => s.element !== this);
        const partialSum = otherSliders.reduce((sum, s) => sum + Number(s.element.value), 0);

        if (partialSum > 0) {
            const normaliser = (100 - newValue) / partialSum;

            otherSliders.forEach(s => {
                s.element.value = Number(s.element.value) * normaliser;
            });

        } else {
            otherSliders.forEach(s => {
                s.element.value = (100 - newValue) / otherSliders.length;
            });
        }

        // Update outputs and previous values
        slidersData.forEach(s => {
            if (s.output) {
                s.output.textContent = Math.round(s.element.value);
            }
            s.previousValue = Number(s.element.value);
        });
        saveSliderSettings();
    });
});

// aplly the new settings when pressing apply/reroll
document.getElementById("apply-button").addEventListener("click", async () => {

    const [tab] = await extensionAPI.tabs.query({
        active: true,
        currentWindow: true
    });

    if (tab?.id) {
        try {
            await extensionAPI.tabs.sendMessage(tab.id, {
                action: "applyEffect"
            });
        } catch (error) {
            console.error("Could not communicate with content.js:", error);
        }
    }
});
