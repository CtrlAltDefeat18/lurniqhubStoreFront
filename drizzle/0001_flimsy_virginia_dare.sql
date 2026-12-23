CREATE TABLE `node_heartbeats` (
	`node_id` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`tier` text NOT NULL,
	`power_watts` integer NOT NULL,
	`sim_sessions` integer NOT NULL,
	`sync_mode` text NOT NULL,
	`status` text NOT NULL,
	`last_seen_at` text NOT NULL
);
