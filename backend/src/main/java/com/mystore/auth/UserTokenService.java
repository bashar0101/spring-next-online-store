package com.mystore.auth;

import com.mystore.common.ApiException;
import com.mystore.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

// MANDATORY: these methods only make sense inside the caller's transaction (AuthService)
@Service
@Transactional(propagation = Propagation.MANDATORY)
public class UserTokenService {

    private static final Duration COOLDOWN = Duration.ofMinutes(1);

    private final UserTokenRepository tokenRepository;
    private final SecureRandom random = new SecureRandom(); // not Random: its numbers can be predicted

    public UserTokenService(UserTokenRepository tokenRepository) {
        this.tokenRepository = tokenRepository;
    }

    // Returns the raw token for the email. We keep only its hash, so a leaked database has no working links.
    // Empty = one was sent less than a minute ago, so nobody can use us to flood an inbox.
    public Optional<String> create(User user, TokenType type) {
        if (tokenRepository.existsByUserAndTypeAndCreatedAtAfter(user, type, Instant.now().minus(COOLDOWN))) {
            return Optional.empty();
        }
        tokenRepository.deleteAllOf(user, type);

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokenRepository.save(new UserToken(user, hash(token), type));
        return Optional.of(token);
    }

    public User use(String token, TokenType type) {
        UserToken found = tokenRepository.findByTokenHashAndType(hash(token), type)
                .filter(UserToken::isUsable)
                .orElseThrow(() -> ApiException.badRequest("This link is invalid or has expired. Please ask for a new one."));
        found.markUsed();
        return found.getUser();
    }

    // SHA-256 and not BCrypt: the token is 256 random bits, so it cannot be guessed like a password,
    // and a fixed hash lets us find the row with one indexed query.
    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
