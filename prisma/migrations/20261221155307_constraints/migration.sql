-- This is an empty migration.
-- 1. WHAT: a WhatsApp number can be active in only one shop.
--    WHY:  otherwise another shop could receive your messages.
CREATE UNIQUE INDEX "Integration_live_messaging_account_key"
  ON "Integration" ("provider", "externalAccountId")
  WHERE "category" = 'MESSAGING' AND "status" <> 'DISCONNECTED';

-- 2. WHAT: one active courier/payment account per provider per shop.
--    WHY:  with two Leopards accounts, which one do you book with?
CREATE UNIQUE INDEX "Integration_one_live_non_messaging_key"
  ON "Integration" ("shopId", "provider")
  WHERE "category" <> 'MESSAGING' AND "status" <> 'DISCONNECTED';

-- 3. WHAT: one open conversation per customer identity.
--    WHY:  two messages arriving together could open two chats.
CREATE UNIQUE INDEX "Conversation_one_open_key"
  ON "Conversation" ("channelIdentityId") WHERE "status" = 'OPEN';

-- 4. WHAT: one pending or running AI job per conversation.
--    WHY:  a double click would pay for two AI calls.
CREATE UNIQUE INDEX "OrderExtraction_one_active_key"
  ON "OrderExtraction" ("conversationId") WHERE "status" IN ('PENDING', 'PROCESSING');

-- 5. WHAT: one non-cancelled order per extraction.
--    WHY:  a retry could create the same order twice.
CREATE UNIQUE INDEX "Order_one_per_extraction_key"
  ON "Order" ("extractionId") WHERE "status" <> 'CANCELLED';

-- 6. WHAT: one live shipment per order.
--    WHY:  a double click on "Book" could send two riders.
CREATE UNIQUE INDEX "Shipment_one_live_per_order_key"
  ON "Shipment" ("orderId")
  WHERE "bookingStatus" IN ('PENDING', 'UNCERTAIN')
     OR ("bookingStatus" = 'BOOKED' AND "deliveryStatus" NOT IN ('CANCELLED', 'RETURNED'));


-- 7. WHAT: email is lowercase and trimmed.
--    WHY:  Ali@x.com and ali@x.com would become two accounts.
ALTER TABLE "User" ADD CONSTRAINT "User_email_normalized_chk"
  CHECK ("email" = lower(btrim("email")));

ALTER TABLE "Integration"
  -- 8. WHAT: only valid category and provider pairs.
  --    WHY:  WhatsApp can't be saved as a courier.
  ADD CONSTRAINT "Integration_category_provider_chk" CHECK (
    ("category" = 'MESSAGING' AND "provider" = 'whatsapp') OR
    ("category" = 'COURIER'   AND "provider" = 'leopards') OR
    ("category" = 'PAYMENT'   AND "provider" = 'safepay')),
  -- 9. WHAT: messaging needs an account ID.
  --    WHY:  incoming messages are matched by it.
  ADD CONSTRAINT "Integration_messaging_account_chk"
    CHECK ("category" <> 'MESSAGING' OR "externalAccountId" IS NOT NULL),
  -- 10. WHAT: "connected" needs stored credentials.
  --     WHY:  without them you can't call the provider.
  ADD CONSTRAINT "Integration_connected_has_config_chk"
    CHECK ("status" <> 'CONNECTED' OR "encryptedConfig" IS NOT NULL);

-- 11. WHAT: chat identities use messaging integrations only.
--     WHY:  a customer can't have a chat ID on Leopards.
ALTER TABLE "CustomerChannelIdentity" ADD CONSTRAINT "CustomerChannelIdentity_messaging_chk"
  CHECK ("integrationCategory" = 'MESSAGING');

-- 12. WHAT: attempts not negative, confidence 0 to 1 or empty.
--     WHY:  catches the AI returning 95 instead of 0.95.
ALTER TABLE "OrderExtraction" ADD CONSTRAINT "OrderExtraction_values_chk"
  CHECK ("attempts" >= 0 AND ("confidence" IS NULL OR "confidence" BETWEEN 0 AND 1));

-- 13. WHAT: price is not negative.
--     WHY:  stops a typo like -500.
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_price_chk"
  CHECK ("priceMinor" >= 0);

ALTER TABLE "Order"
  -- 14. WHAT: an order with a conversation needs a customer.
  --     WHY:  if empty, the database skips the matching check.
  ADD CONSTRAINT "Order_conversation_needs_customer_chk"
    CHECK ("conversationId" IS NULL OR "customerId" IS NOT NULL),
  -- 15. WHAT: an order with an extraction needs a conversation.
  --     WHY:  same reason as 14.
  ADD CONSTRAINT "Order_extraction_needs_conversation_chk"
    CHECK ("extractionId" IS NULL OR "conversationId" IS NOT NULL),
  -- 16. WHAT: COD amount is not negative.
  --     WHY:  a courier can't collect a negative amount.
  ADD CONSTRAINT "Order_cod_chk" CHECK ("codAmountMinor" >= 0),
  -- 17. WHAT: confirmed orders have all delivery and confirmation details.
  --     WHY:  booking would fail without an address or city.
  ADD CONSTRAINT "Order_confirmed_complete_chk" CHECK (
    "status" <> 'CONFIRMED' OR (
      "confirmedAt" IS NOT NULL AND "confirmedByUserId" IS NOT NULL
      AND coalesce(btrim("customerName"), '') <> ''
      AND coalesce(btrim("customerPhone"), '') <> ''
      AND coalesce(btrim("shippingAddress"), '') <> ''
      AND coalesce(btrim("cityName"), '') <> ''));

-- 18. WHAT: quantity above zero, price not negative.
--     WHY:  keeps order totals correct.
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_values_chk"
  CHECK ("quantity" > 0 AND "unitPriceMinor" >= 0);

ALTER TABLE "Shipment"
  -- 19. WHAT: shipments use courier integrations only.
  --     WHY:  a parcel can't be booked through WhatsApp.
  ADD CONSTRAINT "Shipment_courier_chk" CHECK ("integrationCategory" = 'COURIER'),
  -- 20. WHAT: a booked shipment has a tracking number.
  --     WHY:  otherwise you can't track the parcel.
  ADD CONSTRAINT "Shipment_booked_has_tracking_chk"
    CHECK ("bookingStatus" <> 'BOOKED' OR "trackingNumber" IS NOT NULL),
  -- 21. WHAT: delivery status changes only after booking.
  --     WHY:  an unbooked parcel can't be "Delivered".
  ADD CONSTRAINT "Shipment_delivery_needs_booking_chk"
    CHECK ("deliveryStatus" = 'PENDING' OR "bookingStatus" = 'BOOKED');

-- 22. WHAT: amount not negative, period ends after it starts.
--     WHY:  keeps billing records valid.
ALTER TABLE "SubscriptionPayment" ADD CONSTRAINT "SubscriptionPayment_values_chk"
  CHECK ("amountMinor" >= 0 AND "periodEnd" > "periodStart");

-- 23. WHAT: retry count is not negative.
--     WHY:  a small safety net against worker bugs.
ALTER TABLE "WebhookEvent" ADD CONSTRAINT "WebhookEvent_attempts_chk"
  CHECK ("attempts" >= 0);