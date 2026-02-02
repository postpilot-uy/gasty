package com.gastos.service;

import com.gastos.dto.savings.SavingsContributionRequest;
import com.gastos.dto.savings.SavingsGoalRequest;
import com.gastos.dto.savings.SavingsGoalResponse;
import com.gastos.exception.BusinessException;
import com.gastos.exception.ResourceNotFoundException;
import com.gastos.mapper.SavingsGoalMapper;
import com.gastos.model.SavingsGoal;
import com.gastos.model.SavingsGoalStatus;
import com.gastos.model.SubscriptionTier;
import com.gastos.model.User;
import com.gastos.repository.SavingsGoalRepository;
import com.gastos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;
    private final SavingsGoalMapper savingsGoalMapper;
    private final TrialService trialService;
    private final UsageLimitService usageLimitService;

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> getGoals(UUID userId, SavingsGoalStatus status) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        List<SavingsGoal> goals;
        if (status != null) {
            goals = savingsGoalRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status);
        } else {
            goals = savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        }
        return savingsGoalMapper.toResponseList(goals);
    }

    @Transactional(readOnly = true)
    public SavingsGoalResponse getGoal(UUID userId, UUID goalId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        SavingsGoal goal = findGoalByIdAndUserId(goalId, userId);
        return savingsGoalMapper.toResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse createGoal(UUID userId, SavingsGoalRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        // Use unified limit service
        usageLimitService.validateSavingsGoalLimit(userId);

        SavingsGoal goal = savingsGoalMapper.toEntity(request, user);
        goal = savingsGoalRepository.save(goal);

        return savingsGoalMapper.toResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse updateGoal(UUID userId, UUID goalId, SavingsGoalRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        SavingsGoal goal = findGoalByIdAndUserId(goalId, userId);

        if (goal.getStatus() != SavingsGoalStatus.ACTIVE) {
            throw new BusinessException(
                    "Cannot update a completed or cancelled goal",
                    HttpStatus.BAD_REQUEST,
                    "GOAL_NOT_ACTIVE"
            );
        }

        savingsGoalMapper.updateEntity(goal, request);
        goal = savingsGoalRepository.save(goal);

        return savingsGoalMapper.toResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse addContribution(UUID userId, UUID goalId, SavingsContributionRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        SavingsGoal goal = findGoalByIdAndUserId(goalId, userId);

        if (goal.getStatus() != SavingsGoalStatus.ACTIVE) {
            throw new BusinessException(
                    "Cannot add contribution to a completed or cancelled goal",
                    HttpStatus.BAD_REQUEST,
                    "GOAL_NOT_ACTIVE"
            );
        }

        BigDecimal newAmount = goal.getCurrentAmount().add(request.getAmount());
        goal.setCurrentAmount(newAmount);

        if (newAmount.compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus(SavingsGoalStatus.COMPLETED);
        }

        goal = savingsGoalRepository.save(goal);
        return savingsGoalMapper.toResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse withdrawContribution(UUID userId, UUID goalId, SavingsContributionRequest request) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        SavingsGoal goal = findGoalByIdAndUserId(goalId, userId);

        if (goal.getStatus() == SavingsGoalStatus.CANCELLED) {
            throw new BusinessException(
                    "Cannot withdraw from a cancelled goal",
                    HttpStatus.BAD_REQUEST,
                    "GOAL_CANCELLED"
            );
        }

        if (request.getAmount().compareTo(goal.getCurrentAmount()) > 0) {
            throw new BusinessException(
                    "Withdrawal amount cannot exceed current savings",
                    HttpStatus.BAD_REQUEST,
                    "INSUFFICIENT_FUNDS"
            );
        }

        BigDecimal newAmount = goal.getCurrentAmount().subtract(request.getAmount());
        goal.setCurrentAmount(newAmount);

        if (goal.getStatus() == SavingsGoalStatus.COMPLETED && newAmount.compareTo(goal.getTargetAmount()) < 0) {
            goal.setStatus(SavingsGoalStatus.ACTIVE);
        }

        goal = savingsGoalRepository.save(goal);
        return savingsGoalMapper.toResponse(goal);
    }

    @Transactional
    public void cancelGoal(UUID userId, UUID goalId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        SavingsGoal goal = findGoalByIdAndUserId(goalId, userId);
        goal.setStatus(SavingsGoalStatus.CANCELLED);
        savingsGoalRepository.save(goal);
    }

    @Transactional
    public void deleteGoal(UUID userId, UUID goalId) {
        User user = findUserById(userId);
        requirePremiumAccess(user);

        findGoalByIdAndUserId(goalId, userId);
        savingsGoalRepository.deleteByIdAndUserId(goalId, userId);
    }

    private void requirePremiumAccess(User user) {
        // Check effective tier (considers trial status)
        SubscriptionTier effectiveTier = trialService.getEffectiveTier(user);
        if (effectiveTier == SubscriptionTier.FREE) {
            throw new BusinessException(
                    "Savings goals are a premium feature. Please upgrade your subscription.",
                    HttpStatus.FORBIDDEN,
                    "PREMIUM_REQUIRED"
            );
        }
    }

    private User findUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private SavingsGoal findGoalByIdAndUserId(UUID goalId, UUID userId) {
        return savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("SavingsGoal", "id", goalId));
    }
}
