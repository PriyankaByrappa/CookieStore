package com.example.cookie.cookiemanagement.repo;

import com.example.cookie.cookiemanagement.entity.CartItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartItemRepo extends JpaRepository<CartItemEntity, Long> {
    // You can add custom queries here if needed
}
