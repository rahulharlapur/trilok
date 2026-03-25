CREATE TYPE "PaymentStatus" AS ENUM ('PAID', 'PENDING', 'FAILED', 'REFUNDED');

ALTER TABLE "orders"
ADD COLUMN "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PAID';

CREATE INDEX "orders_payment_status_idx" ON "orders"("payment_status");
