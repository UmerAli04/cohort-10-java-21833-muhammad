
package com.umer.contactmanagement.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.Retention;
import java.lang.annotation.Target;

import static java.lang.annotation.ElementType.FIELD;
import static java.lang.annotation.ElementType.PARAMETER;
import static java.lang.annotation.RetentionPolicy.RUNTIME;

@Documented
@Constraint(validatedBy = MaxUtf8BytesValidator.class)
@Target({ FIELD, PARAMETER })
@Retention(RUNTIME)
public @interface MaxUtf8Bytes {

    String message() default "Value exceeds the maximum UTF-8 byte limit";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    int value() default 72;
}
