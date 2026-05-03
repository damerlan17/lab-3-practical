/// <reference types="cypress" />

describe('Модуль Личный кабинет – Уведомления', () => {
    const baseUrl = 'https://dev.profteam.su';
    const user = {
        email: 'testerStudent@profteam.su',
        password: 'Password1'
    };

    beforeEach(() => {
        cy.visit(`${baseUrl}/login`);
        cy.get('[data-testid="login-email"]').type(user.email);
        cy.get('[data-testid="login-password"]').type(user.password);
        cy.get('[data-testid="login-btn"]').click();
        cy.visit(`${baseUrl}/notifications`);
    });

    // Позитивный сценарий – просмотр уведомлений
    it('Просмотр списка уведомлений', () => {
        cy.get('[data-testid="notifications-list"]').should('be.visible');
        cy.get('[data-testid="notification-item"]').should('have.length.at.least', 1);
    });

    // Позитивный сценарий – прочтение уведомления
    it('Отметить уведомление как прочитанное', () => {
        cy.get('[data-testid="notification-item"]').first().as('firstNotif');
        cy.get('@firstNotif').should('have.class', 'unread');
        cy.get('@firstNotif').click();
        cy.get('@firstNotif').should('have.class', 'read');
        cy.contains('Уведомление прочитано').should('be.visible');
    });

    // Негативный сценарий – попытка прочитать уже прочитанное (ожидаем отсутствие изменений)
    it('Повторный клик на прочитанное уведомление не меняет статус', () => {
        cy.get('[data-testid="notification-item"].read').first().click();
        // Состояние остается "read", дублирующих сообщений нет
        cy.contains('Уведомление прочитано').should('not.exist');
    });
});