document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Ініціалізація Слайдера ---
    const swiper = new Swiper('.mySwiper', {
        effect: "fade",
        loop: true,
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        autoplay: { delay: 4000, disableOnInteraction: false }
    });

    // --- 2. Управління Темою та LocalStorage ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    const body = document.body;
    const nameInput = document.getElementById('username');

    // Відновлення налаштувань
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-theme');
        themeIcon.className = 'fa-solid fa-sun';
    }

    if (localStorage.getItem('savedUsername')) {
        nameInput.value = localStorage.getItem('savedUsername');
    }

    // Зміна теми
    themeToggleBtn.addEventListener('click', () => {
        body.classList.toggle('dark-theme');
        const isDark = body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });

    // Чернетка форми
    nameInput.addEventListener('input', (e) => {
        localStorage.setItem('savedUsername', e.target.value);
    });

    // --- 3. Робота з API та Дашбордом ---
    const gallery = document.getElementById('gallery');
    const loader = document.getElementById('loader');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const noResults = document.getElementById('no-results');
    let usersData = [];

    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        const icon = type === 'error' ? '<i class="fa-solid fa-circle-exclamation" style="color:var(--danger)"></i>' : '<i class="fa-solid fa-circle-check" style="color:var(--success)"></i>';
        toast.innerHTML = `${icon} ${message}`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    async function fetchPartners() {
        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/users');
            if (!response.ok) throw new Error('Помилка сервера');
            usersData = await response.json();
            renderCards(usersData);
        } catch (error) {
            showToast('Не вдалося завантажити дані партнерів.', 'error');
        } finally {
            loader.classList.add('hidden');
        }
    }

    function renderCards(data) {
        gallery.innerHTML = '';
        if (data.length === 0) {
            noResults.classList.remove('hidden');
        } else {
            noResults.classList.add('hidden');
            data.forEach(user => {
                // Використовуємо API для створення аватарки з ініціалів
                const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&color=fff&size=100`;
                
                const card = document.createElement('div');
                card.className = 'user-card';
                card.innerHTML = `
                    <div class="card-header">
                        <img src="${avatarUrl}" alt="${user.name}" class="avatar">
                        <div class="user-info">
                            <h3>${user.name}</h3>
                            <span>@${user.username.toLowerCase()}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <p><i class="fa-solid fa-envelope"></i> ${user.email}</p>
                        <p><i class="fa-solid fa-phone"></i> ${user.phone.split(' ')[0]}</p>
                        <p><i class="fa-solid fa-globe"></i> <a href="http://${user.website}" target="_blank" style="color:inherit;text-decoration:none;">${user.website}</a></p>
                        <p><i class="fa-solid fa-building"></i> ${user.company.name}</p>
                    </div>
                `;
                gallery.appendChild(card);
            });
        }
    }

    // Пошук та Сортування (Комбінована логіка)
    function updateDashboard() {
        const searchTerm = searchInput.value.toLowerCase();
        const sortValue = sortSelect.value;

        // 1. Фільтруємо
        let filtered = usersData.filter(user => 
            user.name.toLowerCase().includes(searchTerm) || 
            user.company.name.toLowerCase().includes(searchTerm)
        );

        // 2. Сортуємо
        if (sortValue === 'az') {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortValue === 'za') {
            filtered.sort((a, b) => b.name.localeCompare(a.name));
        }

        renderCards(filtered);
    }

    searchInput.addEventListener('input', updateDashboard);
    sortSelect.addEventListener('change', updateDashboard);

    // --- 4. Валідація Форми ---
    const inputs = document.querySelectorAll('#contact-form input');

    inputs.forEach(input => {
        const wrapper = input.parentElement;
        const validate = () => {
            if (input.value.trim() === '') {
                wrapper.classList.remove('has-success', 'has-error');
                return;
            }
            if (input.checkValidity()) {
                wrapper.classList.remove('has-error');
                wrapper.classList.add('has-success');
            } else {
                wrapper.classList.remove('has-success');
                wrapper.classList.add('has-error');
            }
        };
        input.addEventListener('input', validate);
        input.addEventListener('blur', validate);
    });

    document.getElementById('contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Дані успішно відправлено!', 'success');
        localStorage.removeItem('savedUsername');
        e.target.reset();
        document.querySelectorAll('.input-wrapper').forEach(w => w.classList.remove('has-success', 'has-error'));
    });

    // --- 5. Віджет Валют ---
    async function fetchCurrency() {
        const widget = document.getElementById('currency-widget');
        try {
            const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = await res.json();
            widget.innerHTML = `<i class="fa-solid fa-money-bill-trend-up"></i> 1 USD = ${data.rates.UAH.toFixed(2)} UAH | ${data.rates.EUR.toFixed(2)} EUR`;
        } catch {
            widget.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Курс недоступний';
        }
    }

    // Запуск
    fetchPartners();
    fetchCurrency();
});