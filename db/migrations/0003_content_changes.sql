-- Remembers when the site's content last changed, so a server that wasn't running at the time knows
-- its saved pages are out of date (see src/db/contentChanges.ts).
--
-- A trigger keeps it current, so it works for any change: the admin, a script, or SQL typed into
-- Neon's editor.

create table content_changes (
	-- Always true, and it's the primary key, so there can only ever be one row.
	only_row boolean primary key default true check (only_row),
	changed_at timestamptz not null
);

insert into content_changes (changed_at) values (now());

create function record_content_change() returns trigger
	language plpgsql
as $$
begin
	-- clock_timestamp() is the actual time. now() is when the transaction started.
	update content_changes set changed_at = clock_timestamp();
	return null;
end;
$$;

-- `for each statement` runs the function once per insert, update or delete, however many rows it
-- touches. (The updated_at triggers are `for each row`, since they change the row itself.)
create trigger record_content_change after insert or update or delete on sections
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on media
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on section_images
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on links
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on employers
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on status_cards
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on activities
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on activity_tags
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on roles
	for each statement execute function record_content_change();
create trigger record_content_change after insert or update or delete on role_highlights
	for each statement execute function record_content_change();
