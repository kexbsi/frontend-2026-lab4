'use strict';

/* ===================== Завдання 1 =====================
   Варіант 122: номер елемента = (122 mod 10) + 1 = 3.
   Елементи сторінки за порядком: 1 — <h1>, 2 — <h2>, 3 — абзац про дату
   народження, 4 — абзац про освіту.
   3-й елемент отримуємо через getElementById(), наступний (4-й) — через querySelector().
   Кожен клік перемикає кольори фону й тексту між двома схемами. */

const SCHEME_BLUE = { background: '#1f3fbf', text: '#ffffff' };
const SCHEME_GREEN = { background: '#2ecc40', text: '#000000' };

function applyScheme(element, scheme) {
    element.style.backgroundColor = scheme.background;
    element.style.color = scheme.text;
}

/* firstScheme — кольори після першого кліку; далі схеми чергуються */
function makeColorToggle(element, firstScheme, secondScheme) {
    let clicks = 0;
    element.addEventListener('click', () => {
        clicks += 1;
        applyScheme(element, clicks % 2 === 1 ? firstScheme : secondScheme);
    });
}

const thirdElement = document.getElementById('element-3');
const fourthElement = document.querySelector('#about p:nth-of-type(2)');

makeColorToggle(thirdElement, SCHEME_BLUE, SCHEME_GREEN);
makeColorToggle(fourthElement, SCHEME_GREEN, SCHEME_BLUE);


/* ===================== Завдання 2 =====================
   Кнопки під зображенням: додати, збільшити, зменшити, видалити. */

const figure = document.getElementById('city-photo');
const controls = figure.querySelector('.photo-controls');
const photoStatus = document.getElementById('photo-status');

const buttons = {
    add: document.getElementById('btn-add'),
    zoomIn: document.getElementById('btn-zoom-in'),
    zoomOut: document.getElementById('btn-zoom-out'),
    remove: document.getElementById('btn-remove'),
};

const PHOTO = {
    src: 'images/kyiv.jpg',
    alt: 'Майдан Незалежності у Києві вночі',
    href: 'https://kyivcity.gov.ua/',
    width: 640,
    height: 427,
};
const STEP = 1.2;        // у скільки разів змінюється ширина за одне натискання
const MIN_WIDTH = 160;   // px

function getPhoto() {
    return document.getElementById('photo');
}

function maxWidth() {
    return figure.clientWidth;          // не ширше за доступне місце
}

/* Ширина, яку ми задали (style.width), а якщо ще не задавали — фактична.
   Не беремо лише getBoundingClientRect(): під час анімації transition він
   повертає проміжне значення, і швидкі натискання рахувалися б неправильно. */
function currentWidth(photo) {
    const target = parseFloat(photo.style.width);
    return Number.isNaN(target) ? photo.getBoundingClientRect().width : target;
}

function setWidth(photo, width) {
    const limited = Math.min(Math.max(width, MIN_WIDTH), maxWidth());
    photo.style.width = `${Math.round(limited)}px`;
}

function updateControls() {
    const photo = getPhoto();
    buttons.add.disabled = photo !== null;
    buttons.remove.disabled = photo === null;

    if (photo === null) {
        buttons.zoomIn.disabled = true;
        buttons.zoomOut.disabled = true;
        photoStatus.textContent = 'Зображення видалено';
        return;
    }

    const width = Math.round(currentWidth(photo));
    buttons.zoomIn.disabled = width >= Math.floor(maxWidth());
    buttons.zoomOut.disabled = width <= MIN_WIDTH;
    photoStatus.textContent = `Ширина: ${width} px`;
}

/* Додати: створюємо посилання і зображення методом createElement */
buttons.add.addEventListener('click', () => {
    if (getPhoto() !== null) {
        return;
    }
    const link = document.createElement('a');
    link.id = 'photo-link';
    link.href = PHOTO.href;
    link.target = '_blank';
    link.rel = 'noopener';

    const photo = document.createElement('img');
    photo.id = 'photo';
    photo.src = PHOTO.src;
    photo.alt = PHOTO.alt;
    photo.width = PHOTO.width;
    photo.height = PHOTO.height;

    link.appendChild(photo);
    figure.insertBefore(link, controls);   // одразу над кнопками
    photo.addEventListener('load', updateControls);
    updateControls();
});

buttons.zoomIn.addEventListener('click', () => {
    const photo = getPhoto();
    if (photo !== null) {
        setWidth(photo, currentWidth(photo) * STEP);
        updateControls();
    }
});

buttons.zoomOut.addEventListener('click', () => {
    const photo = getPhoto();
    if (photo !== null) {
        setWidth(photo, currentWidth(photo) / STEP);
        updateControls();
    }
});

/* Видалити: прибираємо з DOM посилання разом із зображенням */
buttons.remove.addEventListener('click', () => {
    const link = document.getElementById('photo-link');
    if (link !== null) {
        link.remove();
    }
    updateControls();
});

window.addEventListener('resize', updateControls);
const initialPhoto = getPhoto();
if (initialPhoto !== null && !initialPhoto.complete) {
    initialPhoto.addEventListener('load', updateControls);
}
updateControls();
