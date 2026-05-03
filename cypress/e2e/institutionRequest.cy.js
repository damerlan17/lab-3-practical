/// <reference types="cypress" />

describe('Модуль Заявки – Заявка на роль учебного заведения', () => {
    const baseUrl = 'https://dev.profteam.su';
    const newUser = {
        email: 'inst_candidate@example.com',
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
    it('Успешная подача заявки на роль учебного заведения', () => {
        cy.get('[data-testid="new-request-btn"]').click();
        cy.get('[data-testid="request-role"]').select('institution');
        cy.get('[data-testid="institution-name"]').type('Московский Политех');
        cy.get('[data-testid="legal-address"]').type('г. Москва, ул. Студенческая, д.1');
        cy.get('[data-testid="license-number"]').type('ЛИЦ-123456');
        cy.get('[data-testid="submit-request-btn"]').click();
        cy.contains('Заявка отправлена на рассмотрение').should('be.visible');
    });

    // Негативный сценарий
    it('Ошибка при отсутствии лицензии', () => {
        cy.get('[data-testid="new-request-btn"]').click();
        cy.get('[data-testid="request-role"]').select('institution');
        cy.get('[data-testid="institution-name"]').type('Университет');
        cy.get('[data-testid="legal-address"]').type('Адрес');
        cy.get('[data-testid="submit-request-btn"]').click();
        cy.contains('Номер лицензии обязателен').should('be.visible');
    });
});