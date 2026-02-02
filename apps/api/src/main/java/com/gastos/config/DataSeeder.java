package com.gastos.config;

import com.gastos.model.Category;
import com.gastos.model.Currency;
import com.gastos.model.TransactionType;
import com.gastos.repository.CategoryRepository;
import com.gastos.repository.CurrencyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final CurrencyRepository currencyRepository;

    @Override
    public void run(String... args) {
        if (currencyRepository.findByIsActiveTrue().isEmpty()) {
            log.info("Seeding currencies...");
            seedCurrencies();
            log.info("Currencies seeded successfully");
        }

        if (categoryRepository.findByIsDefaultTrue().isEmpty()) {
            log.info("Seeding default categories...");
            seedDefaultCategories();
            log.info("Default categories seeded successfully");
        }
    }

    private void seedCurrencies() {
        List<Currency> currencies = List.of(
                Currency.builder().code("USD").name("US Dollar").symbol("$").decimalPlaces(2).build(),
                Currency.builder().code("EUR").name("Euro").symbol("€").decimalPlaces(2).build(),
                Currency.builder().code("MXN").name("Mexican Peso").symbol("MX$").decimalPlaces(2).build(),
                Currency.builder().code("ARS").name("Argentine Peso").symbol("ARS$").decimalPlaces(2).build(),
                Currency.builder().code("BRL").name("Brazilian Real").symbol("R$").decimalPlaces(2).build(),
                Currency.builder().code("COP").name("Colombian Peso").symbol("COP$").decimalPlaces(0).build(),
                Currency.builder().code("CLP").name("Chilean Peso").symbol("CLP$").decimalPlaces(0).build(),
                Currency.builder().code("PEN").name("Peruvian Sol").symbol("S/").decimalPlaces(2).build(),
                Currency.builder().code("VES").name("Venezuelan Bolívar").symbol("Bs.").decimalPlaces(2).build(),
                Currency.builder().code("GBP").name("British Pound").symbol("£").decimalPlaces(2).build(),
                Currency.builder().code("CAD").name("Canadian Dollar").symbol("CA$").decimalPlaces(2).build()
        );

        currencyRepository.saveAll(currencies);
    }

    private void seedDefaultCategories() {
        List<Category> defaultCategories = List.of(
                // Expense categories
                Category.builder()
                        .name("Food & Dining")
                        .icon("🍔")
                        .color("#FF6B6B")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Transportation")
                        .icon("🚗")
                        .color("#4ECDC4")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Shopping")
                        .icon("🛍️")
                        .color("#45B7D1")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Entertainment")
                        .icon("🎬")
                        .color("#96CEB4")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Bills & Utilities")
                        .icon("💡")
                        .color("#FFEAA7")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Health")
                        .icon("💊")
                        .color("#DDA0DD")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Education")
                        .icon("📚")
                        .color("#98D8C8")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Home")
                        .icon("🏠")
                        .color("#F7DC6F")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Personal Care")
                        .icon("💅")
                        .color("#BB8FCE")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Other Expense")
                        .icon("📦")
                        .color("#95A5A6")
                        .type(TransactionType.EXPENSE)
                        .isDefault(true)
                        .build(),

                // Income categories
                Category.builder()
                        .name("Salary")
                        .icon("💰")
                        .color("#2ECC71")
                        .type(TransactionType.INCOME)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Freelance")
                        .icon("💼")
                        .color("#3498DB")
                        .type(TransactionType.INCOME)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Investments")
                        .icon("📈")
                        .color("#9B59B6")
                        .type(TransactionType.INCOME)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Gifts")
                        .icon("🎁")
                        .color("#E74C3C")
                        .type(TransactionType.INCOME)
                        .isDefault(true)
                        .build(),
                Category.builder()
                        .name("Other Income")
                        .icon("💵")
                        .color("#1ABC9C")
                        .type(TransactionType.INCOME)
                        .isDefault(true)
                        .build()
        );

        categoryRepository.saveAll(defaultCategories);
    }
}
