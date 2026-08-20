// Переменные, нужные для работы функционала

const trackButton = document.getElementById('trackButton');
const trackResult = document.getElementById('trackResult');
const trackNumber = document.getElementById('trackNumber');

const trackIdValue = document.getElementById('trackIdValue');
const trackFromValue = document.getElementById('trackFromValue');
const trackToValue = document.getElementById('trackToValue');

const trackStatusList =
    document.getElementById('trackStatusList');


// Основной обработчик кнопки "Отследить"
trackButton.addEventListener('click', () => {

    const number =
        trackNumber.value.trim();


    // Проверяем, введен ли номер
    if (!number) {

        alert('Заполните номер отправления');

        return;
    }


    // Получаем сохраненные отправления
    const savedOrders =
        JSON.parse(
            localStorage.getItem('dostaffkin_orders') || '[]'
        );


    // Ищем отправление по номеру
    const order =
        savedOrders.find(
            (item) =>
                String(item.id) === String(number)
        );


    // Если отправление не найдено
    if (!order) {

        alert(
            'К сожалению, мы не смогли найти отправление по данному номеру'
        );

        trackResult.classList.toggle(
            'is-visible',
            false
        );

        return;
    }


    // Показываем результат
    trackResult.classList.toggle(
        'is-visible',
        true
    );


    // Номер отправления
    trackIdValue.textContent =
        `№${order.id}`;


    // Маршрут
    trackFromValue.textContent =
        `Откуда: ${order.route.from}`;

    trackToValue.textContent =
        `Куда: ${order.route.to}`;


    // Формируем статусы
    const statuses = [
        {
            type: 'created',
            label: 'Создан',
            date: formatDate(order.createdAt)
        },

        {
            type: 'in-way',
            label: 'В пути',
            date: '15.01.2026'
        },

        {
            type: 'ready',
            label: 'Готов к выдаче',
            date: '25.01.2026'
        },

        {
            type: 'done',
            label: 'Вручен',
            date: '27.01.2026'
        }
    ];


    renderStatuses(statuses);
});


// Форматирование даты создания
function formatDate(dateString) {

    if (!dateString) {
        return '—';
    }


    const date =
        new Date(dateString);


    const day =
        String(date.getDate()).padStart(2, '0');

    const month =
        String(date.getMonth() + 1).padStart(2, '0');

    const year =
        date.getFullYear();


    return `${day}.${month}.${year}`;
}


// Рендерим список статусов
function renderStatuses(statuses) {

    // Очищаем список
    trackStatusList.innerHTML = '';


    // Создаем карточки
    statuses.forEach((status) => {

        const item =
            document.createElement('div');

        item.className =
            `track-status ${status.type}`;


        // Иконка
        const icon =
            document.createElement('img');

        icon.className =
            'track-status-icon';

        icon.src =
            `./images/icons/${status.type}.svg`;


        // Текст
        const text =
            document.createElement('div');

        text.className =
            'track-status-text';


        // Состояние
        const state =
            document.createElement('div');

        state.className =
            'track-status-text-state';

        state.textContent =
            status.label;


        // Дата
        const date =
            document.createElement('div');

        date.className =
            'track-status-date';

        date.textContent =
            status.date;


        // Собираем карточку
        text.append(
            state,
            date
        );

        item.append(
            icon,
            text
        );

        trackStatusList.appendChild(item);
    });
}