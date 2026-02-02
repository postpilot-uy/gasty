package com.gastos.dto.category;

import com.gastos.model.TransactionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 50, message = "Name must be at most 50 characters")
    private String name;

    @Size(max = 50, message = "Icon must be at most 50 characters")
    private String icon;

    @Size(max = 7, message = "Color must be a valid hex code")
    private String color;

    @NotNull(message = "Transaction type is required")
    private TransactionType type;
}
