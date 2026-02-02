package com.gastos.dto.category;

import com.gastos.model.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CategoryResponse {

    private String id;
    private String name;
    private String icon;
    private String color;
    private TransactionType type;
    private boolean isDefault;
}
