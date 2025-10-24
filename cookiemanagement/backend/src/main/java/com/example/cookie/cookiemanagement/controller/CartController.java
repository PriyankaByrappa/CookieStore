package com.example.cookie.cookiemanagement.controller;

import com.example.cookie.cookiemanagement.entity.CartEntity;
import com.example.cookie.cookiemanagement.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/carts")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"}, allowCredentials = "true")
public class CartController {

    @Autowired
    private CartService cartService;

    // Get all carts
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<CartEntity> getAllCarts() {
        return cartService.getAllCarts();
    }

    // Get a cart by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public CartEntity getCartById(@PathVariable Long id) {
        return cartService.getCartById(id);
    }

    // Create a new cart
    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public CartEntity createCart(@RequestBody CartEntity cart) {
        return cartService.createCart(cart);
    }

    // Update a cart
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public CartEntity updateCart(@PathVariable Long id, @RequestBody CartEntity cart) {
        return cartService.updateCart(id, cart);
    }

    // Delete a cart
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteCart(@PathVariable Long id) {
        return cartService.deleteCart(id);
    }
}
