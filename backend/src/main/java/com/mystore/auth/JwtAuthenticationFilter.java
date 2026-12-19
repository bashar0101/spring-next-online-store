package com.mystore.auth;

import com.mystore.user.User;
import com.mystore.user.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

// No @Component: Spring Boot would also register it outside the security chain. SecurityConfig creates it.
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Cookie cookie = WebUtils.getCookie(request, AuthCookie.NAME);
        if (cookie != null) {
            findUser(cookie.getValue()).ifPresent(JwtAuthenticationFilter::logIn);
        }
        // Always continue. With no valid token the request is anonymous: public pages still work
        // and protected ones get 401 from the security rules.
        chain.doFilter(request, response);
    }

    private Optional<User> findUser(String token) {
        try {
            Jwt jwt = jwtService.parse(token);
            Number tokenVersion = jwt.getClaim(JwtService.TOKEN_VERSION);
            // A JWT alone cannot be cancelled before it expires. This one lookup by primary key lets a
            // password reset cancel old tokens, and role changes work immediately.
            return userRepository.findById(Long.valueOf(jwt.getSubject()))
                    .filter(user -> user.getTokenVersion() == tokenVersion.intValue());
        } catch (JwtException e) {
            return Optional.empty();
        }
    }

    private static void logIn(User user) {
        var authentication = UsernamePasswordAuthenticationToken.authenticated(
                new AuthUser(user.getId(), user.getEmail(), user.getRole()),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
    }
}
