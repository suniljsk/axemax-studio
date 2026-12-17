package com.axemax.studio.auth;

import com.axemax.studio.web.FieldRules;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth/user")
public class UserAuthController {
    private final UserAuthService service;
    public UserAuthController(UserAuthService service) { this.service = service; }

    @PostMapping("/register")
    public UserAuthService.RegistrationResult register(@Valid @RequestBody RegisterRequest request) {
        return service.register(new UserAuthService.RegisterRequest(
            request.username(), request.email(), request.phoneNumber(), request.password(), request.confirmPassword()));
    }

    @GetMapping("/verify-email")
    public UserAuthService.VerificationResult verifyEmail(@RequestParam String token) {
        return service.verifyEmail(token);
    }

    @PostMapping("/verify-phone")
    public UserAuthService.VerificationResult verifyPhone(@Valid @RequestBody PhoneVerificationRequest request) {
        return service.verifyPhone(new UserAuthService.PhoneVerificationRequest(request.identifier(), request.code()));
    }

    @PostMapping("/login")
    public UserAuthService.TokenResponse login(@Valid @RequestBody LoginRequest request) {
        return service.login(new UserAuthService.LoginRequest(request.identifier(), request.password()));
    }

    public record RegisterRequest(
        @NotBlank(message="Username is required")
        @Pattern(regexp=FieldRules.USERNAME, message="Username must be 3–30 characters, start with a letter, and use letters, numbers, dot, underscore or hyphen")
        String username,
        @NotBlank(message="Email is required") @Size(max=254) @Pattern(regexp=FieldRules.EMAIL, message="Enter a valid email, e.g. name@example.com") String email,
        @NotBlank(message="Phone number is required") @Pattern(regexp=FieldRules.PHONE, message="Use international format with country code, e.g. +919876543210")
        String phoneNumber,
        @NotBlank(message="Password is required")
        @Pattern(regexp=FieldRules.PASSWORD, message="Password must be 10–72 characters with uppercase, lowercase, a number and a symbol, and no spaces") String password,
        @NotBlank(message="Please confirm your password") @Size(max=72) String confirmPassword) {}

    public record LoginRequest(@NotBlank(message="Username or email is required") @Size(min=3, max=254) String identifier,
                               @NotBlank(message="Password is required") @Size(max=72) String password) {}
    public record PhoneVerificationRequest(@NotBlank(message="Username or email is required") @Size(min=3, max=254) String identifier,
                                           @NotBlank(message="Verification code is required") @Pattern(regexp=FieldRules.OTP, message="Enter the 6-digit code") String code) {}
}
