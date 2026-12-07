
package com.umer.contactmanagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umer.contactmanagement.dto.AuthResponse;
import com.umer.contactmanagement.dto.ChangePasswordRequest;
import com.umer.contactmanagement.dto.LoginRequest;
import com.umer.contactmanagement.dto.RegisterRequest;
import com.umer.contactmanagement.entity.User;
import com.umer.contactmanagement.exception.GlobalExceptionHandler;
import com.umer.contactmanagement.service.AuthService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.core.MethodParameter;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

        @Mock
        private AuthService authService;

        @InjectMocks
        private AuthController authController;

        private MockMvc mockMvc;
        private ObjectMapper objectMapper;
        private User authenticatedUser;

        @BeforeEach
        void setUp() {
                authenticatedUser = new User();
                authenticatedUser.setLoginIdentifier("ali@example.com");

                mockMvc = MockMvcBuilders.standaloneSetup(authController)
                                .setControllerAdvice(new GlobalExceptionHandler())
                                .setCustomArgumentResolvers(new HandlerMethodArgumentResolver() {

                                        @Override
                                        public boolean supportsParameter(MethodParameter parameter) {
                                                return parameter.hasParameterAnnotation(AuthenticationPrincipal.class)
                                                                && parameter.getParameterType().equals(User.class);
                                        }

                                        @Override
                                        public Object resolveArgument(
                                                        MethodParameter parameter,
                                                        ModelAndViewContainer mavContainer,
                                                        NativeWebRequest webRequest,
                                                        WebDataBinderFactory binderFactory) {
                                                return authenticatedUser;
                                        }
                                })
                                .build();

                objectMapper = new ObjectMapper();
        }

        @Test
        void registerUserSuccessfully() throws Exception {
                RegisterRequest request = new RegisterRequest();
                request.setFullName("Ali Khan");
                request.setLoginIdentifier("ali@example.com");
                request.setIdentifierType("EMAIL");
                request.setPassword("Password123!");

                AuthResponse response = new AuthResponse(
                                "test-jwt-token", 1L, "Ali Khan",
                                "ali@example.com", "EMAIL");

                when(authService.register(any(RegisterRequest.class)))
                                .thenReturn(response);

                mockMvc.perform(post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.userId").value(1))
                                .andExpect(jsonPath("$.fullName").value("Ali Khan"))
                                .andExpect(jsonPath("$.token").value("test-jwt-token"));

                verify(authService).register(any(RegisterRequest.class));
        }

        @Test
        void loginUserSuccessfully() throws Exception {
                LoginRequest request = new LoginRequest();
                request.setLoginIdentifier("ali@example.com");
                request.setPassword("Password123!");

                AuthResponse response = new AuthResponse(
                                "test-jwt-token", 1L, "Ali Khan",
                                "ali@example.com", "EMAIL");

                when(authService.login(any(LoginRequest.class)))
                                .thenReturn(response);

                mockMvc.perform(post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.userId").value(1))
                                .andExpect(jsonPath("$.fullName").value("Ali Khan"))
                                .andExpect(jsonPath("$.token").value("test-jwt-token"));

                verify(authService).login(any(LoginRequest.class));
        }

        @Test
        void loginWithInvalidCredentialsReturnsUnauthorized() throws Exception {
                LoginRequest request = new LoginRequest();
                request.setLoginIdentifier("ali@example.com");
                request.setPassword("WrongPassword123!");

                when(authService.login(any(LoginRequest.class)))
                                .thenThrow(new org.springframework.web.server.ResponseStatusException(
                                                org.springframework.http.HttpStatus.UNAUTHORIZED,
                                                "Invalid email/phone number or password."));

                mockMvc.perform(post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isUnauthorized())
                                .andExpect(jsonPath("$.message")
                                                .value("Invalid email/phone number or password."));
        }

        @Test
        void changePasswordSuccessfully() throws Exception {
                ChangePasswordRequest request = new ChangePasswordRequest();
                request.setCurrentPassword("OldPassword123!");
                request.setNewPassword("NewPassword123!");

                mockMvc.perform(put("/api/auth/change-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.message")
                                                .value("Password changed successfully."));

                verify(authService).changePassword(
                                eq("ali@example.com"),
                                any(ChangePasswordRequest.class));
        }

        @Test
        void changePasswordWithIncorrectCurrentPasswordReturnsBadRequest()
                        throws Exception {
                ChangePasswordRequest request = new ChangePasswordRequest();
                request.setCurrentPassword("WrongPassword123!");
                request.setNewPassword("NewPassword123!");

                doThrow(new org.springframework.web.server.ResponseStatusException(
                                org.springframework.http.HttpStatus.BAD_REQUEST,
                                "Current password is incorrect."))
                                .when(authService)
                                .changePassword(
                                                eq("ali@example.com"),
                                                any(ChangePasswordRequest.class));

                mockMvc.perform(put("/api/auth/change-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.message")
                                                .value("Current password is incorrect."));
        }
}
