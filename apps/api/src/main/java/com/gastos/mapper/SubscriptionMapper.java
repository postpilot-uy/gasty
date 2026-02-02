package com.gastos.mapper;

import com.gastos.dto.subscription.SubscriptionResponse;
import com.gastos.model.Subscription;
import com.gastos.model.SubscriptionPlan;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class SubscriptionMapper {

    public SubscriptionResponse toResponse(Subscription subscription) {
        if (subscription == null) {
            return null;
        }

        SubscriptionPlan plan = subscription.getPlan();

        return SubscriptionResponse.builder()
                .id(subscription.getId().toString())
                .plan(plan.name())
                .planDisplayName(plan.getDisplayName())
                .tier(plan.getTier().name())
                .price(plan.getPrice())
                .billingCycle(plan.getBillingCycle())
                .status(subscription.getStatus().name())
                .startDate(subscription.getStartDate())
                .endDate(subscription.getEndDate())
                .cancelledAt(subscription.getCancelledAt())
                .active(subscription.isActive())
                .build();
    }

    public List<SubscriptionResponse> toResponseList(List<Subscription> subscriptions) {
        if (subscriptions == null) {
            return List.of();
        }

        return subscriptions.stream()
                .map(this::toResponse)
                .toList();
    }
}
