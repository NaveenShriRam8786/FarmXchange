CREATE TABLE fx_checkout_slips (
 account_id text NOT NULL REFERENCES fx_app_users(id) ON DELETE CASCADE,
 booking_ref text NOT NULL, machine text NOT NULL, locality text NOT NULL,
 rental_day date NOT NULL, total numeric(14,2) NOT NULL,
 PRIMARY KEY(account_id, booking_ref)
);