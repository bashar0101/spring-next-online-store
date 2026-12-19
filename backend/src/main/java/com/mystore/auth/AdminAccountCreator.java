package com.mystore.auth;

import com.mystore.config.AppProperties;
import com.mystore.user.Role;
import com.mystore.user.User;
import com.mystore.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Runs once after startup. Registration only creates customers, so the first admin comes from
// ADMIN_EMAIL and ADMIN_PASSWORD. An existing account is never changed.
@Component
public class AdminAccountCreator implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminAccountCreator.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties.Admin admin;

    public AdminAccountCreator(UserRepository userRepository, PasswordEncoder passwordEncoder, AppProperties properties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.admin = properties.admin();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (admin.email().isBlank() || admin.password().isBlank()) {
            return;
        }
        String email = AuthService.normalize(admin.email());
        if (userRepository.existsByEmail(email)) {
            return;
        }
        User user = new User(email, passwordEncoder.encode(admin.password()), "Admin", null, Role.ADMIN);
        user.markEmailVerified();
        userRepository.save(user);
        log.info("Created the admin account from ADMIN_EMAIL");
    }
}
