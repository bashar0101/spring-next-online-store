package com.mystore.auth;

import com.mystore.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;

public interface UserTokenRepository extends JpaRepository<UserToken, Long> {

    Optional<UserToken> findByTokenHashAndType(String tokenHash, TokenType type);

    boolean existsByUserAndTypeAndCreatedAtAfter(User user, TokenType type, Instant time);

    @Modifying
    @Query("delete from UserToken t where t.user = :user and t.type = :type")
    void deleteAllOf(User user, TokenType type);
}
