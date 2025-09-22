package com.example.E_Waste.Management.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SaveImagesRequestDto {
    @NotEmpty(message = "Images list cannot be empty")
    @Valid
    private List<RequestImageDto> images;
}
