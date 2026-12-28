-- The first schema: everything src/content/site.ts holds today.
--
-- Two kinds of content, stored two ways:
--   * Repeating content (roles, cards, activities...) gets real tables, so the database can order
--     it, link it and check it.
--   * One-off copy (the hero headline, the contact blurb...) gets one row per section in
--     `sections`, with its fields in a jsonb column. A table per section would mean a dozen
--     one-row tables, and a migration every time a section gains a field.
--
-- The migration runner wraps this file in a transaction, so either all of it applies or none.

-- Shared pieces ---------------------------------------------------------------------------------

-- A domain is a named type with its own rule. `tone` matches the Tone type in types.ts, and every
-- table using it gets the check without repeating it.
create domain tone as text
	check (value in ('accent', 'ember', 'line', 'canvas'));

-- Keeps updated_at honest whoever writes the row: the admin, a script or a hand-typed query.
create function set_updated_at() returns trigger
	language plpgsql
as $$
begin
	new.updated_at := now();
	return new;
end;
$$;

-- About sort_order: each list has a unique constraint on it, so two items can't claim the same
-- place. `deferrable` matters when reordering. By default Postgres checks uniqueness row by row, so
-- swapping 0 and 1 fails halfway through. A deferrable constraint waits until the end of the
-- statement, or of the transaction after `set constraints all deferred`.

-- One-off copy ----------------------------------------------------------------------------------

create table sections (
	-- The same names as the keys of SiteContent in types.ts.
	key text primary key check (
		key in (
			'person', 'meta', 'hero', 'workStrip', 'rightNow', 'thingsIDo',
			'offTheClock', 'contact', 'footer', 'work', 'notFound'
		)
	),
	-- Only checked to be an object here. The fields inside are validated by Zod in the app.
	content jsonb not null check (jsonb_typeof(content) = 'object'),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- Images ----------------------------------------------------------------------------------------

-- A photo we have. The spot a photo fills (its brief and placeholder colour) belongs to the table
-- using it, because a spot can be empty and a photo can be swapped.
create table media (
	id bigint generated always as identity primary key,
	src text not null unique,
	alt text not null,
	-- CSS object-position for the crop focus, such as '60% 40%'. Null means centred.
	position text,
	-- Filled in by the upload pipeline (Phase 5). Null for the photos added by hand.
	width integer check (width > 0),
	height integer check (height > 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- Image spots that belong to a section: one for the hero, three for "Off the clock".
create table section_images (
	id bigint generated always as identity primary key,
	section_key text not null references sections (key) on delete cascade,
	-- Null shows the labelled placeholder. `restrict` blocks deleting a photo still in use.
	media_id bigint references media (id) on delete restrict,
	brief text not null,
	tone tone not null,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (section_key, sort_order) deferrable initially immediate
);

-- Links -----------------------------------------------------------------------------------------

-- Lists of links. A link belonging to one card or activity is stored on that row instead, since
-- it's never shared and should disappear with it.
create table links (
	id bigint generated always as identity primary key,
	menu text not null check (menu in ('nav', 'notFound')),
	label text not null,
	href text not null,
	external boolean not null default false,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (menu, sort_order) deferrable initially immediate
);

-- Home page lists -------------------------------------------------------------------------------

create table employers (
	id bigint generated always as identity primary key,
	name text not null,
	-- Display text such as '2020–24', not a date to calculate with.
	years text not null,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (sort_order) deferrable initially immediate
);

create table status_cards (
	id bigint generated always as identity primary key,
	tag text not null,
	tone tone not null,
	title text not null,
	body text not null,
	link_label text,
	link_href text,
	link_external boolean not null default false,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (sort_order) deferrable initially immediate,
	-- A link needs both halves: either both are set or neither is.
	constraint status_cards_link_complete check ((link_label is null) = (link_href is null))
);

create table activities (
	id bigint generated always as identity primary key,
	-- The page anchor: 'disc-golf' is what /#disc-golf jumps to.
	slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	title text not null,
	body text not null,
	link_label text,
	link_href text,
	link_external boolean not null default false,
	media_id bigint references media (id) on delete restrict,
	image_brief text not null,
	image_tone tone not null,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (sort_order) deferrable initially immediate,
	constraint activities_link_complete check ((link_label is null) = (link_href is null))
);

create table activity_tags (
	id bigint generated always as identity primary key,
	activity_id bigint not null references activities (id) on delete cascade,
	label text not null,
	highlight boolean not null default false,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (activity_id, sort_order) deferrable initially immediate
);

-- Work history ----------------------------------------------------------------------------------

create table roles (
	id bigint generated always as identity primary key,
	title text not null,
	company text not null,
	location text not null,
	-- Display text such as 'June 2025 – November 2026'.
	dates text not null,
	summary text not null,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (sort_order) deferrable initially immediate
);

create table role_highlights (
	id bigint generated always as identity primary key,
	role_id bigint not null references roles (id) on delete cascade,
	body text not null,
	sort_order integer not null check (sort_order >= 0),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	unique (role_id, sort_order) deferrable initially immediate
);

-- Triggers --------------------------------------------------------------------------------------

create trigger set_updated_at before update on sections
	for each row execute function set_updated_at();
create trigger set_updated_at before update on media
	for each row execute function set_updated_at();
create trigger set_updated_at before update on section_images
	for each row execute function set_updated_at();
create trigger set_updated_at before update on links
	for each row execute function set_updated_at();
create trigger set_updated_at before update on employers
	for each row execute function set_updated_at();
create trigger set_updated_at before update on status_cards
	for each row execute function set_updated_at();
create trigger set_updated_at before update on activities
	for each row execute function set_updated_at();
create trigger set_updated_at before update on activity_tags
	for each row execute function set_updated_at();
create trigger set_updated_at before update on roles
	for each row execute function set_updated_at();
create trigger set_updated_at before update on role_highlights
	for each row execute function set_updated_at();
