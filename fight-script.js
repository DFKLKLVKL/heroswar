document.addEventListener('DOMContentLoaded', function() {
    // Получаем сохраненного героя из localStorage
    const savedHero = localStorage.getItem('currentHero');
    let playerHero = {
        name: 'Рагнар Лодброк',
        image: 'img/hero1.png',
        maxHealth: 100,
        health: 100,
        maxEnergy: 100,
        energy: 100
    };

    if (savedHero) {
        const heroData = JSON.parse(savedHero);
        playerHero.name = heroData.name;
        playerHero.image = `img/${heroData.value}.png`;
    }

    // Инициализация игры
    const game = {
        player: { ...playerHero },
        enemy: {
            name: 'Эрик Кровавый Топор',
            image: 'img/enemyboss.png',
            maxHealth: 150,
            health: 150,
            maxEnergy: 80,
            energy: 80
        },
        round: 1,
        isPlayerTurn: true,
        gameOver: false,
        totalDamage: 0,
        logMessages: []
    };

    // DOM элементы
    const playerName = document.getElementById('playerName');
    const playerSprite = document.getElementById('playerSprite');
    const playerHealthText = document.getElementById('playerHealthText');
    const playerHealthFill = document.getElementById('playerHealthFill');
    const playerEnergyText = document.getElementById('playerEnergyText');
    const playerEnergyFill = document.getElementById('playerEnergyFill');
    const playerDamagePopup = document.getElementById('playerDamagePopup');

    const enemyName = document.getElementById('enemyName');
    const enemySprite = document.getElementById('enemySprite');
    const enemyHealthText = document.getElementById('enemyHealthText');
    const enemyHealthFill = document.getElementById('enemyHealthFill');
    const enemyEnergyText = document.getElementById('enemyEnergyText');
    const enemyEnergyFill = document.getElementById('enemyEnergyFill');
    const enemyDamagePopup = document.getElementById('enemyDamagePopup');

    const roundInfo = document.getElementById('roundInfo');
    const turnInfo = document.getElementById('turnInfo');
    const battleLog = document.getElementById('battleLog');
    const skillButtons = document.querySelectorAll('.skill_button');
    const endScreen = document.getElementById('endScreen');
    const endTitle = document.getElementById('endTitle');
    const winnerName = document.getElementById('winnerName');
    const winnerHealth = document.getElementById('winnerHealth');
    const totalRounds = document.getElementById('totalRounds');
    const totalDamage = document.getElementById('totalDamage');
    const restartBtn = document.getElementById('restartBtn');
    const menuBtn = document.getElementById('menuBtn');

    // Инициализация игры
    function initGame() {
        // Обновляем отображение героя
        playerName.textContent = game.player.name;
        playerSprite.src = game.player.image;
        
        enemyName.textContent = game.enemy.name;
        enemySprite.src = game.enemy.image;
        
        // Обновляем UI
        updateUI();
        
        // Добавляем начальное сообщение в лог
        addLogMessage('Бой начался! Приготовьтесь сражаться!');
        addLogMessage(`Вы играете за: ${game.player.name}`);
        addLogMessage(`Ваш противник: ${game.enemy.name}`);
        
        // Обновляем информацию о раунде и ходе
        updateTurnInfo();
        
        // Настраиваем кнопки навыков
        setupSkillButtons();
        
        // Настраиваем кнопки конечного экрана
        setupEndButtons();
    }

    // Обновление UI
    function updateUI() {
        // Обновляем здоровье игрока
        const playerHealthPercent = (game.player.health / game.player.maxHealth) * 100;
        playerHealthFill.style.width = `${playerHealthPercent}%`;
        playerHealthText.textContent = `${game.player.health}/${game.player.maxHealth}`;
        
        // Обновляем энергию игрока
        const playerEnergyPercent = (game.player.energy / game.player.maxEnergy) * 100;
        playerEnergyFill.style.width = `${playerEnergyPercent}%`;
        playerEnergyText.textContent = `${game.player.energy}/${game.player.maxEnergy}`;
        
        // Обновляем здоровье врага
        const enemyHealthPercent = (game.enemy.health / game.enemy.maxHealth) * 100;
        enemyHealthFill.style.width = `${enemyHealthPercent}%`;
        enemyHealthText.textContent = `${game.enemy.health}/${game.enemy.maxHealth}`;
        
        // Обновляем энергию врага
        const enemyEnergyPercent = (game.enemy.energy / game.enemy.maxEnergy) * 100;
        enemyEnergyFill.style.width = `${enemyEnergyPercent}%`;
        enemyEnergyText.textContent = `${game.enemy.energy}/${game.enemy.maxEnergy}`;
        
        // Обновляем информацию о раунде
        roundInfo.textContent = `Раунд: ${game.round}`;
        
        // Проверяем доступность кнопок
        updateSkillButtons();
    }

    // Обновление информации о ходе
    function updateTurnInfo() {
        turnInfo.textContent = game.isPlayerTurn ? 'Ход: Игрок' : 'Ход: Противник';
        
        if (game.isPlayerTurn) {
            skillButtons.forEach(btn => btn.classList.remove('disabled'));
        } else {
            skillButtons.forEach(btn => btn.classList.add('disabled'));
            // Ход врага через 1 секунду
            setTimeout(enemyTurn, 1000);
        }
    }

    // Настройка кнопок навыков
    function setupSkillButtons() {
        skillButtons.forEach(button => {
            button.addEventListener('click', function() {
                if (!game.isPlayerTurn || game.gameOver) return;
                
                const damage = parseInt(this.dataset.damage);
                const energyCost = parseInt(this.dataset.energy);
                
                // Проверяем достаточно ли энергии
                if (game.player.energy < energyCost) {
                    addLogMessage('Недостаточно энергии!');
                    return;
                }
                
                // Используем навык
                usePlayerSkill(damage, energyCost, this.id);
            });
        });
    }

    // Обновление доступности кнопок навыков
    function updateSkillButtons() {
        skillButtons.forEach(button => {
            const energyCost = parseInt(button.dataset.energy);
            
            if (game.player.energy < energyCost) {
                button.classList.add('disabled');
            } else if (game.isPlayerTurn && !game.gameOver) {
                button.classList.remove('disabled');
            }
        });
    }

    // Использование навыка игрока
    function usePlayerSkill(damage, energyCost, skillId) {
        // Расходуем энергию
        game.player.energy -= energyCost;
        
        // Наносим урон врагу
        let actualDamage = damage;
        
        // 20% шанс критического удара
        if (Math.random() < 0.2) {
            actualDamage = Math.floor(damage * 1.5);
            addLogMessage(`Критический удар!`, 'player');
        }
        
        // 10% шанс промаха
        if (Math.random() < 0.1) {
            actualDamage = 0;
            addLogMessage(`${game.player.name} промахнулся!`, 'player');
        } else {
            game.enemy.health -= actualDamage;
            if (game.enemy.health < 0) game.enemy.health = 0;
            
            game.totalDamage += actualDamage;
            
            // Анимация атаки
            playerSprite.classList.add('attack');
            enemySprite.classList.add('hurt');
            
            // Показываем урон
            showDamagePopup(enemyDamagePopup, actualDamage);
            
            // Логируем действие
            const skillName = getSkillName(skillId);
            addLogMessage(`${game.player.name} использует "${skillName}" и наносит ${actualDamage} урона!`, 'player');
            
            // Убираем классы анимации
            setTimeout(() => {
                playerSprite.classList.remove('attack');
                enemySprite.classList.remove('hurt');
            }, 500);
        }
        
        // Проверяем победу
        if (game.enemy.health <= 0) {
            endGame(true);
            return;
        }
        
        // Переход хода
        game.isPlayerTurn = false;
        
        // Обновляем UI
        updateUI();
        updateTurnInfo();
        
        // Восстановление энергии в начале нового раунда
        if (game.player.energy < game.player.maxEnergy) {
            game.player.energy += 30;
            if (game.player.energy > game.player.maxEnergy) {
                game.player.energy = game.player.maxEnergy;
            }
        }
    }

    // Ход врага
    function enemyTurn() {
        if (game.gameOver) return;
        
        // Выбираем случайный навык (1-3)
        const skillId = `skill${Math.floor(Math.random() * 3) + 1}`;
        const skillButton = document.getElementById(skillId);
        const damage = parseInt(skillButton.dataset.damage);
        
        // Проверяем достаточно ли энергии у врага
        if (game.enemy.energy < 20) {
            game.enemy.energy += 30; // Восстановление энергии
            addLogMessage(`${game.enemy.name} восстанавливает энергию`, 'enemy');
        } else {
            game.enemy.energy -= 20;
            
            let actualDamage = damage;
            
            // 15% шанс критического удара врага
            if (Math.random() < 0.15) {
                actualDamage = Math.floor(damage * 1.4);
                addLogMessage(`Критический удар врага!`, 'enemy');
            }
            
            // 15% шанс промаха врага
            if (Math.random() < 0.15) {
                actualDamage = 0;
                addLogMessage(`${game.enemy.name} промахнулся!`, 'enemy');
            } else {
                game.player.health -= actualDamage;
                if (game.player.health < 0) game.player.health = 0;
                
                // Анимация атаки
                enemySprite.classList.add('attack');
                playerSprite.classList.add('hurt');
                
                // Показываем урон
                showDamagePopup(playerDamagePopup, actualDamage);
                
                // Логируем действие
                const skillName = getSkillName(skillId);
                addLogMessage(`${game.enemy.name} использует "${skillName}" и наносит ${actualDamage} урона!`, 'enemy');
                
                // Убираем классы анимации
                setTimeout(() => {
                    enemySprite.classList.remove('attack');
                    playerSprite.classList.remove('hurt');
                }, 500);
            }
            
            // Проверяем поражение
            if (game.player.health <= 0) {
                endGame(false);
                return;
            }
        }
        
        // Переход хода
        game.isPlayerTurn = true;
        game.round++;
        
        // Обновляем UI
        updateUI();
        updateTurnInfo();
        
        // Восстановление здоровья врага в новом раунде
        if (game.enemy.health < game.enemy.maxHealth && game.round % 2 === 0) {
            const healAmount = Math.floor(game.enemy.maxHealth * 0.1);
            game.enemy.health += healAmount;
            if (game.enemy.health > game.enemy.maxHealth) {
                game.enemy.health = game.enemy.maxHealth;
            }
            addLogMessage(`${game.enemy.name} восстанавливает ${healAmount} здоровья`, 'enemy');
        }
    }

    // Получение названия навыка по ID
    function getSkillName(skillId) {
        const skills = {
            skill1: 'Удар топором',
            skill2: 'Яростный натиск',
            skill3: 'Удар берсерка',
            skill4: 'Защита'
        };
        return skills[skillId] || 'Неизвестный навык';
    }

    // Показать всплывающий урон
    function showDamagePopup(element, damage) {
        element.textContent = `-${damage}`;
        element.style.animation = 'none';
        setTimeout(() => {
            element.style.animation = 'damagePopup 1s ease';
        }, 10);
    }

    // Добавить сообщение в лог
    function addLogMessage(message, type = 'system') {
        const logMessage = document.createElement('div');
        logMessage.className = `log_message ${type}`;
        logMessage.textContent = message;
        
        battleLog.appendChild(logMessage);
        battleLog.scrollTop = battleLog.scrollHeight;
        
        // Сохраняем сообщение
        game.logMessages.push({ message, type, round: game.round });
        
        // Ограничиваем количество сообщений
        if (battleLog.children.length > 10) {
            battleLog.removeChild(battleLog.firstChild);
        }
    }

    // Конец игры
    function endGame(isPlayerWinner) {
        game.gameOver = true;
        
        // Определяем победителя
        const winner = isPlayerWinner ? game.player : game.enemy;
        const loser = isPlayerWinner ? game.enemy : game.player;
        
        // Анимация победы
        const winnerSprite = isPlayerWinner ? playerSprite : enemySprite;
        winnerSprite.classList.add('win');
        
        // Обновляем конечный экран
        endTitle.textContent = isPlayerWinner ? 'ПОБЕДА!' : 'ПОРАЖЕНИЕ';
        endTitle.style.color = isPlayerWinner ? '#ff6b6b' : '#ff0000';
        winnerName.textContent = winner.name;
        winnerHealth.textContent = `${winner.health}/${winner.maxHealth}`;
        totalRounds.textContent = game.round;
        totalDamage.textContent = game.totalDamage;
        
        // Показываем конечный экран через 2 секунды
        setTimeout(() => {
            endScreen.classList.add('show');
        }, 2000);
        
        // Добавляем сообщение о конце игры
        const resultMessage = isPlayerWinner 
            ? `${game.player.name} побеждает в бою!` 
            : `${game.enemy.name} одерживает победу!`;
        addLogMessage(resultMessage, isPlayerWinner ? 'player' : 'enemy');
    }

    // Настройка кнопок конечного экрана
    function setupEndButtons() {
        restartBtn.addEventListener('click', function() {
            // Сбрасываем игру
            resetGame();
        });
        
        menuBtn.addEventListener('click', function() {
            // Возвращаемся на страницу выбора героя
            window.location.href = 'play.html';
        });
    }

    // Сброс игры
    function resetGame() {
        // Скрываем конечный экран
        endScreen.classList.remove('show');
        
        // Сбрасываем анимацию победы
        playerSprite.classList.remove('win');
        enemySprite.classList.remove('win');
        
        // Сбрасываем состояние игры
        game.player = { ...playerHero };
        game.enemy = {
            name: 'Эрик Кровавый Топор',
            image: 'img/enemyboss.png',
            maxHealth: 150,
            health: 150,
            maxEnergy: 80,
            energy: 80
        };
        game.round = 1;
        game.isPlayerTurn = true;
        game.gameOver = false;
        game.totalDamage = 0;
        game.logMessages = [];
        
        // Очищаем лог
        battleLog.innerHTML = '';
        
        // Переинициализируем игру
        initGame();
    }

    // Инициализация игры при загрузке
    initGame();
});