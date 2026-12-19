package com.mystore.auth;

import com.mystore.config.AppProperties;
import com.mystore.user.User;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

@Service
public class JwtService {

    static final String TOKEN_VERSION = "ver";

    private final AppProperties.Jwt settings;
    private final JwtEncoder encoder;
    private final JwtDecoder decoder;

    public JwtService(AppProperties properties) {
        this.settings = properties.jwt();
        byte[] secret = settings.secret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < 32) { // HS256 needs a 256-bit key; a short one can be guessed offline
            throw new IllegalStateException("JWT_SECRET must be at least 32 characters");
        }
        SecretKey key = new SecretKeySpec(secret, "HmacSHA256");
        this.encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        // Accepts HS256 only, so a token with "alg": "none" is rejected
        this.decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    public String createToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(user.getId().toString())
                .claim(TOKEN_VERSION, user.getTokenVersion())
                .issuedAt(now)
                .expiresAt(now.plus(settings.lifetime()))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public Jwt parse(String token) {
        return decoder.decode(token);
    }
}
