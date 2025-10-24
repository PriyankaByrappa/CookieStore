package com.example.cookie.cookiemanagement.service;

import com.example.cookie.cookiemanagement.entity.CartEntity;
import com.example.cookie.cookiemanagement.repo.CartRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartRepo repo;

    // Get all carts
    public List<CartEntity> getAllCarts() {
        return repo.findAll();
    }

    // Get a cart by ID
    public CartEntity getCartById(Long id) {
        return repo.findById(id).orElse(null);
    }

    // Create a new cart
    public CartEntity createCart(CartEntity cart) {
        return repo.save(cart);
    }

    // Update cart details
    public CartEntity updateCart(Long id, CartEntity updatedCart) {
        return repo.findById(id).map(existingCart -> {
            // existingCart.setCustomer(updatedCart.getCustomer()); // if cart has a customer relationship
            existingCart.setTotalAmount(updatedCart.getTotalAmount()); // example field
            existingCart.setStatus(updatedCart.getStatus()); // example field
            return repo.save(existingCart);
        }).orElse(null);
    }

    // Delete a cart
    public String deleteCart(Long id) {
        if (repo.existsById(id)) {
            repo.deleteById(id);
            return "Cart deleted successfully";
        }
        return "Cart not found with ID: " + id;
    }
}
