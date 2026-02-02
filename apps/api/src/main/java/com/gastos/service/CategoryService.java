package com.gastos.service;

import com.gastos.dto.category.CategoryRequest;
import com.gastos.dto.category.CategoryResponse;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.exception.UnauthorizedException;
import com.gastos.mapper.CategoryMapper;
import com.gastos.model.Category;
import com.gastos.model.TransactionType;
import com.gastos.model.User;
import com.gastos.repository.CategoryRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final CategoryMapper categoryMapper;
    private final UsageLimitService usageLimitService;

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories(UUID userId, TransactionType type) {
        List<Category> categories;
        if (type != null) {
            categories = categoryRepository.findAllByUserIdOrDefaultAndType(userId, type);
        } else {
            categories = categoryRepository.findAllByUserIdOrDefault(userId);
        }
        return categoryMapper.toResponseList(categories);
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(UUID categoryId) {
        Category category = findCategoryById(categoryId);
        return categoryMapper.toResponse(category);
    }

    @Transactional
    public CategoryResponse createCategory(UUID userId, CategoryRequest request) {
        // Check usage limit before creating
        usageLimitService.validateCategoryLimit(userId);

        User user = findUserById(userId);

        Category category = categoryMapper.toEntity(request, user);
        category = categoryRepository.save(category);

        return categoryMapper.toResponse(category);
    }

    @Transactional
    public CategoryResponse updateCategory(UUID userId, UUID categoryId, CategoryRequest request) {
        Category category = findCategoryById(categoryId);
        validateCategoryOwnership(category, userId);

        categoryMapper.updateEntity(category, request);
        category = categoryRepository.save(category);

        return categoryMapper.toResponse(category);
    }

    @Transactional
    public void deleteCategory(UUID userId, UUID categoryId) {
        Category category = findCategoryById(categoryId);
        validateCategoryOwnership(category, userId);

        categoryRepository.delete(category);
    }

    private Category findCategoryById(UUID categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", categoryId));
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private void validateCategoryOwnership(Category category, UUID userId) {
        if (category.isDefault()) {
            throw new UnauthorizedException("Cannot modify default categories");
        }

        if (category.getUser() != null && !category.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("Cannot modify categories owned by another user");
        }
    }
}
