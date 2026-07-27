// Метаданные этажей и SVG-файлы карты для каждого дизайна.

const floors = [
    { id: -2, name: "-2", viewBox: "0 0 1000 1000" },
    { id: -1, name: "-1", viewBox: "0 0 1000 1000" },
    { id: 0, name: "0", viewBox: "0 0 1000 1000" },
    { id: 1, name: "1", viewBox: "0 0 1000 1000" },
    { id: 2, name: "2", viewBox: "0 0 1000 1000" },
    { id: 3, name: "3", viewBox: "0 0 1000 1000" },
    { id: 4, name: "4", viewBox: "0 0 1000 1000" }
];

// SVG images - обновлено для поддержки двух дизайнов
const svgImages = {
    '-2': {
        default: 'maps/map_-2.svg',
        alternative: 'maps/zone_-2.svg'
    },
    '-1': {
        default: 'maps/map_-1.svg',
        alternative: 'maps/zone_-1.svg'
    },
    '0': {
        default: 'maps/map_0.svg',
        alternative: 'maps/zone_0.svg'
    },
    '1': {
        default: 'maps/map_1.svg',
        alternative: 'maps/zone_1.svg'
    },
    '2': {
        default: 'maps/map_2.svg',
        alternative: 'maps/zone_2.svg'
    },
    '3': {
        default: 'maps/map_3.svg',
        alternative: 'maps/zone_3.svg'
    },
    '4': {
        default: 'maps/map_4.svg',
        alternative: 'maps/zone_4.svg'
    }
};
