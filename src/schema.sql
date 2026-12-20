CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('superadmin','admin','technician')));
CREATE TABLE IF NOT EXISTS clients (id SERIAL PRIMARY KEY, name TEXT NOT NULL, contact TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE TABLE IF NOT EXISTS client_access (client_id INTEGER REFERENCES clients ON DELETE CASCADE, user_id INTEGER REFERENCES users ON DELETE CASCADE, PRIMARY KEY(client_id,user_id));
CREATE TABLE IF NOT EXISTS sites (id SERIAL PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients, name TEXT NOT NULL, address TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS sites_client_idx ON sites(client_id);
CREATE TABLE IF NOT EXISTS plans (id SERIAL PRIMARY KEY, site_id INTEGER NOT NULL REFERENCES sites, name TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('network','cctv')), diagram JSONB NOT NULL DEFAULT '{"nodes":[],"edges":[]}', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS plans_site_idx ON plans(site_id);
CREATE TABLE IF NOT EXISTS equipment (id SERIAL PRIMARY KEY, site_id INTEGER NOT NULL REFERENCES sites, name TEXT NOT NULL, kind TEXT NOT NULL, ip TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS equipment_site_idx ON equipment(site_id);
CREATE TABLE IF NOT EXISTS uploads (id SERIAL PRIMARY KEY, site_id INTEGER NOT NULL REFERENCES sites, user_id INTEGER NOT NULL REFERENCES users, original_name TEXT NOT NULL, stored_name TEXT NOT NULL UNIQUE, mime TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
CREATE INDEX IF NOT EXISTS uploads_site_idx ON uploads(site_id);
CREATE TABLE IF NOT EXISTS sessions (sid VARCHAR NOT NULL PRIMARY KEY, sess JSON NOT NULL, expire TIMESTAMP(6) NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_expire_idx ON sessions(expire);

ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK(role IN ('superadmin','admin','technician'));

ALTER TABLE clients ADD COLUMN IF NOT EXISTS profile jsonb NOT NULL DEFAULT '{}';
ALTER TABLE sites ADD COLUMN IF NOT EXISTS profile jsonb NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS project_stages (name text PRIMARY KEY, position integer NOT NULL);
INSERT INTO project_stages
SELECT name, position FROM unnest(ARRAY['Enquiry','Site survey required','Site survey completed',
'Design in progress','Costing','Quotation submitted','Awaiting approval','Approved','Procurement',
'Scheduled','Installation in progress','Testing','Snagging','Awaiting handover','Completed','On hold',
'Cancelled','Archived']) WITH ORDINALITY AS stage(name,position) ON CONFLICT DO NOTHING;

CREATE SEQUENCE IF NOT EXISTS project_serial;
CREATE TABLE IF NOT EXISTS projects (
 id serial PRIMARY KEY,
 reference text UNIQUE NOT NULL DEFAULT ('NDX-' || to_char(now() AT TIME ZONE 'Africa/Johannesburg','YYYY')
   || '-' || to_char(nextval('project_serial'),'FM9999999999999990000')),
 site_id integer NOT NULL REFERENCES sites,
 name text NOT NULL,
 status text NOT NULL REFERENCES project_stages,
 details jsonb NOT NULL DEFAULT '{}',
 revision integer NOT NULL DEFAULT 1,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_site ON projects(site_id);
CREATE TABLE IF NOT EXISTS project_events (
 id serial PRIMARY KEY, project_id integer NOT NULL REFERENCES projects,
 actor integer NOT NULL REFERENCES users, occurred timestamptz NOT NULL DEFAULT now(),
 action text NOT NULL, snapshot jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS project_history ON project_events(project_id,id);
CREATE TABLE IF NOT EXISTS tasks (
 id serial PRIMARY KEY, project_id integer NOT NULL REFERENCES projects,
 title text NOT NULL, owner_id integer REFERENCES users,
 due date, priority text NOT NULL DEFAULT 'Normal',
 state text NOT NULL DEFAULT 'Open' CHECK(state IN ('Open','In progress','Blocked','Review','Done')),
 reason text NOT NULL DEFAULT '', minutes integer NOT NULL DEFAULT 0 CHECK(minutes>=0),
 equipment_id integer REFERENCES equipment, phase text,
 UNIQUE(project_id,equipment_id,phase)
);
CREATE TABLE IF NOT EXISTS project_items (
 id serial PRIMARY KEY, project_id integer NOT NULL REFERENCES projects,
 label text NOT NULL, quantity integer NOT NULL CHECK(quantity>0),
 unit_cost numeric(14,2) CHECK(unit_cost>=0), supplied boolean NOT NULL DEFAULT false,
 equipment_id integer REFERENCES equipment, UNIQUE(project_id,equipment_id)
);

CREATE TABLE IF NOT EXISTS surveys (
 project_id integer PRIMARY KEY REFERENCES projects,
 drawing jsonb NOT NULL, revision integer NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS quotations (
 id serial PRIMARY KEY, project_id integer NOT NULL REFERENCES projects,
 issued timestamptz NOT NULL DEFAULT now(), expires date NOT NULL,
 snapshot jsonb NOT NULL, decision text CHECK(decision IN ('Accepted','Rejected')),
 evidence text, decided timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS one_accepted_quote ON quotations(project_id) WHERE decision='Accepted';
CREATE INDEX IF NOT EXISTS quote_project ON quotations(project_id,id);
CREATE TABLE IF NOT EXISTS deliveries (
 project_id integer NOT NULL REFERENCES projects, item_id integer PRIMARY KEY REFERENCES project_items,
 supplier text NOT NULL, purchase_order text NOT NULL, ordered integer NOT NULL CHECK(ordered>=0),
 received integer NOT NULL CHECK(received BETWEEN 0 AND ordered), expected date
);
CREATE TABLE IF NOT EXISTS installed_assets (
 project_id integer NOT NULL REFERENCES projects, equipment_id integer PRIMARY KEY REFERENCES equipment,
 serial_number text UNIQUE NOT NULL, installed date NOT NULL, warranty date,
 service_due date NOT NULL, location text NOT NULL,
 CHECK(service_due>=installed AND (warranty IS NULL OR warranty>=installed))
);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS checks jsonb NOT NULL DEFAULT '[]';
