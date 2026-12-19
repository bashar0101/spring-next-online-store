package com.mystore.auth.dto;

import com.mystore.user.Role;
import com.mystore.user.User;

public record UserResponse(Long id, String email, String fullName, String phone, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getPhone(), user.getRole());
    }
}
