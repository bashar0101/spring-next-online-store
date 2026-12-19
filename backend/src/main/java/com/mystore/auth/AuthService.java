package com.mystore.auth;

import com.mystore.auth.dto.LoginRequest;
import com.mystore.auth.dto.RegisterRequest;
import com.mystore.common.ApiException;
import com.mystore.config.AppProperties;
import com.mystore.email.EmailMessage;
import com.mystore.user.Role;
import com.mystore.user.User;
import com.mystore.user.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserTokenService tokenService;
    private final PasswordEncoder passwordEncoder;
    private final LoginAttemptLimiter attemptLimiter;
    private final ApplicationEventPublisher events;
    private final AppProperties properties;
    private final String dummyHash;

    public AuthService(UserRepository userRepository, UserTokenService tokenService, PasswordEncoder passwordEncoder,
                       LoginAttemptLimiter attemptLimiter, ApplicationEventPublisher events, AppProperties properties) {
        this.userRepository = userRepository;
        this.tokenService = tokenService;
        this.passwordEncoder = passwordEncoder;
        this.attemptLimiter = attemptLimiter;
        this.events = events;
        this.properties = properties;
        this.dummyHash = passwordEncoder.encode("no user has this password");
    }

    @Transactional
    public void register(RegisterRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }
        // The role is always CUSTOMER here. The request has no role field, so nobody can ask to be ADMIN.
        User user = userRepository.save(new User(
                email, hashPassword(request.password()), request.fullName().trim(), request.phone(), Role.CUSTOMER));
        sendVerificationEmail(user);
    }

    // Not @Transactional: BCrypt takes ~100 ms and should not hold a DB connection
    public User login(LoginRequest request) {
        String email = normalize(request.email());
        attemptLimiter.check(email);

        User user = userRepository.findByEmail(email).orElse(null);
        // Compare with a dummy hash when the user does not exist. Otherwise the answer would come back
        // much faster, and an attacker could measure which emails have accounts.
        String hash = user != null ? user.getPasswordHash() : dummyHash;
        boolean passwordOk = passwordEncoder.matches(request.password(), hash);

        if (user == null || !passwordOk) {
            attemptLimiter.recordFailure(email);
            // Same message for both cases, for the same reason
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Wrong email or password.");
        }
        if (!user.isEmailVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your email before logging in.");
        }
        attemptLimiter.reset(email);
        return user;
    }

    @Transactional
    public void verifyEmail(String token) {
        tokenService.use(token, TokenType.EMAIL_VERIFICATION).markEmailVerified();
    }

    // The next two never say if the email exists. The controller always answers 204.
    @Transactional
    public void resendVerification(String email) {
        userRepository.findByEmail(normalize(email))
                .filter(user -> !user.isEmailVerified())
                .ifPresent(this::sendVerificationEmail);
    }

    @Transactional
    public void forgotPassword(String email) {
        userRepository.findByEmail(normalize(email)).ifPresent(user ->
                tokenService.create(user, TokenType.PASSWORD_RESET).ifPresent(token ->
                        events.publishEvent(new EmailMessage(user.getEmail(), "Reset your MyStore password", """
                                Hello %s,

                                Open this link to choose a new password. It works for 30 minutes:
                                %s/reset-password?token=%s

                                If you did not ask for this, ignore this email. Your password stays the same.
                                """.formatted(user.getFullName(), properties.frontendUrl(), token)))));
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        User user = tokenService.use(token, TokenType.PASSWORD_RESET);
        user.changePassword(hashPassword(newPassword));
        user.markEmailVerified(); // the link was in their inbox, so the email is theirs
        attemptLimiter.reset(user.getEmail());
    }

    private void sendVerificationEmail(User user) {
        tokenService.create(user, TokenType.EMAIL_VERIFICATION).ifPresent(token ->
                events.publishEvent(new EmailMessage(user.getEmail(), "Verify your email for MyStore", """
                        Hello %s,

                        Open this link to verify your email. It works for 24 hours:
                        %s/verify-email?token=%s

                        If you did not create this account, ignore this email.
                        """.formatted(user.getFullName(), properties.frontendUrl(), token))));
    }

    private String hashPassword(String password) {
        // BCrypt only uses the first 72 bytes. Letters like "ş" or "م" take 2 bytes, so @Size cannot check this.
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("This password is too long.");
        }
        return passwordEncoder.encode(password);
    }

    // Locale.ROOT: with a Turkish system locale, "I".toLowerCase() gives "ı" and the email would not match
    static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
