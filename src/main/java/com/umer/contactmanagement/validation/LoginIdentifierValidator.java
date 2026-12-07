package com.umer.contactmanagement.validation;

import com.umer.contactmanagement.dto.RegisterRequest;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class LoginIdentifierValidator
        implements ConstraintValidator<ValidLoginIdentifier, RegisterRequest> {

    private static final String EMAIL_REGEX = "^[A-Za-z0-9._%'+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    private static final String PHONE_REGEX = "^\\+?[1-9]\\d{6,14}$";

    @Override
    public boolean isValid(
            RegisterRequest request,
            ConstraintValidatorContext context) {

        if (request == null
                || request.getIdentifierType() == null
                || request.getLoginIdentifier() == null) {
            return true;
        }

        String identifier = request.getLoginIdentifier().trim();

        if (identifier.isEmpty()) {
            return true;
        }

        boolean valid;

        if ("EMAIL".equals(request.getIdentifierType())) {
            valid = identifier.matches(EMAIL_REGEX);
        } else if ("PHONE".equals(request.getIdentifierType())) {
            String normalizedPhone = identifier.replaceAll("[\\s().-]", "");
            valid = normalizedPhone.matches(PHONE_REGEX);
        } else {
            return true;
        }

        if (!valid) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate(
                    "EMAIL requires a valid email address; PHONE requires a valid phone number")
                    .addPropertyNode("loginIdentifier")
                    .addConstraintViolation();
        }

        return valid;
    }
}