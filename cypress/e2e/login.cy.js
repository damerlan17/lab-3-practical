/// <reference types="cypress" />

describe('Модуль Авторизация', () => {
    const baseUrl = 'https://dev.profteam.su';
    const validUser = {
        email: 'testerStudent@profteam.su',
        password: 'Password1'
    };

    beforeEach(() => {
        cy.visit(`${baseUrl}/login`);
    });

    // Позитивный сценарий
    it('Авторизация с валидными учётными данными', () => {
        cy.get('[data-testid="login-email"]').type(validUser.email);
        cy.get('[data-testid="login-password"]').type(validUser.password);
        cy.get('[data-testid="login-btn"]').click();

        cy.url().should('include', '/dashboard');
        cy.contains('Личный кабинет').should('be.visible');
    });

    // Негативные сценарии
    it('Ошибка при неверном пароле', () => {
        cy.get('[data-testid="login-email"]').type(validUser.email);
        cy.get('[data-testid="login-password"]').type('WrongPassword');
        cy.get('[data-testid="login-btn"]').click();

        cy.contains('Неверный email или пароль').should('be.visible');
        cy.url().should('include', '/login');
    });

    it('Ошибка при несуществующем пользователе', () => {
        cy.get('[data-testid="login-email"]').type('nonexistent@example.com');
        cy.get('[data-testid="login-password"]').type('AnyPass');
        cy.get('[data-testid="login-btn"]').click();

        cy.contains('Пользователь не найден').should('be.visible');
    });

    it('Ошибка при пустых полях', () => {
        cy.get('[data-testid="login-btn"]').click();
        cy.contains('Введите email и пароль').should('be.visible');
    });
});