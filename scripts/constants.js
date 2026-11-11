/*!
 * Canvas FX
 * Copyright (c) 2026 https://github.com/brunocalado
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3.
 */

export const MODULE_ID = "canvas-fx";

// The five-step example shared by the Demo and the Builder's default. It uses core assets only,
// so it runs on any install.
export const SEQUENCE_EXAMPLE_STEPS = [
    { image: "ui/backgrounds/setup.webp", duration: 700, audio: "sounds/combat/epic-turn-1hit.ogg" },
    { duration: 600 },
    { image: "ui/backgrounds/setup-scifi.webp", duration: 500, audio: "sounds/combat/epic-turn-2hit.ogg" },
    { duration: 250 },
    { image: "ui/backgrounds/setup.webp", duration: 400, audio: "sounds/combat/epic-start-3hit.ogg" }
];

export const TEMPLATES = {
    DEMO: `modules/${MODULE_ID}/templates/demo.hbs`,
    BUILDER: `modules/${MODULE_ID}/templates/builder.hbs`
};
