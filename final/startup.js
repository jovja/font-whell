// populate default probability values same as the default popup.html values

const extensionAPI = globalThis.browser ?? globalThis.chrome;

async function getDefaultSliders() {
    const url = extensionAPI.runtime.getURL("popup/popup.html");

    const response = await fetch(url);
    const html = await response.text();

    const sliders = [...html.matchAll(
        /<input\b[^>]*type=["']range["'][^>]*>/gi
    )];

    return sliders.map(([tag]) => {
        const id = tag.match(/\bid=["']([^"']+)["']/i)?.[1];
        const value = tag.match(/\bvalue=["']([^"']+)["']/i)?.[1];

        return {
            id,
            value: Number(value ?? 0)
        };
    }).filter(slider => slider.id?.endsWith("-slider"));
}

extensionAPI.runtime.onInstalled.addListener(async () => {
    const result = await extensionAPI.storage.local.get("sliders");

    if (result.sliders === undefined) {
        const defaultSliders = await getDefaultSliders();

        await extensionAPI.storage.local.set({
            sliders: defaultSliders
        });

        console.log("Default settings initialised!");
    }
});