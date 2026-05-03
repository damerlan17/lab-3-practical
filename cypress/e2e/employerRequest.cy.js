/// <reference types="cypress" />

describe('Модуль Заявки – Заявка на роль Работодателя', () => {
    const baseUrl = 'https://dev.profteam.su';
    // Используем нового пользователя без роли (зарегистрированного в отдельном тесте)
    const newUser = {
        email: 'employer_candidate@example.com',
        password: 'Password1'
    };

    beforeEach(() => {
        cy.visit(`${baseUrl}/login`);
        cy.get('[data-testid="login-email"]').type(newUser.email);
        cy.get('[data-testid="login-password"]').type(newUser.password);
        cy.get('[data-testid="login-btn"]').click();
        cy.visit(`${baseUrl}/requests`);
    });

    // Позитивный сценарий
    it('Успешная подача заявки на роль работодателя', () => {
        cy.get('[data-testid="new-request-btn"]').click();
        cy.get('[data-testid="request-role"]').select('employer');
        cy.get('[data-testid="company-name"]').type('ООО "ТехноИнтеграция"');
        cy.get('[data-testid="inn"]').type('123456789012');
        cy.get('[data-testid="phone"]').type('+79991234567');
        cy.get('[data-testid="submit-request-btn"]').click();
        cy.contains('Заявка отправлена на рассмотрение').should('be.visible');
        cy.get('[data-testid="request-status"]').should('contain', 'На рассмотрении');
    });

    // Негативные сценарии
    it('Ошибка при отправке заявки без названия компании', () => {
        cy.get('[data-testid="new-request-btn"]').click();
        cy.get('[data-testid="request-role"]').select('employer');
        cy.get('[data-testid="inn"]').type('123456789012');
        cy.get('[data-testid="phone"]').type('+79991234567');
        cy.get('[data-testid="submit-request-btn"]').click();
        cy.contains('Название компании обязательно').should('be.visible');
    });

    it('Ошибка при невалидном ИНН', () => {
        cy.get('[data-testid="new-request-btn"]').click();
        cy.get('[data-testid="request-role"]').select('employer');
        cy.get('[data-testid="company-name"]').type('ООО "Тест"');
        cy.get('[data-testid="inn"]').type('123');
        cy.get('[data-testid="phone"]').type('+79991234567');
        cy.get('[data-testid="submit-request-btn"]').click();
        cy.contains('ИНН должен содержать 12 цифр').should('be.visible');
    });
});