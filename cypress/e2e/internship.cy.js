/// <reference types="cypress" />

describe('Модуль Стажировки (Вариант 3)', () => {
    const baseUrl = 'https://dev.profteam.su';

    // Тестовые пользователи из "Тестовый учётные данные.pdf"
    const employer = {
        email: 'testerEmployer@profteam.su',
        password: 'Password1'
    };
    const student = {
        email: 'testerStudent@profteam.su',
        password: 'Password1'
    };

    // Генерация уникальных данных для стажировки
    const timestamp = Date.now();
    const internshipTitle = `Автотест-Стажировка ${timestamp}`;
    const updatedTitle = `${internshipTitle} (обновлено)`;

    // ========== 1. Создание стажировки работодателем ==========
    describe('Создание стажировки', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(employer.email);
            cy.get('[data-testid="login-password"]').type(employer.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/internships/create`);
        });

        // Позитивный сценарий
        it('Успешное создание новой стажировки', () => {
            cy.get('[data-testid="title"]').type(internshipTitle);
            cy.get('[data-testid="description"]').type('Описание стажировки для автотеста');
            cy.get('[data-testid="requirements"]').type('Знание JS, Cypress');
            cy.get('[data-testid="deadline"]').type('2026-12-31');
            cy.get('[data-testid="create-internship-btn"]').click();

            cy.contains('Стажировка успешно создана').should('be.visible');
            cy.url().should('include', '/internships');
            cy.contains(internshipTitle).should('be.visible');
        });

        // Негативные сценарии
        it('Ошибка при создании без названия', () => {
            cy.get('[data-testid="description"]').type('Описание');
            cy.get('[data-testid="create-internship-btn"]').click();
            cy.contains('Название стажировки обязательно').should('be.visible');
        });

        it('Ошибка при пустом описании', () => {
            cy.get('[data-testid="title"]').type('Тест');
            cy.get('[data-testid="create-internship-btn"]').click();
            cy.contains('Описание не может быть пустым').should('be.visible');
        });
    });

    // ========== 2. Просмотр страницы со стажировками (поиск и фильтр) ==========
    describe('Просмотр, поиск и фильтрация стажировок', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/internships`);
        });

        it('Страница стажировок загружается, список отображается', () => {
            cy.get('[data-testid="internship-list"]').should('be.visible');
            cy.get('[data-testid="internship-card"]').should('have.length.at.least', 1);
        });

        it('Поиск по названию работает', () => {
            cy.get('[data-testid="search-input"]').type(internshipTitle);
            cy.get('[data-testid="search-btn"]').click();
            cy.contains(internshipTitle).should('be.visible');
        });

        it('Фильтр по городу', () => {
            cy.get('[data-testid="filter-city"]').select('Москва');
            cy.get('[data-testid="apply-filters"]').click();
            cy.get('[data-testid="internship-card"]').each(($card) => {
                cy.wrap($card).should('contain', 'Москва');
            });
        });

        // Негативный сценарий поиска
        it('Поиск несуществующей стажировки возвращает пустой результат', () => {
            cy.get('[data-testid="search-input"]').type('НЕСУЩЕСТВУЮЩАЯ СТАЖИРОВКА 12345');
            cy.get('[data-testid="search-btn"]').click();
            cy.contains('Ничего не найдено').should('be.visible');
        });
    });

    // ========== 3. Отклик на стажировку студентом ==========
    describe('Отклик студента на стажировку', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(student.email);
            cy.get('[data-testid="login-password"]').type(student.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/internships`);
        });

        // Позитивный сценарий
        it('Студент может откликнуться на стажировку', () => {
            cy.contains(internshipTitle).parents('[data-testid="internship-card"]').within(() => {
                cy.get('[data-testid="respond-btn"]').click();
            });
            cy.contains('Вы откликнулись на стажировку').should('be.visible');
            cy.get('[data-testid="to-workspace-btn"]').should('be.visible');
        });

        // Негативный сценарий – повторный отклик
        it('Повторный отклик на ту же стажировку невозможен', () => {
            cy.contains(internshipTitle).parents('[data-testid="internship-card"]').within(() => {
                cy.get('[data-testid="respond-btn"]').click();
            });
            cy.wait(1000);
            cy.contains(internshipTitle).parents('[data-testid="internship-card"]').within(() => {
                cy.get('[data-testid="respond-btn"]').should('be.disabled');
            });
        });
    });

    // ========== 4. Подтверждение отклика работодателем ==========
    describe('Подтверждение отклика работодателем', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(employer.email);
            cy.get('[data-testid="login-password"]').type(employer.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/internships/my`);
        });

        it('Работодатель видит отклик и может подтвердить', () => {
            cy.contains(internshipTitle).parents('[data-testid="internship-card"]').within(() => {
                cy.get('[data-testid="responses-count"]').should('contain', '1');
                cy.get('[data-testid="view-responses-btn"]').click();
            });
            cy.get('[data-testid="response-item"]').should('contain', student.email);
            cy.get('[data-testid="confirm-response-btn"]').click();
            cy.contains('Отклик подтверждён').should('be.visible');
        });

        it('Нельзя подтвердить отклик повторно', () => {
            cy.contains(internshipTitle).parents('[data-testid="internship-card"]').within(() => {
                cy.get('[data-testid="view-responses-btn"]').click();
            });
            cy.get('[data-testid="confirm-response-btn"]').should('be.disabled');
        });
    });

    // ========== 5. Взаимодействие внутри рабочего пространства ==========
    describe('Рабочее пространство (чат, обмен сообщениями)', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(employer.email);
            cy.get('[data-testid="login-password"]').type(employer.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/workspace`);
        });

        it('Отправка сообщения студенту в рабочем пространстве', () => {
            cy.contains(internshipTitle).click();
            cy.get('[data-testid="chat-input"]').type('Привет, приглашаем на собеседование!{enter}');
            cy.get('[data-testid="chat-messages"]').should('contain', 'Привет, приглашаем на собеседование!');
        });

        // Вход под студентом для проверки получения сообщения
        it('Студент видит сообщение от работодателя', () => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(student.email);
            cy.get('[data-testid="login-password"]').type(student.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/workspace`);
            cy.contains(internshipTitle).click();
            cy.get('[data-testid="chat-messages"]').should('contain', 'приглашаем на собеседование');
        });
    });

    // ========== 6. Смена статуса рабочего пространства ==========
    describe('Смена статуса рабочего пространства', () => {
        beforeEach(() => {
            cy.visit(`${baseUrl}/login`);
            cy.get('[data-testid="login-email"]').type(employer.email);
            cy.get('[data-testid="login-password"]').type(employer.password);
            cy.get('[data-testid="login-btn"]').click();
            cy.visit(`${baseUrl}/workspace`);
        });

        it('Работодатель может изменить статус стажировки (например, на "Завершена")', () => {
            cy.contains(internshipTitle).click();
            cy.get('[data-testid="status-select"]').select('completed');
            cy.get('[data-testid="save-status-btn"]').click();
            cy.contains('Статус изменён на "Завершена"').should('be.visible');
            cy.get('[data-testid="current-status"]').should('contain', 'Завершена');
        });

        it('Негативный сценарий: попытка сменить статус на уже установленный', () => {
            cy.contains(internshipTitle).click();
            cy.get('[data-testid="status-select"]').select('completed');
            cy.get('[data-testid="save-status-btn"]').click();
            // Повторная попытка установить тот же статус
            cy.get('[data-testid="status-select"]').select('completed');
            cy.get('[data-testid="save-status-btn"]').click();
            cy.contains('Статус уже установлен').should('be.visible');
        });
    });
});