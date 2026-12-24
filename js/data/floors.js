// Метаданные этажей и SVG-файлы карты для каждого дизайна.
//
// Каждый файл в maps/ — ОДИН слой: только сам этаж, без нижних. Первым элементом
// в нём лежит полупрозрачный прямоугольник на всю карту (#1b0b18, opacity .7),
// который затемняет всё, что ниже (у самого нижнего этажа, -2, его нет). Этаж N
// на сайте — это слои от самого нижнего до N, сложенные стопкой
// (см. js/map/layers.js). Поэтому, чтобы обновить этаж, достаточно заменить
// один файл — экспорт из Illustrator подходит как есть.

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

// Размер холста SVG-файлов (их viewBox) и та его часть, где что-то нарисовано.
// По этим границам карта вписывается в экран при старте — без пустых полей.
// alternative шире: слева от карты зон лежит легенда. Если новый файл выйдет
// за эти границы, карта не сломается — просто на старте край окажется за экраном.
const mapCanvas = { width: 6209.15, height: 3600.35 };
const mapContentBounds = {
    default: { x: 633, y: 207, width: 4572, height: 3187 },
    alternative: { x: 9, y: 10, width: 5196, height: 3384 }
};
