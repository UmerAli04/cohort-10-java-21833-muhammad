package com.umer.contactmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import com.umer.contactmanagement.validation.MaxUtf8Bytes;
import com.umer.contactmanagement.validation.ValidLoginIdentifier;

@ValidLoginIdentifier
public class RegisterRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100, message = "Full name cannot exceed 100 characters")
    private String fullName;

    @NotBlank(message = "Email or phone number is required")
    @Size(max = 255, message = "Login identifier cannot exceed 255 characters")
    private String loginIdentifier;

    @NotBlank(message = "Identifier type is required")
    @Pattern(regexp = "EMAIL|PHONE", message = "Identifier type must be EMAIL or PHONE")
    private String identifierType;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must contain at least 8 characters")
    @MaxUtf8Bytes(value = 72, message = "Password cannot exceed 72 UTF-8 bytes")
    private String password;

    public RegisterRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getLoginIdentifier() {
        return loginIdentifier;
    }

    public void setLoginIdentifier(String loginIdentifier) {
        this.loginIdentifier = loginIdentifier;
    }

    public String getIdentifierType() {
        return identifierType;
    }

    public void setIdentifierType(String identifierType) {
        this.identifierType = identifierType;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
