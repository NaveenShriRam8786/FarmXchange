CREATE TABLE fc_support_staff (
  user_id text PRIMARY KEY REFERENCES fx_app_users(id)
);
CREATE TABLE fc_support_ticket (
  id bigserial PRIMARY KEY,
  requester text NOT NULL REFERENCES fx_app_users(id),
  request_key uuid NOT NULL,
  category text NOT NULL CHECK (category IN ('Account','Booking','Payment','Cancellation','Equipment arrival','Other')),
  description text NOT NULL CHECK (length(description) BETWEEN 1 AND 3000),
  language text NOT NULL CHECK (language IN ('en','ta','ml','te','kn','hi')),
  booking_id bigint REFERENCES bookings(id),
  reservation_id bigint REFERENCES fx_catalog_reservations(id),
  inquiry_id bigint REFERENCES fx_catalog_requests(id),
  status text NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','In Progress','Resolved')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(requester,request_key),
  CHECK (num_nonnulls(booking_id,reservation_id,inquiry_id)<=1)
);
CREATE INDEX fc_support_requester ON fc_support_ticket(requester,updated_at DESC);
CREATE TABLE fc_support_update (
  id bigserial PRIMARY KEY, ticket_id bigint NOT NULL REFERENCES fc_support_ticket(id),
  author text NOT NULL REFERENCES fx_app_users(id), staff boolean NOT NULL,
  status text NOT NULL, message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);