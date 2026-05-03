/// <reference types="cypress" />

describe('Модуль Регистрация', () => {
    const baseUrl = 'https://dev.profteam.su';
    const timestamp = Date.now();
    const testUser = {
        email: `testuser${timestamp}@example.com`,
        password: 'StrongPass123!',
        confirmPassword: 'StrongPass123!',
        firstName: 'Иван',
        lastName: 'Тестов'
    };

    beforeEach(() => {
        cy.visit(`${baseUrl}/register`);
    });

    // Позитивный сценарий
    it('Регистрация нового пользователя с валидными данными', () => {
        cy.get('[data-testid="email"]').type(testUser.email);
        cy.get('[data-testid="password"]').type(testUser.password);
        cy.get('[data-testid="confirm-password"]').type(testUser.confirmPassword);
        cy.get('[data-testid="first-name"]').type(testUser.firstName);
        cy.get('[data-testid="last-name"]').type(testUser.lastName);
        cy.get('[data-testid="register-btn"]').click();

        cy.url().should('include', '/dashboard');
        cy.contains('Добро пожаловать').should('be.visible');
    });

    // Негативные сценарии
    it('Ошибка при регистрации с существующим email', () => {
        cy.get('[data-testid="email"]').type('testerStudent@profteam.su');
        cy.get('[data-testid="password"]').type('Password1');
        cy.get('[data-testid="confirm-password"]').type('Password1');
        cy.get('[data-testid="first-name"]').type('Tester');
        cy.get('[data-testid="last-name"]').type('Student');
        cy.get('[data-testid="register-btn"]').click();

        cy.contains('Пользователь с таким email уже существует').should('be.visible');
    });

    it('Ошибка при несовпадении паролей', () => {
        cy.get('[data-testid="email"]').type(testUser.email);
        cy.get('[data-testid="password"]').type('Pass123');
        cy.get('[data-testid="confirm-password"]').type('Pass456');
        cy.get('[data-testid="register-btn"]').click();

        cy.contains('Пароли не совпадают').should('be.visible');
    });

    it('Ошибка при коротком пароле (менее 8 символов)', () => {
        cy.get('[data-testid="email"]').type(testUser.email);
        cy.get('[data-testid="password"]').type('123');
        cy.get('[data-testid="confirm-password"]').type('123');
        cy.get('[data-testid="register-btn"]').click();

        cy.contains('Пароль должен содержать не менее 8 символов').should('be.visible');
    });

    it('Ошибка при пустых обязательных полях', () => {
        cy.get('[data-testid="register-btn"]').click();
        cy.contains('Заполните все обязательные поля').should('be.visible');
    });
});