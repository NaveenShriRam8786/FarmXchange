ALTER TABLE fx_app_users DROP CONSTRAINT fx_app_users_role_check,
 ADD CONSTRAINT fx_app_users_role_check CHECK (role IN ('Farmer','Owner','Field'));
CREATE TABLE fx_force (
 booking bigint PRIMARY KEY REFERENCES bookings(id) ON DELETE CASCADE,
 worker text NOT NULL REFERENCES fx_app_users(id),
 duty text NOT NULL CHECK(duty IN ('Employee','In-charge','Associate')),
 wage numeric(12,2) NOT NULL CHECK(wage>=0),
 pct numeric(5,2) NOT NULL CHECK(pct BETWEEN 0 AND 100),
 decision text NOT NULL DEFAULT 'Pending',
 checked_at timestamptz,
 received_at timestamptz
);
CREATE INDEX fx_force_worker ON fx_force(worker);
