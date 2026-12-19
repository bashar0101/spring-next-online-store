package com.mystore.user;

import com.mystore.user.dto.CustomerResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // One query with all numbers, instead of loading every order of every customer.
    @Query(value = """
            select new com.mystore.user.dto.CustomerResponse(u.id, u.fullName, u.email, u.phone, u.emailVerified,
                   u.createdAt, count(o), coalesce(sum(o.total), 0), max(o.createdAt))
            from User u left join Order o on o.user = u and o.status <> OrderStatus.CANCELLED
            where u.role = Role.CUSTOMER and (u.fullName like :pattern or u.email like :pattern)
            group by u.id, u.fullName, u.email, u.phone, u.emailVerified, u.createdAt
            order by u.id desc""",
            countQuery = """
            select count(u) from User u
            where u.role = Role.CUSTOMER and (u.fullName like :pattern or u.email like :pattern)""")
    Page<CustomerResponse> findCustomers(String pattern, Pageable pageable);
}
