package com.example.workflow.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SignUpDTOResponse<T> {
    private String status;  // "success" ou "error"
    private String message;
    private T data;

    // Méthodes factory pour faciliter la création
    public static <T> SignUpDTOResponse<T> success(T data) {
        return new SignUpDTOResponse<>("success", null, data);
    }

    public static <T> SignUpDTOResponse<T> error(String message) {
        return new SignUpDTOResponse<>("error", message, null);
    }
}