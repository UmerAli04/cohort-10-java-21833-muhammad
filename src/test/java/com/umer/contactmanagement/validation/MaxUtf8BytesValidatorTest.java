
package com.umer.contactmanagement.validation;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class MaxUtf8BytesValidatorTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    static class PasswordTestRequest {

        @MaxUtf8Bytes(value = 72)
        private final String password;

        PasswordTestRequest(String password) {
            this.password = password;
        }
    }

    @Test
    void acceptsPasswordWithin72Utf8Bytes() {
        String password = "é".repeat(36);

        var violations = validator.validate(
                new PasswordTestRequest(password));

        assertTrue(violations.isEmpty());
    }

    @Test
    void rejectsPasswordExceeding72Utf8Bytes() {
        String password = "é".repeat(37);

        var violations = validator.validate(
                new PasswordTestRequest(password));

        assertEquals(1, violations.size());
    }

    @Test
    void acceptsPasswordWithExactly72AsciiBytes() {
        String password = "a".repeat(72);

        var violations = validator.validate(
                new PasswordTestRequest(password));

        assertTrue(violations.isEmpty());
    }

    @Test
    void rejectsPasswordWith73AsciiBytes() {
        String password = "a".repeat(73);

        var violations = validator.validate(
                new PasswordTestRequest(password));

        assertEquals(1, violations.size());
    }
}
