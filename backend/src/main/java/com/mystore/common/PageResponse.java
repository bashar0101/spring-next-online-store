package com.mystore.common;

import org.springframework.data.domain.Page;

import java.util.List;

// Returning Spring's Page directly is discouraged: its JSON structure is not a guaranteed contract.
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
    public static <T> PageResponse<T> from(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }
}
