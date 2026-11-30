const fs = require("fs"),
    path = require("path"),
    lucide = require("../assets/js/lucide.min.js");
const map = {
    "arrow-right": "ArrowRight",
    "arrow-left-right": "ArrowLeftRight",
    "arrow-down": "ArrowDown",
    "arrow-left": "ArrowLeft",
    "arrow-up": "ArrowUp",
    envelope: "Mail",
    "chevron-down": "ChevronDown",
    moon: "Moon",
    sun: "Sun",
    list: "Menu",
    "x-lg": "X",
    scissors: "Scissors",
    heart: "Heart",
    ruler: "Ruler",
    sparkles: "Sparkles",
    check2: "Check",
    check: "Check",
    "arrows-angle-expand": "Expand",
    "link-45deg": "Link",
    "info-circle": "Info",
    "geo-alt": "MapPin",
    "geo-alt-fill": "MapPin",
    telephone: "Phone",
    clock: "Clock",
    instagram: "Instagram",
    facebook: "Facebook",
    star: "Star",
};
const markup = (node) => {
    const [tag, attrs, children] = node;
    return (
        "<" +
        tag +
        Object.entries(attrs || {})
            .map(([k, v]) => " " + k + '="' + v + '"')
            .join("") +
        ">" +
        (children || []).map(markup).join("") +
        "</" +
        tag +
        ">"
    );
};
const icons = {};
for (const [name, key] of Object.entries(map)) {
    if (!lucide.icons[key]) throw Error("Missing " + key);
    icons[name] = lucide.icons[key][2].map(markup).join("");
}
icons.pinterest =
    '<circle cx="12" cy="12" r="9"></circle><path d="M9 20l3-11M11 14c-3-4 0-8 4-6 4 3-1 9-4 5"></path>';
const source =
    '/* Lucide icons: ISC license in assets/icons/Lucide-LICENSE.txt. */\n(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.AtelierIcons=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){\nconst paths=' +
    JSON.stringify(icons, null, 4) +
    ';\nfunction renderIcon(name){if(!paths[name])throw new Error("Unknown icon: "+name);return \'<svg class="ui-icon ui-icon-\'+name+\'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\'+paths[name]+\'</svg>\';}\nreturn {renderIcon};\n});\n';
fs.writeFileSync(path.join(__dirname, "../assets/js/icons.js"), source);
console.log("Created " + Object.keys(icons).length + " consistent SVG icons.");
