package com.mystore.auth;

import com.mystore.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// Stops password guessing: 10 wrong passwords for one email = wait 15 minutes.
// Kept in memory, so it resets on restart and works for one server. More servers would need Redis.
@Component
public class LoginAttemptLimiter {

    static final int MAX_FAILURES = 10;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private record Failures(int count, Instant firstAt) {
        boolean isOld() {
            return firstAt.plus(WINDOW).isBefore(Instant.now());
        }
    }

    private final Map<String, Failures> failuresByEmail = new ConcurrentHashMap<>();

    public void check(String email) {
        Failures failures = failuresByEmail.get(email);
        if (failures != null && !failures.isOld() && failures.count() >= MAX_FAILURES) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Please try again in 15 minutes.");
        }
    }

    public void recordFailure(String email) {
        failuresByEmail.values().removeIf(Failures::isOld);
        failuresByEmail.merge(email, new Failures(1, Instant.now()),
                (old, first) -> new Failures(old.count() + 1, old.firstAt()));
    }

    public void reset(String email) {
        failuresByEmail.remove(email);
    }
}
