package com.gastos.scheduler;

import com.gastos.model.RecurringTransaction;
import com.gastos.repository.RecurringTransactionRepository;
import com.gastos.service.RecurringTransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Scheduled job to process recurring transactions.
 * Runs daily at 2 AM to create transactions for all due recurring entries.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class RecurringTransactionScheduler {

    private final RecurringTransactionRepository recurringTransactionRepository;
    private final RecurringTransactionService recurringTransactionService;

    /**
     * Process recurring transactions daily at 2 AM.
     * Finds all active recurring transactions where nextOccurrence <= today
     * and creates actual transactions for them.
     */
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional
    public void processRecurringTransactions() {
        log.info("Starting recurring transactions processing...");

        LocalDate today = LocalDate.now();
        List<RecurringTransaction> dueTransactions = recurringTransactionRepository.findDueRecurringTransactions(today);

        if (dueTransactions.isEmpty()) {
            log.info("No recurring transactions due for processing");
            return;
        }

        log.info("Found {} recurring transactions to process", dueTransactions.size());

        int successCount = 0;
        int failCount = 0;

        for (RecurringTransaction recurring : dueTransactions) {
            try {
                // Process all occurrences up to today (in case scheduler missed some days)
                while (recurring.getNextOccurrence() != null &&
                       !recurring.getNextOccurrence().isAfter(today) &&
                       recurring.isActive()) {
                    recurringTransactionService.processRecurringTransaction(recurring);
                    successCount++;
                }
            } catch (Exception e) {
                log.error("Failed to process recurring transaction {}: {}", recurring.getId(), e.getMessage(), e);
                failCount++;
            }
        }

        log.info("Recurring transactions processing completed. Success: {}, Failed: {}", successCount, failCount);
    }
}
