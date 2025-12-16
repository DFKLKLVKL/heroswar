 // Плавная прокрутка для навигации
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Анимация при скролле
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.workers_container, .container_sub, .img_container1, .img_container2, .img_container3, .img_container4, .num1, .num2, .num3, .num4').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });


    document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const heroSelect = document.getElementById('heroSelect');
    const characterCards = document.querySelectorAll('.character-card');
    const startBtn = document.getElementById('startBtn');
    const leftBtn = document.querySelector('.slider-btn.left');
    const rightBtn = document.querySelector('.slider-btn.right');
    const scroller = document.querySelector('.scrin_image');
    
    // Ключ для localStorage
    const STORAGE_KEY = 'selectedHero';
    
    // Создаем уведомление о сохранении
    const notification = document.createElement('div');
    notification.className = 'save-notification';
    notification.textContent = 'Выбор сохранен!';
    document.body.appendChild(notification);
    
    // Загружаем сохраненный выбор
    function loadSelectedHero() {
        const savedHero = localStorage.getItem(STORAGE_KEY);
        if (savedHero) {
            heroSelect.value = savedHero;
            updateActiveCard(savedHero);
        }
    }
    
    // Сохраняем выбор
    function saveSelectedHero(heroValue) {
        localStorage.setItem(STORAGE_KEY, heroValue);
        showNotification();
    }
    
    // Показываем уведомление
    function showNotification() {
        notification.style.display = 'block';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }
    
    // Обновляем активную карточку
    function updateActiveCard(heroValue) {
        // Убираем активный класс у всех карточек
        characterCards.forEach(card => {
            card.classList.remove('active');
        });
        
        // Добавляем активный класс выбранной карточке
        const activeCard = document.querySelector(`.character-card[data-hero="${heroValue}"]`);
        if (activeCard) {
            activeCard.classList.add('active');
        }
    }
    
    // Обработчик изменения выбора в селекте
    heroSelect.addEventListener('change', function() {
        const selectedHero = this.value;
        saveSelectedHero(selectedHero);
        updateActiveCard(selectedHero);
    });
    
    // Обработчик клика по карточке
    characterCards.forEach(card => {
        card.addEventListener('click', function() {
            const heroValue = this.getAttribute('data-hero');
            heroSelect.value = heroValue;
            saveSelectedHero(heroValue);
            updateActiveCard(heroValue);
        });
    });
    
    // Обработчик кнопки "в бой"
    startBtn.addEventListener('click', function() {
        const selectedHero = heroSelect.value;
        const heroName = heroSelect.options[heroSelect.selectedIndex].text;
        
        // Сохраняем в localStorage для использования на следующей странице
        localStorage.setItem('currentHero', JSON.stringify({
            value: selectedHero,
            name: heroName
        }));
        
        // Показываем сообщение о переходе
        alert(`Выбран герой: ${heroName}! Переход на страницу боя...`);
        
        // Перенаправляем на страницу боя (замените на реальный URL)
        window.location.href = 'fight.html';
    });
    
    // Функционал слайдера
    leftBtn.addEventListener('click', () => {
        scroller.scrollBy({ left: -300, behavior: 'smooth' });
    });
    
    rightBtn.addEventListener('click', () => {
        scroller.scrollBy({ left: 300, behavior: 'smooth' });
    });
    
    // Инициализация
    loadSelectedHero();
    
    // Дополнительно: сохранение при закрытии страницы
    window.addEventListener('beforeunload', function() {
        const selectedHero = heroSelect.value;
        saveSelectedHero(selectedHero);
    });
    
    // Функция для перехода на следующую страницу (пример)
    function goToFightPage() {
        // Здесь будет логика перехода на страницу fight.html
        console.log('Переход на страницу боя с героем:', heroSelect.value);
        // window.location.href = 'fight.html?hero=' + heroSelect.value;
    }
});