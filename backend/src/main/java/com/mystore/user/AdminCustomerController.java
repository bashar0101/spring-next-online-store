package com.mystore.user;

import com.mystore.common.PageResponse;
import com.mystore.user.dto.CustomerResponse;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// Calls the repository directly: one read-only query with no rules, so a service would only pass it on
@RestController
@RequestMapping("/api/admin/customers")
public class AdminCustomerController {

    private final UserRepository userRepository;

    public AdminCustomerController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public PageResponse<CustomerResponse> list(@RequestParam(defaultValue = "") String search,
                                               @PageableDefault(size = 20) Pageable pageable) {
        // The query has its own order, so ?sort= is ignored
        Pageable unsorted = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize());
        return PageResponse.from(userRepository.findCustomers("%" + search.trim() + "%", unsorted));
    }
}
