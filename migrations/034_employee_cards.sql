CREATE TABLE fx_employee_cards (
 account_id text NOT NULL REFERENCES fx_app_users(id) ON DELETE CASCADE,
 card_id uuid NOT NULL,
 name text NOT NULL,
 role text NOT NULL,
 phone text NOT NULL DEFAULT '',
 village text NOT NULL DEFAULT '',
 photos jsonb NOT NULL DEFAULT '[]',
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(account_id,card_id)
);