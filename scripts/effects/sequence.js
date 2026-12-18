/*!
 * Canvas FX
 * Copyright (c) 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

/**
 * @typedef {object} SequenceStep
 * @property {number} duration   ms on screen, fades included
 * @property {number} fadeIn     ms, inside the duration
 * @property {number} fadeOut    ms, inside the duration
 * @property {string|null} image null is a plain frame of the background colour
 * @property {string|null} audio played on the step's first frame
 * @property {number} volume     0–1, relative to the Interface volume
 */

/**
 * Validates a Sequence once at each boundary: the caller's input, and again on every client,
 * since a socket payload is never trusted. Returns null when nothing is left to play.
 * @returns {{steps: SequenceStep[], background: string, fit: "contain"|"cover"} | null}
 */
export function normalizeSequence(steps, { background, fit } = {}) {
    if (!Array.isArray(steps)) return null;
    const out = [];
    for (const step of steps) {
        const duration = Number(step?.duration);
        if (!(duration > 0) || !Number.isFinite(duration)) continue;
        const ms = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : 0; };
        let fadeIn = ms(step.fadeIn);
        let fadeOut = ms(step.fadeOut);
        // Fades sit inside the step, so the run's length is exactly the sum of the durations
        if (fadeIn + fadeOut > duration) {
            const scale = duration / (fadeIn + fadeOut);
            fadeIn *= scale;
            fadeOut *= scale;
        }
        const path = v => (typeof v === "string" && v.length > 0 ? v : null);
        // ?? rather than playSound()'s ||, so volume: 0 mutes a step
        const volume = Math.clamp(Number(step.volume ?? 0.8), 0, 1);
        out.push({
            duration, fadeIn, fadeOut,
            image: path(step.image),
            audio: path(step.audio),
            volume: Number.isNaN(volume) ? 0.8 : volume
        });
    }
    if (!out.length) return null;
    return {
        steps: out,
        background: typeof background === "string" && CSS.supports("color", background) ? background : "black",
        fit: fit === "cover" ? "cover" : "contain"
    };
}

/**
 * Plays a Sequence on one full-screen layer. Everything is preloaded before the first frame, then
 * one requestAnimationFrame loop picks the step from the time elapsed since the start. Step
 * boundaries are absolute offsets from that one start, so lateness never accumulates, and fades
 * are computed in the same loop that cuts, so a fade and the cut after it can't disagree.
 */
export class SequenceEffect {
    #layer; #steps; #background; #fit;
    #offsets; #total;  // step start times relative to t0, and the run's length, both in ms
    #t0 = null;
    #current = -1;     // index of the step on screen; -1 until the first frame
    #raf = 0;
    #sounds = [];      // one Sound or null per step, index-aligned with #steps
    #images = [];      // one decoded <img> or null per step
    #layerAlpha = 0;   // last opacity written to the layer
    #imageAlpha = 0;   // last opacity written to the current step's image
    #resolve = null;
    #done = false;

    constructor(layer, { steps, background, fit }) {
        this.#layer = layer;
        this.#steps = steps;
        this.#background = background;
        this.#fit = fit;
        let t = 0;
        this.#offsets = steps.map(s => { const start = t; t += s.duration; return start; });
        this.#total = t;
    }

    /** Preloads everything, then runs the timeline. Resolves when it ends or is disposed. */
    async play() {
        // No <img> reaches the layer until decode() has resolved, so no step shows a half-loaded picture
        const images = this.#steps.map(async ({ image }) => {
            if (!image) return null;
            const img = new Image();
            img.src = image;
            try {
                await img.decode();
                return img;
            } catch {
                console.warn(`CanvasFX | Sequence: could not load image ${image}; that step plays as a plain frame.`);
                return null;
            }
        });

        // Sound#load waits for game.audio.unlock, so on a client that was never clicked it would
        // hold the pictures back indefinitely. That client runs the pictures silently instead.
        const audioLocked = game.audio.locked;
        if (audioLocked && this.#steps.some(s => s.audio)) {
            console.warn("CanvasFX | Sequence: audio is locked until this client is clicked; playing without sound.");
        }
        // A Sound of its own per step, on the interface channel. AudioHelper.preloadSound would
        // give a shared singleton on the music channel instead.
        const sounds = this.#steps.map(async ({ audio }) => {
            if (!audio || audioLocked) return null;
            const sound = game.audio.create({ src: audio, context: game.audio.interface, singleton: false });
            await sound.load();
            if (sound.failed) {
                console.warn(`CanvasFX | Sequence: could not load sound ${audio}; that step plays silently.`);
                return null;
            }
            return sound;
        });

        [this.#images, this.#sounds] = await Promise.all([Promise.all(images), Promise.all(sounds)]);

        // Clear(), or a newer Sequence, disposed this one while it was loading
        if (this.#done) return;

        const layer = this.#layer;
        layer.innerHTML = "";
        layer.style.background = this.#background;
        layer.style.opacity = "0";
        layer.style.display = "block";
        // Every picture is in the DOM from the start, so a cut never waits on a decode
        for (const img of this.#images) {
            if (!img) continue;
            img.style.objectFit = this.#fit;
            img.style.opacity = "0";
            layer.appendChild(img);
        }

        return new Promise(resolve => {
            this.#resolve = resolve;
            this.#raf = requestAnimationFrame(this.#frame);
        });
    }

    #frame = (now) => {
        if (this.#done) return;
        // The clock starts on the first frame painted, not when the loop was requested: a frame's
        // timestamp can be earlier than the performance.now() that scheduled it.
        this.#t0 ??= now;
        const e = now - this.#t0;
        if (e >= this.#total) return this.#finish();

        // A step shorter than a frame, or every step that ended while the tab was hidden, is
        // skipped along with its sound: the timeline follows the clock, and a burst of stale
        // sounds would be worse.
        let i = this.#current;
        while (i + 1 < this.#steps.length && this.#offsets[i + 1] <= e) i++;
        if (i !== this.#current) {
            this.#images[this.#current]?.style.setProperty("opacity", "0");
            this.#imageAlpha = 0;
            this.#current = i;
            this.#sounds[i]?.play({ volume: this.#steps[i].volume });
        }

        const { duration, fadeIn, fadeOut } = this.#steps[i];
        const last = this.#steps.length - 1;
        const t = e - this.#offsets[i];
        const rampIn = fadeIn > 0 ? Math.min(t / fadeIn, 1) : 1;
        const rampOut = fadeOut > 0 ? Math.min((duration - t) / fadeOut, 1) : 1;
        // The first step fades in from the scene and the last fades out to it, so their ramps
        // apply to the whole layer. In every other step a fade runs between the picture and the
        // background colour.
        const layerAlpha = (i === 0 ? rampIn : 1) * (i === last ? rampOut : 1);
        const imageAlpha = (i === 0 ? 1 : rampIn) * (i === last ? 1 : rampOut);
        // Written only when it changes, so a step without fades touches the DOM once
        if (layerAlpha !== this.#layerAlpha) {
            this.#layer.style.opacity = String(layerAlpha);
            this.#layerAlpha = layerAlpha;
        }
        const img = this.#images[i];
        if (img && imageAlpha !== this.#imageAlpha) {
            img.style.opacity = String(imageAlpha);
            this.#imageAlpha = imageAlpha;
        }
        this.#raf = requestAnimationFrame(this.#frame);
    };

    /** Sounds still playing. After a natural end the manager takes them over, so Clear() can stop them. */
    get playingSounds() { return this.#sounds.filter(sound => sound?.playing); }

    /** Ends the run without stopping its sounds, so a natural end lets the last sting ring out. */
    #finish() {
        if (!this.#done) {
            this.#done = true;
            cancelAnimationFrame(this.#raf);
            this.#layer.innerHTML = "";
            this.#layer.style.display = "none";
        }
        this.#resolve?.();
        this.#resolve = null;
    }

    /** Stops at once: cancels the loop, stops this run's sounds, empties and hides the layer. */
    dispose() {
        for (const sound of this.#sounds) if (sound?.playing) sound.stop();
        this.#finish();
    }
}
