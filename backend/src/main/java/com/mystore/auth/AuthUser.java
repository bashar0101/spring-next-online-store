package com.mystore.auth;

import com.mystore.user.Role;

// It is built from the token by JwtAuthenticationFilter, never from anything in the request body.
public record AuthUser(Long id, String email, Role role) {
}
