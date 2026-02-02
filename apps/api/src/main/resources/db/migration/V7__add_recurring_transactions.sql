-- Add recurring transactions table
CREATE TABLE recurring_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT,
    frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'YEARLY')),
    day_of_period INTEGER,
    start_date DATE NOT NULL,
    end_date DATE,
    last_processed_date DATE,
    next_occurrence DATE NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for efficient querying
CREATE INDEX idx_recurring_user ON recurring_transactions(user_id);
CREATE INDEX idx_recurring_next_occurrence ON recurring_transactions(next_occurrence);
CREATE INDEX idx_recurring_active ON recurring_transactions(active);
CREATE INDEX idx_recurring_due ON recurring_transactions(active, next_occurrence) WHERE active = TRUE;

-- Add comment for documentation
COMMENT ON TABLE recurring_transactions IS 'Stores recurring transaction definitions that generate actual transactions on schedule';
COMMENT ON COLUMN recurring_transactions.day_of_period IS 'For WEEKLY: 1-7 (Mon-Sun), MONTHLY: 1-31, YEARLY: 1-366';
COMMENT ON COLUMN recurring_transactions.next_occurrence IS 'The next date when this recurring transaction will generate an actual transaction';
