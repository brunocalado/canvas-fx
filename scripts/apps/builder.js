/*!
 * Canvas FX
 * Copyright (c) 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

import { MODULE_ID, TEMPLATES, SEQUENCE_EXAMPLE_STEPS } from "../constants.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// Effects available in the Builder UI, sorted alphabetically.
//
// A field with `picker` renders as a core `<file-picker>` — a text box plus a
// browse button — instead of a bare text input. The value is the FilePicker
// file type ("audio", "image", "imagevideo", "folder"). Letting core own the
// widget means the configured FilePicker implementation is respected without
// this app constructing one itself.
const EFFECTS = {
    "BlackAndWhite": [
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Blur": [
        { name: "intensity", type: "number", label: "Px Radius", default: 5 },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Colorfy": [
        { name: "color", type: "color", label: "Color", default: "#ff0000" },
        { name: "opacity", type: "number", label: "Opacity", default: 0.3 },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Countdown": [
        { name: "start", type: "number", label: "Start Number", default: 10 },
        { name: "end", type: "number", label: "End Number", default: 0 },
        { name: "color", type: "color", label: "Color", default: "#ffffff" },
        { name: "audio", type: "text", label: "Tick Sound", picker: "audio", default: "" }
    ],
    "Curtain": [
        { name: "duration", type: "number", label: "Open Time (ms)", default: 2000 },
        { name: "image", type: "text", label: "Image URL", picker: "image", default: "" }
    ],
    "FilmGrain": [
        { name: "intensity", type: "number", label: "Intensity", default: 0.35 },
        { name: "scratches", type: "checkbox", label: "Scratches", default: true },
        { name: "flicker", type: "checkbox", label: "Flicker", default: true },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Flash": [
        { name: "color", type: "color", label: "Color", default: "#ffffff" },
        { name: "duration", type: "number", label: "Duration (ms)", default: 1000 },
        { name: "iterations", type: "number", label: "Iterations", default: 1 },
        { name: "interval", type: "number", label: "Interval (ms, 0 = no gap)", default: 100 },
        { name: "audio", type: "text", label: "Audio URL", picker: "audio", default: "" },
        { name: "volume", type: "number", label: "Audio Volume (0 = mute)", default: 0.8 }
    ],
    "Frost": [
        { name: "grow", type: "number", label: "Grow Time (sec)", default: 4 },
        { name: "coverage", type: "number", label: "Coverage", default: 0.45 },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "GlassShatter": [
        { name: "count", type: "number", label: "Shards", default: 50 },
        { name: "audio", type: "text", label: "Audio URL", picker: "audio", default: "" },
        { name: "volume", type: "number", label: "Audio Volume (0 = mute)", default: 0.8 }
    ],
    "Letterbox": [
        { name: "active", type: "checkbox", label: "Active", default: true },
        { name: "height", type: "text", label: "Height", default: "12vh" }
    ],
    "NightVision": [
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Pulsate": [
        { name: "intensity", type: "number", label: "Intensity (1-5)", default: 2 },
        { name: "duration", type: "number", label: "Beat Time (ms)", default: 1000 },
        { name: "iterations", type: "number", label: "Iterations", default: 5 }
    ],
    "Rain": [
        { name: "content", type: "text", label: "Emoji/Text", default: "🔥" },
        { name: "count", type: "number", label: "Count (Burst)", default: 20 },
        { name: "speed", type: "number", label: "Speed", default: 300 },
        { name: "scale", type: "number", label: "Scale", default: 1 },
        { name: "time", type: "number", label: "Emit Time (sec, 0 = burst)", default: 0 },
        { name: "direction", type: "select", label: "Direction", options: ["top-bottom", "bottom-top", "left-right", "right-left"], default: "top-bottom" }
    ],
    "RainImage": [
        { name: "content", type: "text", label: "Image Path", picker: "image", default: "" },
        { name: "count", type: "number", label: "Count (Burst)", default: 20 },
        { name: "speed", type: "number", label: "Speed", default: 300 },
        { name: "scale", type: "number", label: "Scale", default: 1 },
        { name: "time", type: "number", label: "Emit Time (sec, 0 = burst)", default: 0 },
        { name: "direction", type: "select", label: "Direction", options: ["top-bottom", "bottom-top", "left-right", "right-left"], default: "top-bottom" }
    ],
    "SciFiLevelUp": [
        { name: "text", type: "text", label: "Text", default: "Level Up" },
        { name: "background", type: "select", label: "Background", options: ["transparent", "solid"], default: "solid" },
        { name: "backgroundColor", type: "color", label: "Background Color", default: "#000000" },
        { name: "duration", type: "number", label: "Duration (sec, 0 = auto, min 7)", default: 0 },
        { name: "audio", type: "text", label: "Audio URL (blank = silent)", picker: "audio", default: "" },
        { name: "volume", type: "number", label: "Audio Volume (0 = mute)", default: 0.8 }
    ],
    "ScreenBorder": [
        { name: "active", type: "checkbox", label: "Active", default: true },
        { name: "color", type: "color", label: "Color", default: "#ff0000" },
        { name: "edge", type: "select", label: "Edge", options: ["glow", "hard"], default: "glow" },
        { name: "thickness", type: "number", label: "Thickness / Glow Reach", default: 20 },
        { name: "pulse", type: "checkbox", label: "Pulse", default: true },
        { name: "glowOpacity", type: "number", label: "Glow Opacity (hard edge: steady only)", default: 0.5 }
    ],
    "ScreenCover": [
        { name: "content", type: "text", label: "Image/Video URL", picker: "imagevideo", default: "" },
        { name: "audio", type: "text", label: "Audio URL", picker: "audio", default: "" },
        { name: "volume", type: "number", label: "Audio Volume (0 = mute)", default: 0.8 },
        { name: "videoVolume", type: "number", label: "Video Volume (0 = mute)", default: 0.8 },
        { name: "opacity", type: "number", label: "Opacity", default: 1.0 },
        { name: "duration", type: "number", label: "Duration (sec)", default: 5 }
    ],
    "ScreenShake": [
        { name: "intensity", type: "select", label: "Intensity", options: ["mild", "heavy", "extreme"], default: "heavy" },
        { name: "duration", type: "number", label: "Duration (ms)", default: 500 },
        { name: "direction", type: "select", label: "Direction", options: ["both", "horizontal", "vertical"], default: "both" }
    ],
    "Sequence": [
        { name: "content", type: "json", label: "Steps (JSON)", default: JSON.stringify(SEQUENCE_EXAMPLE_STEPS, null, 2) },
        { name: "background", type: "color", label: "Background", default: "#000000" },
        { name: "fit", type: "select", label: "Fit", options: ["contain", "cover"], default: "contain" }
    ],
    "Sepia": [
        { name: "intensity", type: "number", label: "Intensity", default: 1 },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ],
    "Slideshow": [
        { name: "content", type: "text", label: "Folder Path", picker: "folder", default: "" },
        { name: "interval", type: "number", label: "Slide Time (sec)", default: 3 },
        { name: "fade", type: "number", label: "Crossfade (ms, 0 = cut)", default: 1000 }
    ],
    "Spin": [
        { name: "angle", type: "number", label: "Angle", default: 360 },
        { name: "duration", type: "number", label: "Duration (ms)", default: 2000 },
        { name: "direction", type: "select", label: "Direction", options: ["clockwise", "counter-clockwise"], default: "clockwise" }
    ],
    "Text": [
        { name: "content", type: "text", label: "Message", default: "VICTORY" },
        { name: "color", type: "text", label: "Color", default: "white" },
        { name: "backgroundColor", type: "color", label: "Background", default: "#000000" },
        { name: "fill", type: "select", label: "Fill Mode", options: ["box", "band", "full"], default: "box" },
        { name: "fontFamily", type: "text", label: "Font Family", default: "Impact, sans-serif" },
        { name: "animation", type: "select", label: "Animation", options: ["none", "pulse", "shake"], default: "none" },
        { name: "duration", type: "number", label: "Duration (sec)", default: 3 }
    ],
    "Vignette": [
        { name: "intensity", type: "number", label: "Intensity", default: 0.8 },
        { name: "color", type: "text", label: "Color", default: "black" },
        { name: "duration", type: "number", label: "Duration (sec)", default: 0 }
    ]
};

// Effects whose first parameter is the free-form "content" field rather than an options-only call.
const CONTENT_FIRST_EFFECTS = ["Rain", "RainImage", "Text", "ScreenCover", "Slideshow", "Sequence"];

// One-line explanation per effect, shown in the Builder's help tooltip.
const EFFECT_DESCRIPTIONS = {
    BlackAndWhite: "Desaturates the screen to black and white.",
    Blur: "Blurs the entire screen.",
    Colorfy: "Applies a colored multiply overlay to the screen.",
    Countdown: "Displays a large number counting down (or up) from a start value to an end value.",
    Curtain: "Closes and opens theater curtains over the screen.",
    FilmGrain: "Old-film grain, scratches and flicker over the screen.",
    Flash: "A sudden bright flash of light, optionally repeated.",
    Frost: "Frost creeps in from the screen edges.",
    GlassShatter: "Simulates the screen shattering into glass shards. Includes a screen shake.",
    Letterbox: "Adds cinematic black bars to the top and bottom of the screen.",
    NightVision: "Applies a green night-vision filter to the screen.",
    Pulsate: "Makes the screen zoom in and out rhythmically, like a heartbeat.",
    Rain: "Spawns emoji or text particles raining across the screen.",
    RainImage: "Spawns an image raining across the screen.",
    SciFiLevelUp: "A centered 3D holographic HUD announcing a level-up, with particles erupting from the text (Three.js).",
    ScreenBorder: "Toggles a colored glow (or a hard border) around the screen, pulsing or steady (e.g. a low health alert).",
    ScreenCover: "Displays a full-screen image or video.",
    ScreenShake: "Shakes the screen to simulate an impact.",
    Sequence: "A timed series of full-screen images and plain frames, each with its own sound.",
    Sepia: "Tints the screen in old-photo sepia.",
    Slideshow: "Displays a sequence of images from a folder with crossfade transitions.",
    Spin: "Rotates the entire game view.",
    Text: "Displays a massive text message overlay.",
    Vignette: "Darkens the edges of the screen."
};

/**
 * Lets the GM tweak an effect's parameters, preview it immediately, and
 * turn the current settings into a ready-to-use script macro.
 */
export class CanvasFXBuilderApp extends HandlebarsApplicationMixin(ApplicationV2) {
    constructor(manager, options = {}) {
        super(options);
        this.manager = manager;
    }

    static DEFAULT_OPTIONS = {
        id: "canvas-fx-builder",
        classes: [MODULE_ID, "canvas-fx-builder"],
        window: { title: "Canvas FX - Builder" },
        position: { width: 480, height: "auto" },
        actions: {
            play: this.prototype.playEffect,
            createMacro: this.prototype.createMacro,
            reset: this.prototype.resetEffect,
            clear: this.prototype.clearEffects
        }
    };

    static PARTS = {
        content: { template: TEMPLATES.BUILDER }
    };

    async _prepareContext(options) {
        return { effects: EFFECTS };
    }

    _onRender(context, options) {
        const select = this.element.querySelector("#cfx-builder-select");
        const helpIcon = this.element.querySelector("#cfx-builder-help");
        const groups = this.element.querySelectorAll(".cfx-effect-group");

        const showGroup = (effectName) => {
            for (const group of groups) group.style.display = group.dataset.effect === effectName ? "" : "none";
            helpIcon.dataset.tooltip = EFFECT_DESCRIPTIONS[effectName] ?? "";
        };

        showGroup(select.value);

        select.addEventListener("change", (event) => {
            showGroup(event.target.value);
            this.setPosition({ height: "auto" });
        });

        helpIcon.addEventListener("click", () => game.tooltip.activate(helpIcon, { locked: true }));
    }

    /**
     * Reads the current form values for one effect group.
     *
     * `<file-picker>` fields are collected alongside the plain inputs. The text
     * box each one renders internally is excluded, so a single field can never
     * be read twice.
     *
     * Returns null (after warning) when a `json` field does not parse.
     */
    getParams(effectName) {
        const scope = `.cfx-effect-group[data-effect="${effectName}"]`;
        const fields = this.element.querySelectorAll(
            `${scope} input:not(file-picker input), ${scope} select, ${scope} textarea, ${scope} file-picker`
        );
        const params = {};
        let mainContent = null;

        for (const field of fields) {
            // A <file-picker> reports its *file* type ("audio", "image", ...) on
            // `type`, so it never matches the input-type checks below.
            const name = field.name || field.getAttribute("name");
            let value = field.type === "checkbox" ? field.checked : field.value;
            if (field.type === "number" || field.dataset.type === "number") {
                value = parseFloat(value);
                // A blank field means "use the default". NaN would stay NaN here but reach the other clients as null.
                if (Number.isNaN(value)) continue;
            }
            else if (field.dataset.type === "json") {
                try { value = JSON.parse(value); }
                catch {
                    ui.notifications.warn("CanvasFX: Steps are not valid JSON.");
                    return null;
                }
            }

            if (name === "content") mainContent = value;
            else params[name] = value;
        }

        return { mainContent, params };
    }

    get selectedEffect() {
        return this.element.querySelector("#cfx-builder-select").value;
    }

    playEffect() {
        const effect = this.selectedEffect;
        const read = this.getParams(effect);
        if (!read) return;
        const { mainContent, params } = read;

        if (CONTENT_FIRST_EFFECTS.includes(effect)) this.manager[effect](mainContent, params);
        else if (this.manager[effect]) this.manager[effect](params);
    }

    async createMacro() {
        const effect = this.selectedEffect;
        const read = this.getParams(effect);
        if (!read) return;
        const { mainContent, params } = read;

        let command = `// Canvas FX - ${effect}\n`;
        const paramsStr = JSON.stringify(params, null, 2);
        if (CONTENT_FIRST_EFFECTS.includes(effect)) command += `CanvasFX.${effect}(${JSON.stringify(mainContent, null, 2)}, ${paramsStr});`;
        else command += `CanvasFX.${effect}(${paramsStr});`;

        const folderName = "CanvasFX Builder";
        let folder = game.folders.find(f => f.name === folderName && f.type === "Macro");
        if (!folder) folder = await foundry.documents.Folder.create({ name: folderName, type: "Macro" });

        const macro = await foundry.documents.Macro.create({
            name: `CFX: ${effect}`,
            type: "script",
            command,
            folder: folder.id,
            img: "icons/svg/d20.svg"
        });
        if (!macro) return; // core already reported the validation error

        ui.notifications.info(`CanvasFX: Macro "${macro.name}" created!`);
    }

    /**
     * Restores the currently selected effect's fields to their default values, and clears what is
     * still on screen so a leftover from the old values doesn't sit under the defaults.
     */
    resetEffect() {
        this.clearEffects();
        const effect = this.selectedEffect;
        const group = this.element.querySelector(`.cfx-effect-group[data-effect="${effect}"]`);

        for (const field of EFFECTS[effect]) {
            const input = group.querySelector(`[name="${field.name}"]`);
            if (!input) continue;
            if (field.type === "checkbox") input.checked = !!field.default;
            else input.value = field.default;
        }
    }

    clearEffects() {
        this.manager.Clear();
    }
}
