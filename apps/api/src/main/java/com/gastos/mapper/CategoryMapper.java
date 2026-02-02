package com.gastos.mapper;

import com.gastos.dto.category.CategoryRequest;
import com.gastos.dto.category.CategoryResponse;
import com.gastos.model.Category;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        if (category == null) {
            return null;
        }

        return CategoryResponse.builder()
                .id(category.getId().toString())
                .name(category.getName())
                .icon(category.getIcon())
                .color(category.getColor())
                .type(category.getType())
                .isDefault(category.isDefault())
                .build();
    }

    public List<CategoryResponse> toResponseList(List<Category> categories) {
        if (categories == null) {
            return List.of();
        }

        return categories.stream()
                .map(this::toResponse)
                .toList();
    }

    public Category toEntity(CategoryRequest request, User user) {
        return Category.builder()
                .name(request.getName())
                .icon(request.getIcon())
                .color(request.getColor())
                .type(request.getType())
                .user(user)
                .isDefault(false)
                .build();
    }

    public void updateEntity(Category category, CategoryRequest request) {
        category.setName(request.getName());
        category.setIcon(request.getIcon());
        category.setColor(request.getColor());
        category.setType(request.getType());
    }
}
