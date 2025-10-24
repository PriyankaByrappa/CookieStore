package com.example.cookie.cookiemanagement.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import com.example.cookie.cookiemanagement.entity.CookieEntity;
import com.example.cookie.cookiemanagement.dto.CookieDto;
import com.example.cookie.cookiemanagement.dto.CookieMapper;
import com.example.cookie.cookiemanagement.service.CookieService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cookies")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"}, allowCredentials = "true")
public class CookieController {

    @Autowired
    private CookieService cookieService;
    
    @Autowired
    private CookieMapper cookieMapper;

    @GetMapping("/page")
public Page<CookieEntity> getCookiesPage(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "cookieId") String sortBy,
        @RequestParam(defaultValue = "asc") String sortDir) {

    Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
    Pageable pageable = PageRequest.of(page, size, sort);

    return cookieService.getCookiesWithPaginationAndSorting(pageable);
}

    // Get all cookies
    @GetMapping
    public List<CookieDto> getAllCookies() {
        return cookieService.getAllCookies().stream()
                .map(cookieMapper::toDto)
                .collect(Collectors.toList());
    }

    // Get a cookie by ID
    @GetMapping("/{id}")
    public CookieDto getCookieById(@PathVariable Long id) {
        return cookieMapper.toDto(cookieService.getCookieById(id));
    }

    // Create a new cookie
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public CookieDto createCookie(@RequestBody CookieDto cookieDto) {
        CookieEntity entity = cookieMapper.toEntity(cookieDto);
        CookieEntity savedEntity = cookieService.createCookie(entity);
        return cookieMapper.toDto(savedEntity);
    }

    // Update a cookie
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CookieDto updateCookie(@PathVariable Long id, @RequestBody CookieDto cookieDto) {
        cookieDto.setId(id); // Ensure ID matches path variable
        CookieEntity entity = cookieMapper.toEntity(cookieDto);
        CookieEntity updatedEntity = cookieService.updateCookie(id, entity);
        return cookieMapper.toDto(updatedEntity);
    }

    // Delete a cookie
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteCookie(@PathVariable Long id) {
        return cookieService.deleteCookie(id);
    }
}
