package com.gastos.mapper;

import com.gastos.dto.recurring.RecurringTransactionRequest;
import com.gastos.dto.recurring.RecurringTransactionResponse;
import com.gastos.model.Category;
import com.gastos.model.RecurringTransaction;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

@Component
public class RecurringTransactionMapper {

    public RecurringTransactionResponse toResponse(RecurringTransaction entity) {
        if (entity == null) {
            return null;
        }

        RecurringTransactionResponse.CategoryInfo categoryInfo = null;
        if (entity.getCategory() != null) {
            Category cat = entity.getCategory();
            categoryInfo = RecurringTransactionResponse.CategoryInfo.builder()
                    .id(cat.getId().toString())
                    .name(cat.getName())
                    .icon(cat.getIcon())
                    .color(cat.getColor())
                    .build();
        }

        return RecurringTransactionResponse.builder()
                .id(entity.getId().toString())
                .type(entity.getType())
                .amount(entity.getAmount())
                .currency(entity.getCurrency())
                .category(categoryInfo)
                .description(entity.getDescription())
                .frequency(entity.getFrequency())
                .dayOfPeriod(entity.getDayOfPeriod())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .lastProcessedDate(entity.getLastProcessedDate())
                .nextOccurrence(entity.getNextOccurrence())
                .active(entity.isActive())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public RecurringTransaction toEntity(RecurringTransactionRequest request, User user, Category category) {
        return RecurringTransaction.builder()
                .user(user)
                .type(request.getType())
                .amount(request.getAmount())
                .currency(request.getCurrency() != null ? request.getCurrency().toUpperCase() : user.getBaseCurrency())
                .category(category)
                .description(request.getDescription())
                .frequency(request.getFrequency())
                .dayOfPeriod(request.getDayOfPeriod())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .active(true)
                .build();
    }

    public void updateEntity(RecurringTransaction entity, RecurringTransactionRequest request, Category category) {
        entity.setType(request.getType());
        entity.setAmount(request.getAmount());
        if (request.getCurrency() != null && !request.getCurrency().isBlank()) {
            entity.setCurrency(request.getCurrency().toUpperCase());
        }
        entity.setCategory(category);
        entity.setDescription(request.getDescription());
        entity.setFrequency(request.getFrequency());
        entity.setDayOfPeriod(request.getDayOfPeriod());
        entity.setStartDate(request.getStartDate());
        entity.setEndDate(request.getEndDate());
    }
}
