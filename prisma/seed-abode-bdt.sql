-- Sample BDT pricing for storefront demo (product: abode)
UPDATE products
SET
  msrp_krw_to_bdt = 420,
  current_price_bdt = 350,
  discount_rate = 16.67,
  intl_shipping_fee = 85,
  customs_duty = 110,
  local_delivery_fee = 45,
  weight_grams = COALESCE(weight_grams, 100)
WHERE product_name = 'abode';
