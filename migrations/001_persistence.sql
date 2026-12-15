CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS app_records (
  collection text NOT NULL,
  company_id text NOT NULL,
  id text NOT NULL,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection, company_id, id)
);

CREATE TABLE IF NOT EXISTS reservations (
  company_id text NOT NULL,
  id text NOT NULL,
  code text NOT NULL CHECK (code ~ '^[0-9]{6}$'),
  property_id text NOT NULL,
  check_in date NOT NULL,
  check_out date NOT NULL CHECK (check_out > check_in AND check_out - check_in <= 90),
  status text NOT NULL CHECK (status IN ('pending','confirmed','cancelled','checked_in','completed','no_show')),
  deleted_at timestamptz,
  data jsonb NOT NULL,
  PRIMARY KEY (company_id, id),
  UNIQUE (company_id, code),
  EXCLUDE USING gist (
    company_id WITH =, property_id WITH =,
    daterange(check_in, check_out, '[)') WITH &&
  ) WHERE (deleted_at IS NULL AND status NOT IN ('cancelled','no_show'))
);

CREATE TABLE IF NOT EXISTS reservation_documents (
  company_id text NOT NULL,
  document_key text NOT NULL,
  token text NOT NULL UNIQUE CHECK (token ~ '^[a-f0-9]{48}$'),
  code text NOT NULL,
  data jsonb NOT NULL,
  revoked boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (company_id, document_key)
);
CREATE INDEX IF NOT EXISTS documents_company_code ON reservation_documents(company_id, code);

CREATE TABLE IF NOT EXISTS property_images (
  id text PRIMARY KEY,
  content bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS request_limits (
  key text PRIMARY KEY,
  hits integer NOT NULL,
  expires_at timestamptz NOT NULL
);
