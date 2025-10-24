package com.example.cookie.cookiemanagement.repo;

import com.example.cookie.cookiemanagement.entity.CartEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartRepo extends JpaRepository<CartEntity, Long> {
    // You can define custom query methods here if needed
}
