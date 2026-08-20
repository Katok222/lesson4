// Переменные, нужные для работы функционала


// Элементы формы расчета
const fromInput = document.getElementById('from');
const toInput = document.getElementById('to');

const calcButton = document.getElementById('calc');
const submitButton = document.getElementById('submit');


// Элементы в расчетах
const distanceValue = document.getElementById('distanceValue');
const durationValue = document.getElementById('durationValue');
const rateValue = document.getElementById('rateValue');
const totalValue = document.getElementById('totalValue');


// Элементы формы заявки
const orderForm = document.getElementById('orderForm');

const nameInput = document.getElementById('customerName');
const phoneInput = document.getElementById('customerPhone');
const commentInput = document.getElementById('comment');

const orderSuccessBlock = document.getElementById('orderSuccess');
const orderIdValue = document.getElementById('orderId');


// Элементы карточек размеров
const sizes = document.querySelectorAll('.main-size-card');
const speeds = document.querySelectorAll('.main-speed-card');


// Переменные для карты, маршрута и расчетов
let map;
let mapRoute;
let calculation;
let selectedSpeed = 'regular';


// Ставка за км
const RATES = {
    xs: 9,
    s: 13,
    m: 20,
    l: 27,
    xl: 35,
    max: 70
};


// Минимальные тарифы
const MIN_BY_SIZE = {
    xs: 149,
    s: 199,
    m: 249,
    l: 349,
    xl: 499,
    max: 999
};


// Вспомогательная функция отображения расчета
function renderInfo(info = null) {

    distanceValue.textContent =
        info ? info.distanceText : '—';

    durationValue.textContent =
        info ? info.durationText : '—';

    rateValue.textContent =
        info ? info.rateText : '—';

    totalValue.textContent =
        info ? info.totalText : '—';
}


// Ошибка расчета
function failedCalculation() {

    calculation = null;

    renderInfo();

    alert(
        'Не удалось построить маршрут. Проверьте адреса и выбранные параметры.'
    );

    submitButton.disabled = true;
}

// Запускаем функционал карт
ymaps.ready(() => {

    // Создаем карту с центром в Москве
    map = new ymaps.Map('map', {

        center: [
            55.751244,
            37.618423
        ],

        zoom: 5,

        controls: [
            'zoomControl'
        ]
    });


    // Подсказки адресов
    new ymaps.SuggestView('from');
    new ymaps.SuggestView('to');


    // Логика выбора размера посылки
    sizes.forEach(element => {

        element.addEventListener('click', () => {

            sizes.forEach((card) => {

                card.classList.toggle(
                    'is-active',
                    card.dataset.value === element.dataset.value
                );

            });


            // При изменении параметров старый расчет сбрасываем
            calculation = null;

            renderInfo();

            submitButton.disabled = true;
        });

    });


    // Логика выбора скорости доставки
    speeds.forEach(element => {

        element.addEventListener('click', () => {

            speeds.forEach((card) => {

                card.classList.toggle(
                    'is-active',
                    card.dataset.value === element.dataset.value
                );

            });

            selectedSpeed = element.dataset.value;


            // Старый расчет сбрасываем
            calculation = null;

            renderInfo();

            submitButton.disabled = true;
        });

    });


    // Дизейблим кнопку "Рассчитать"
    // если одного или двух значений нет
    [fromInput, toInput].forEach((input) => {

        input.addEventListener('change', () => {

            calcButton.disabled = !(
                fromInput.value &&
                toInput.value
            );

            calculation = null;

            renderInfo();

            submitButton.disabled = true;

        });

    });


    // Начальное состояние расчета
    renderInfo();

});


// Основной расчет
calcButton.addEventListener('click', () => {

    // Удаляем старый маршрут
    if (mapRoute) {

        map.geoObjects.remove(mapRoute);

        mapRoute = null;
    }


    // Создаем новый маршрут
    mapRoute = new ymaps.multiRouter.MultiRoute(

        {
            referencePoints: [
                fromInput.value,
                toInput.value
            ]
        },

        {
            boundsAutoApply: false
        }

    );


    // Добавляем маршрут на карту
    map.geoObjects.add(mapRoute);


    // Успешно получили маршрут
    mapRoute.model.events.add('requestsuccess', () => {

        try {

            // Активный маршрут
            const activeRoute =
                mapRoute.getActiveRoute();


            if (!activeRoute) {

                failedCalculation();

                return;
            }


            // Расстояние в километрах
            const km =
                activeRoute.properties.get('distance').value / 1000;


            // Выбираем размер
            const size =
                document
                    .querySelector('.main-size-card.is-active')
                    .dataset
                    .value;


            // Расчет стоимости
            // Базовая стоимость
let total = Math.max(
    MIN_BY_SIZE[size],
    Math.ceil(km * RATES[size])
);


// Базовый срок доставки
let duration = Math.min(
    30,
    1 + Math.ceil(km / 80)
);


// Изменяем стоимость и срок
// в зависимости от выбранной скорости
if (selectedSpeed === 'fast') {

    total = Math.ceil(total * 1.3);

    duration = Math.max(
        1,
        duration - 1
    );
}


            calculation = {
    from: fromInput.value,
    to: toInput.value,
    size: size,
    speed: selectedSpeed,
    distance: km.toFixed(1),
    duration: duration,
    rate: RATES[size],
    total: total
};


            // Выводим результат
            renderInfo({

                distanceText:
                    `${calculation.distance} км`,

                durationText:
                    `${calculation.duration} дн.`,

                rateText:
                    `${calculation.rate} ₽/км`,

                totalText:
                    calculation.total

            });


            // Теперь заявку можно отправлять
            submitButton.disabled = false;


        } catch (err) {

            failedCalculation();

        }

    });


    // Ошибка маршрута
    mapRoute.model.events.add(
        'requestfail',
        failedCalculation
    );

});


// Отправка заявки
submitButton.addEventListener('click', async () => {

    // Без расчета заявку отправлять нельзя
    if (!calculation) {

        alert(
            'Сначала рассчитайте стоимость, чтобы оформить заявку.'
        );

        return;
    }


    // Считываем данные клиента
    const name =
        nameInput.value.trim();

    const phone =
        phoneInput.value.trim();

    const comment =
        commentInput.value.trim();


    // Валидация имени
    if (!name) {

        alert('Введите имя');

        return;
    }


    // Валидация телефона
    if (!phone) {

        alert(
            'Введите корректный телефон (минимум 10 цифр)'
        );

        return;
    }


    // Формируем demo-payload
    const payload = {
    id:
        Math.floor(
            Math.random() *
            (100000 - 10000 + 1)
        ) + 10000,

    customer: {
        name,
        phone,
        comment
    },

    route: {
        from: calculation.from,
        to: calculation.to
    },

    size: calculation.size,

    speed: calculation.speed,

    distance: calculation.distance,

    duration: calculation.duration,

    rate: calculation.rate,

    total: calculation.total,

    createdAt:
        new Date().toISOString()
};

// Получаем ранее сохраненные отправления
const savedOrders =
    JSON.parse(
        localStorage.getItem('dostaffkin_orders') || '[]'
    );

// Добавляем новую отправку
savedOrders.push(payload);

// Сохраняем отправления
localStorage.setItem(
    'dostaffkin_orders',
    JSON.stringify(savedOrders)
);


    console.log(
        'Заказ: ' + payload.id,
        payload
    );


    orderIdValue.textContent =
        payload.id;


    // Переключаем интерфейс на экран успеха
    orderForm.style.display =
        'none';

    orderSuccessBlock.classList.add(
        'is-visible'
    );

});