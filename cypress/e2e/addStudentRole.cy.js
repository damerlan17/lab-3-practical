/// <reference types="cypress" />

describe('Модуль Личный кабинет – Добавление роли студента', () => {
    const baseUrl = 'https://dev.profteam.su';
    const student = {
        email: 'testerStudent@profteam.su',
        password: 'Password1'
    };

    beforeEach(() => {
        cy.visit(`${baseUrl}/login`);
        cy.get('[data-testid="login-email"]').type(student.email);
        cy.get('[data-testid="login-password"]').type(student.password);
        cy.get('[data-testid="login-btn"]').click();
        cy.visit(`${baseUrl}/profile`);
    });

    // Позитивный сценарий
    it('Добавление роли студента через форму', () => {
        cy.get('[data-testid="add-role-btn"]').click();
        cy.get('[data-testid="role-select"]').select('student');
        cy.get('[data-testid="student-form"]').within(() => {
            cy.get('[data-testid="university"]').type('МГУ');
            cy.get('[data-testid="faculty"]').type('ВМиК');
            cy.get('[data-testid="graduation-year"]').type('2025');
            cy.get('[data-testid="save-role-btn"]').click();
        });
        cy.contains('Роль студента успешно добавлена').should('be.visible');
        cy.get('[data-testid="user-roles"]').should('contain', 'Студент');
    });

    // Негативный сценарий
    it('Ошибка при попытке добавить уже существующую роль', () => {
        // Предполагаем, что пользователь уже студент
        cy.get('[data-testid="add-role-btn"]').click();
        cy.get('[data-testid="role-select"]').select('student');
        cy.get('[data-testid="save-role-btn"]').click();
        cy.contains('Роль уже активна').should('be.visible');
    });
});