package com.example.cookie.cookiemanagement.service;

import com.example.cookie.cookiemanagement.entity.OrderEntity;
import com.example.cookie.cookiemanagement.repo.OrderRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepo repo;

    // Get all orders
    public List<OrderEntity> getAllOrders() {
        return repo.findAll();
    }

    // Get an order by ID
    public OrderEntity getOrderById(Long id) {
        return repo.findById(id).orElse(null);
    }

    // Create a new order
    public OrderEntity createOrder(OrderEntity order) {
        return repo.save(order);
    }

    // Update order details
    public OrderEntity updateOrder(Long id, OrderEntity updatedOrder) {
        return repo.findById(id).map(existingOrder -> {
            // existingOrder.setCustomer(updatedOrder.getCustomer()); // link to customer entity
            existingOrder.setOrderDate(updatedOrder.getOrderDate());
            existingOrder.setTotalAmount(updatedOrder.getTotalAmount());
            existingOrder.setStatus(updatedOrder.getStatus());
            return repo.save(existingOrder);
        }).orElse(null);
    }

    // Delete an order
    public String deleteOrder(Long id) {
        if (repo.existsById(id)) {
            repo.deleteById(id);
            return "Order deleted successfully";
        }
        return "Order not found with ID: " + id;
    }
}
