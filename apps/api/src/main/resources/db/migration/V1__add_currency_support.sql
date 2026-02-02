-- Multi-Currency Support Migration

-- 1. Create currencies table
CREATE TABLE IF NOT EXISTS currencies (
    code VARCHAR(3) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    decimal_places INTEGER DEFAULT 2,
    is_active BOOLEAN DEFAULT true
);

-- 2. Seed LATAM currencies
INSERT INTO currencies (code, name, symbol, decimal_places) VALUES
    ('USD', 'US Dollar', '$', 2),
    ('EUR', 'Euro', '€', 2),
    ('MXN', 'Mexican Peso', 'MX$', 2),
    ('ARS', 'Argentine Peso', 'ARS$', 2),
    ('BRL', 'Brazilian Real', 'R$', 2),
    ('COP', 'Colombian Peso', 'COP$', 0),
    ('CLP', 'Chilean Peso', 'CLP$', 0),
    ('PEN', 'Peruvian Sol', 'S/', 2),
    ('VES', 'Venezuelan Bolívar', 'Bs.', 2),
    ('GBP', 'British Pound', '£', 2),
    ('CAD', 'Canadian Dollar', 'CA$', 2)
ON CONFLICT (code) DO NOTHING;

-- 3. Create exchange_rates table
CREATE TABLE IF NOT EXISTS exchange_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_currency VARCHAR(3) NOT NULL,
    to_currency VARCHAR(3) NOT NULL,
    rate DECIMAL(18, 8) NOT NULL,
    rate_date DATE NOT NULL,
    source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(from_currency, to_currency, rate_date)
);
CREATE INDEX IF NOT EXISTS idx_rate_lookup ON exchange_rates(from_currency, to_currency, rate_date DESC);

-- 4. Add currency columns to users (with defaults for existing data)
ALTER TABLE users ADD COLUMN IF NOT EXISTS base_currency VARCHAR(3) DEFAULT 'USD';
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_currency VARCHAR(3);
ALTER TABLE users ADD COLUMN IF NOT EXISTS locale VARCHAR(10) DEFAULT 'en-US';

-- Update existing users to have non-null base_currency
UPDATE users SET base_currency = 'USD' WHERE base_currency IS NULL;
UPDATE users SET locale = 'en-US' WHERE locale IS NULL;

-- Now make base_currency NOT NULL
ALTER TABLE users ALTER COLUMN base_currency SET NOT NULL;

-- 5. Add currency columns to transactions (with defaults for existing data)
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'USD';
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS base_currency_amount DECIMAL(12, 2);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS exchange_rate_used DECIMAL(18, 8);

-- Update existing transactions
UPDATE transactions SET currency = 'USD' WHERE currency IS NULL;
UPDATE transactions SET base_currency_amount = amount WHERE base_currency_amount IS NULL;
UPDATE transactions SET exchange_rate_used = 1.0 WHERE exchange_rate_used IS NULL;

-- Now make currency NOT NULL
ALTER TABLE transactions ALTER COLUMN currency SET NOT NULL;

-- 6. Add currency columns to budgets (with defaults for existing data)
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'USD';

-- Update existing budgets
UPDATE budgets SET currency = 'USD' WHERE currency IS NULL;

-- Now make currency NOT NULL
ALTER TABLE budgets ALTER COLUMN currency SET NOT NULL;

-- 7. Add currency columns to savings_goals (with defaults for existing data)
ALTER TABLE savings_goals ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'USD';

-- Update existing savings_goals
UPDATE savings_goals SET currency = 'USD' WHERE currency IS NULL;

-- Now make currency NOT NULL
ALTER TABLE savings_goals ALTER COLUMN currency SET NOT NULL;

-- 8. Fix trial_used column if it exists with null values
UPDATE users SET trial_used = false WHERE trial_used IS NULL;
