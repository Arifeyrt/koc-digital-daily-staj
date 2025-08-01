package com.kocdaily.koc_daily.controller;

import com.kocdaily.koc_daily.dto.auth.*;
import com.kocdaily.koc_daily.entity.User;
import com.kocdaily.koc_daily.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    // Employee Register (Public)
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<String>> register(@RequestBody @Valid RegisterRequest request) {
        ApiResponse<String> response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    // Login (Public)
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody @Valid LoginRequest request) {
        ApiResponse<LoginResponse> response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    // Current User Info (Authenticated)
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<User>> getCurrentUser(Authentication authentication) {
        ApiResponse<User> response = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(response);
    }

    // Change Password (Authenticated)
    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @RequestBody @Valid ChangePasswordRequest request,
            Authentication authentication) {

        User currentUser = (User) authentication.getPrincipal();
        ApiResponse<String> response = authService.changePassword(currentUser.getId(), request);
        return ResponseEntity.ok(response);
    }

    // ===== ADMIN ONLY ENDPOINTS =====

    // Team Leader Register (Admin Only)
    @PostMapping("/register-team-leader")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> registerTeamLeader(@RequestBody @Valid RegisterTeamLeaderRequest request) {
        ApiResponse<String> response = authService.registerTeamLeader(
                request.getEmail(),
                request.getPassword(),
                request.getFirstName(),
                request.getLastName(),
                request.getTeamId()
        );
        return ResponseEntity.ok(response);
    }

    // Admin Register (Super Admin için - ilk admin oluşturduktan sonra)
    @PostMapping("/register-admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> registerAdmin(@RequestBody @Valid RegisterAdminRequest request) {
        ApiResponse<String> response = authService.registerAdmin(
                request.getEmail(),
                request.getPassword(),
                request.getFirstName(),
                request.getLastName()
        );
        return ResponseEntity.ok(response);
    }

    // ===== PUBLIC INITIAL ADMIN ENDPOINT (Sadece ilk admin için) =====

    // İlk Admin Oluşturma (Public - sadece admin yoksa çalışır)
    @PostMapping("/create-initial-admin")
    public ResponseEntity<ApiResponse<String>> createInitialAdmin(@RequestBody @Valid RegisterAdminRequest request) {
        // Bu endpoint sadece hiç admin yoksa çalışmalı
        ApiResponse<String> response = authService.createInitialAdminIfNotExists(
                request.getEmail(),
                request.getPassword(),
                request.getFirstName(),
                request.getLastName()
        );
        return ResponseEntity.ok(response);
    }
}
