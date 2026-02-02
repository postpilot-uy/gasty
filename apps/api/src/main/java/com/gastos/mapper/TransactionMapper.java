package com.gastos.mapper;

import com.gastos.dto.transaction.TransactionRequest;
import com.gastos.dto.transaction.TransactionResponse;
import com.gastos.model.Category;
import com.gastos.model.Transaction;
import com.gastos.model.User;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class TransactionMapper {

    public TransactionResponse toResponse(Transaction transaction) {
        if (transaction == null) {
            return null;
        }

        TransactionResponse.CategoryDto categoryDto = null;
        if (transaction.getCategory() != null) {
            categoryDto = TransactionResponse.CategoryDto.builder()
                    .id(transaction.getCategory().getId().toString())
                    .name(transaction.getCategory().getName())
                    .icon(transaction.getCategory().getIcon())
                    .color(transaction.getCategory().getColor())
                    .build();
        }

        return TransactionResponse.builder()
                .id(transaction.getId().toString())
                .amount(transaction.getAmount())
                .currency(transaction.getCurrency())
                .baseCurrencyAmount(transaction.getBaseCurrencyAmount())
                .exchangeRateUsed(transaction.getExchangeRateUsed())
                .type(transaction.getType())
                .description(transaction.getDescription())
                .date(transaction.getDate())
                .category(categoryDto)
                .receiptUrl(transaction.getReceiptUrl())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }

    public List<TransactionResponse> toResponseList(List<Transaction> transactions) {
        if (transactions == null) {
            return List.of();
        }

        return transactions.stream()
                .map(this::toResponse)
                .toList();
    }

    public Transaction toEntity(TransactionRequest request, User user, Category category) {
        return Transaction.builder()
                .amount(request.getAmount())
                .type(request.getType())
                .description(request.getDescription())
                .date(request.getDate())
                .user(user)
                .category(category)
                .build();
    }

    public void updateEntity(Transaction transaction, TransactionRequest request, Category category) {
        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setCategory(category);
    }
}
