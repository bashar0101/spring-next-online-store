CREATE TABLE users (
    id             BIGINT                     NOT NULL AUTO_INCREMENT,
    email          VARCHAR(254)               NOT NULL, -- stored in lower case
    password_hash  VARCHAR(100)               NOT NULL, -- BCrypt hash, never the password
    full_name      VARCHAR(100)               NOT NULL,
    phone          VARCHAR(30),
    role           ENUM ('ADMIN', 'CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
    email_verified BOOLEAN                    NOT NULL DEFAULT FALSE,
    token_version  INT                        NOT NULL DEFAULT 0, -- +1 = every JWT issued before stops working
    created_at     DATETIME(6)                NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE = InnoDB;

-- One-time links sent by email
CREATE TABLE user_tokens (
    id         BIGINT                                        NOT NULL AUTO_INCREMENT,
    user_id    BIGINT                                        NOT NULL,
    token_hash VARCHAR(64)                                   NOT NULL, -- SHA-256 of the token, never the token
    type       ENUM ('EMAIL_VERIFICATION', 'PASSWORD_RESET') NOT NULL,
    created_at DATETIME(6)                                   NOT NULL,
    expires_at DATETIME(6)                                   NOT NULL,
    used_at    DATETIME(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_user_tokens_hash UNIQUE (token_hash),
    CONSTRAINT fk_user_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;
