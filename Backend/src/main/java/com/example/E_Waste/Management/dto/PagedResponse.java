package com.example.E_Waste.Management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PagedResponse<T> {
    private boolean success;
    private String message;
    private List<T> data;
    private int currentPage;
    private int totalPages;
    private long totalElements;
    private int size;
    
    public static <T> PagedResponse<T> success(List<T> data, int currentPage, int totalPages, long totalElements, int size) {
        return new PagedResponse<>(true, "Data retrieved successfully", data, currentPage, totalPages, totalElements, size);
    }
    
    public static <T> PagedResponse<T> success(String message, List<T> data, int currentPage, int totalPages, long totalElements, int size) {
        return new PagedResponse<>(true, message, data, currentPage, totalPages, totalElements, size);
    }
}