-- The "Right now" section no longer shows an "Updated December 2026" line. `-` removes a key from a
-- jsonb object, and does nothing if it isn't there.
update sections
set content = content - 'updated'
where key = 'rightNow';
