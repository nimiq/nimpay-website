CREATE TABLE catalog (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  active INTEGER NOT NULL
);
CREATE UNIQUE INDEX one_listing_per_scope ON catalog(scope) WHERE active = 1;

CREATE TABLE saves (
  scope TEXT NOT NULL,
  device TEXT NOT NULL,
  changed_at INTEGER NOT NULL,
  active INTEGER NOT NULL,
  PRIMARY KEY (scope, device)
) WITHOUT ROWID;
CREATE INDEX save_expiry ON saves(changed_at);

CREATE TABLE opens (
  day TEXT NOT NULL,
  scope TEXT NOT NULL,
  visitor TEXT NOT NULL,
  total INTEGER NOT NULL,
  PRIMARY KEY (day, scope, visitor)
) WITHOUT ROWID;

CREATE TABLE receipts (
  digest TEXT PRIMARY KEY,
  day TEXT NOT NULL
);
CREATE INDEX receipt_expiry ON receipts(day);

CREATE TABLE metrics (
  day TEXT NOT NULL,
  metric TEXT NOT NULL,
  segment TEXT NOT NULL,
  total INTEGER NOT NULL,
  scope TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT -1,
  PRIMARY KEY (day, metric, segment, scope, position)
) WITHOUT ROWID;

CREATE TABLE exports (
  day TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('pending', 'sent'))
);

CREATE TABLE publication (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  started_at INTEGER NOT NULL,
  generated_at INTEGER NOT NULL,
  body TEXT NOT NULL,
  etag TEXT NOT NULL
);
