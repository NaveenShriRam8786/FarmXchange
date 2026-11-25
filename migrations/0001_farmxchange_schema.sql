CREATE TABLE equipment (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  model TEXT NOT NULL DEFAULT '',
  owner_name TEXT NOT NULL,
  price NUMERIC(12,2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'day',
  deposit NUMERIC(12,2) NOT NULL DEFAULT 0,
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.5,
  location TEXT NOT NULL DEFAULT 'Coimbatore',
  distance_km NUMERIC(6,1) NOT NULL DEFAULT 5,
  status TEXT NOT NULL DEFAULT 'Available',
  image_url TEXT NOT NULL DEFAULT '',
  image_credit TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  condition_label TEXT NOT NULL DEFAULT 'Good',
  capacity TEXT NOT NULL DEFAULT '',
  operator_included BOOLEAN NOT NULL DEFAULT false,
  fuel_included BOOLEAN NOT NULL DEFAULT false,
  delivery_available BOOLEAN NOT NULL DEFAULT true,
  delivery_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_equipment_category ON equipment(category);
CREATE INDEX idx_equipment_status ON equipment(status);
CREATE TABLE bookings (
  id BIGSERIAL PRIMARY KEY,
  equipment_id BIGINT NOT NULL REFERENCES equipment(id),
  farmer_name TEXT NOT NULL,
  farmer_role TEXT NOT NULL DEFAULT 'Farmer',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1,
  location TEXT NOT NULL DEFAULT '',
  operation TEXT NOT NULL DEFAULT '',
  base_amount NUMERIC(12,2) NOT NULL,
  delivery_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
  security_deposit NUMERIC(12,2) NOT NULL DEFAULT 0,
  platform_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  payment_status TEXT NOT NULL DEFAULT 'Not paid',
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  completed_at TIMESTAMP
);
CREATE INDEX idx_bookings_equipment_dates ON bookings(equipment_id,start_date,end_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings(id),
  farmer_name TEXT NOT NULL,
  equipment_name TEXT NOT NULL,
  rental_date DATE NOT NULL,
  gross_amount NUMERIC(12,2) NOT NULL,
  commission NUMERIC(12,2) NOT NULL DEFAULT 0,
  deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
  net_amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Paid',
  transaction_ref TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_transactions_date ON transactions(rental_date);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE TABLE messages (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT REFERENCES bookings(id),
  sender_role TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE TABLE reviews (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id),
  equipment_id BIGINT NOT NULL REFERENCES equipment(id),
  reviewer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE TABLE payouts (
  id BIGSERIAL PRIMARY KEY,
  amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Processing',
  payout_ref TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  role TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);