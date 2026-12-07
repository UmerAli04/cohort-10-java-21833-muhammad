
package com.umer.contactmanagement.validation;

import com.umer.contactmanagement.dto.RegisterRequest;
import jakarta.validation.ConstraintValidatorContext;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class LoginIdentifierValidatorTest {

    private LoginIdentifierValidator validator;
    private ConstraintValidatorContext context;
    private ConstraintValidatorContext.ConstraintViolationBuilder builder;
    private ConstraintValidatorContext.ConstraintViolationBuilder.NodeBuilderCustomizableContext nodeBuilder;

    @BeforeEach
    void setUp() {
        validator = new LoginIdentifierValidator();
        context = mock(ConstraintValidatorContext.class);
        builder = mock(ConstraintValidatorContext.ConstraintViolationBuilder.class);
        nodeBuilder = mock(
                ConstraintValidatorContext.ConstraintViolationBuilder.NodeBuilderCustomizableContext.class);

        when(context.buildConstraintViolationWithTemplate(
                org.mockito.ArgumentMatchers.anyString())).thenReturn(builder);

        when(builder.addPropertyNode("loginIdentifier")).thenReturn(nodeBuilder);
    }

    private RegisterRequest createRequest(String type, String identifier) {
        RegisterRequest request = new RegisterRequest();
        request.setIdentifierType(type);
        request.setLoginIdentifier(identifier);
        return request;
    }

    @Test
    void validEmailReturnsTrue() {
        assertTrue(validator.isValid(
                createRequest("EMAIL", "umer@example.com"), context));
    }

    @Test
    void validEmailWithApostropheReturnsTrue() {
        assertTrue(validator.isValid(
                createRequest("EMAIL", "o'connor@example.com"), context));
    }

    @Test
    void malformedEmailWithApostropheReturnsFalse() {
        assertFalse(validator.isValid(
                createRequest("EMAIL", "o'connor@"), context));
    }

    @Test
    void invalidEmailReturnsFalse() {
        assertFalse(validator.isValid(
                createRequest("EMAIL", "invalid-email"), context));
    }

    @Test
    void validPhoneReturnsTrue() {
        assertTrue(validator.isValid(
                createRequest("PHONE", "+923001234567"), context));
    }

    @Test
    void invalidPhoneReturnsFalse() {
        assertFalse(validator.isValid(
                createRequest("PHONE", "abc123"), context));
    }
}
