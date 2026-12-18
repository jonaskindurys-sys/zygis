CREATE TABLE hikes (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, route TEXT NOT NULL, tasks TEXT NOT NULL,
 total REAL NOT NULL, radius INTEGER NOT NULL, phone TEXT NOT NULL DEFAULT '',
 recipient TEXT NOT NULL DEFAULT '', channel TEXT NOT NULL DEFAULT 'inbox', destination TEXT NOT NULL DEFAULT '',
 published INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, published_at INTEGER
);
--> statement-breakpoint
CREATE TABLE participants (
 id TEXT PRIMARY KEY, hike_id TEXT NOT NULL REFERENCES hikes(id), token_hash TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL, started_at INTEGER NOT NULL, stage INTEGER NOT NULL DEFAULT 0,
 arrived_at INTEGER, finished_at INTEGER
);
--> statement-breakpoint
CREATE INDEX participants_hike_finish ON participants(hike_id, finished_at);
--> statement-breakpoint
CREATE TABLE progression (
 participant_id TEXT NOT NULL REFERENCES participants(id), kind TEXT NOT NULL, stage INTEGER NOT NULL,
 happened_at INTEGER NOT NULL, PRIMARY KEY(participant_id, kind, stage)
);
--> statement-breakpoint
CREATE TABLE help_requests (
 id TEXT PRIMARY KEY, hike_id TEXT NOT NULL REFERENCES hikes(id), participant_id TEXT NOT NULL REFERENCES participants(id),
 name TEXT NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL, fixed_at INTEGER NOT NULL, accuracy REAL,
 sent_at INTEGER NOT NULL, channel TEXT NOT NULL, status TEXT NOT NULL, read_at INTEGER
);
--> statement-breakpoint
CREATE INDEX help_by_hike ON help_requests(hike_id,sent_at);
