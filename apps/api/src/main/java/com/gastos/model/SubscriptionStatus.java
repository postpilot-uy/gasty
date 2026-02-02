package com.gastos.model;

public enum SubscriptionStatus {
    PENDING,      // Created but not yet approved by user
    ACTIVE,       // User approved and payment successful
    CANCELLED,    // User cancelled, still active until end date
    EXPIRED,      // Subscription period ended
    SUSPENDED     // Payment failed
}
