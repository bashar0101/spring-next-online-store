package com.mystore.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record EmailRequest(@NotBlank String email) {
}
