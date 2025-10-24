package com.example.cookie.cookiemanagement.repo;

import com.example.cookie.cookiemanagement.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderRepo extends JpaRepository<OrderEntity, Long> {
    // Example custom query:
    // List<OrderEntity> findByCustomerId(Long customerId);
}
