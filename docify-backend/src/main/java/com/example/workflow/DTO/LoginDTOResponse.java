package com.example.workflow.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginDTOResponse {
    private String token;
    private String email;
    private String role;
}
