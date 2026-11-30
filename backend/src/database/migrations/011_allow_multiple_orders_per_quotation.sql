-- Rebuild orders to allow multiple orders from one accepted quotation.
-- Existing order IDs and related records are preserved.

CREATE TABLE orders_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    quotation_id INTEGER NOT NULL,
    order_number TEXT NOT NULL UNIQUE,

    status TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (status IN (
            'confirmed',
            'processing',
            'completed',
            'cancelled'
        )),

    payment_status TEXT NOT NULL DEFAULT 'unpaid'
        CHECK (payment_status IN (
            'unpaid',
            'pending',
            'paid',
            'partially_refunded',
            'refunded'
        )),

    fulfillment_status TEXT NOT NULL DEFAULT 'awaiting_stock'
        CHECK (fulfillment_status IN (
            'awaiting_stock',
            'stock_reserved',
            'partially_dispatched',
            'partially_delivered',
            'delivered'
        )),

    subtotal_paisa INTEGER NOT NULL CHECK (subtotal_paisa >= 0),
    discount_paisa INTEGER NOT NULL DEFAULT 0 CHECK (discount_paisa >= 0),
    tax_amount_paisa INTEGER NOT NULL DEFAULT 0 CHECK (tax_amount_paisa >= 0),

    total_amount_paisa INTEGER NOT NULL
        CHECK (
            total_amount_paisa = subtotal_paisa - discount_paisa + tax_amount_paisa
            AND total_amount_paisa >= 0
        ),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT,

    FOREIGN KEY (quotation_id)
        REFERENCES quotations(id)
        ON DELETE RESTRICT
        ON UPDATE RESTRICT
);

-- Copy every existing order without changing its ID.
INSERT INTO orders_new (
    id,
    customer_id,
    quotation_id,
    order_number,
    status,
    payment_status,
    fulfillment_status,
    subtotal_paisa,
    discount_paisa,
    tax_amount_paisa,
    total_amount_paisa,
    created_at,
    updated_at
)
SELECT
    id,
    customer_id,
    quotation_id,
    order_number,
    status,
    payment_status,
    fulfillment_status,
    subtotal_paisa,
    discount_paisa,
    tax_amount_paisa,
    total_amount_paisa,
    created_at,
    updated_at
FROM orders;

-- Replace the old table.
DROP TABLE orders;

ALTER TABLE orders_new RENAME TO orders;

-- Restore the existing customer lookup index.
CREATE INDEX idx_orders_customer ON orders(customer_id);