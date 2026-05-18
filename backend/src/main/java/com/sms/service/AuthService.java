package com.sms.service;

import com.sms.dto.AuthDTO;

public interface AuthService {
    AuthDTO.AuthResponse login(AuthDTO.LoginRequest request);
    AuthDTO.AuthResponse register(AuthDTO.RegisterRequest request);
}
