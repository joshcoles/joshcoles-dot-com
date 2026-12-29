import { expect, test } from './support/admin';
import { column, query } from './support/database';

const cardTitles = () => column('select title from status_cards order by sort_order');

test('cards can be added, moved and deleted', async ({ admin }) => {
	await admin.open('right-now');
	const original = await cardTitles();

	await admin.button('+ Add a card').click();
	await admin.saveRefused('Some fields need fixing');
	const card = admin.item(`Card ${original.length + 1}`);
	await card.getByLabel('Badge', { exact: true }).fill('Reading');
	await card.getByLabel('Title').fill('A book');
	await card.getByLabel('Text', { exact: true }).fill('A good one.');
	await admin.button('Move A book earlier').click();
	await admin.save();
	expect(await cardTitles()).toEqual([...original.slice(0, -1), 'A book', original.at(-1)]);

	await admin.button('Delete A book').click();
	await admin.save();
	expect(await cardTitles()).toEqual(original);
});

test('a card’s colour and link are saved', async ({ admin }) => {
	await admin.open('right-now');
	const card = admin.item('Card 1');
	await card.getByText('Brown').click();
	await card.getByLabel('Link address').fill('//elsewhere.example');
	await admin.saveRefused('Some fields need fixing');
	await card.getByLabel('Link address').fill('https://elsewhere.example');
	await admin.save();
	expect(
		await query(
			'select tone, link_href, link_external from status_cards order by sort_order limit 1',
		),
	).toEqual([{ tone: 'line', link_href: 'https://elsewhere.example', link_external: true }]);

	await card.getByRole('button', { name: /^Remove the link/ }).click();
	await admin.save();
	expect(await column('select link_href from status_cards order by sort_order limit 1')).toEqual([
		null,
	]);
});

test('lists inside a role are saved in order, and go when it’s deleted', async ({
	admin,
	page,
}) => {
	await admin.open('work-history');
	const highlightsBefore = await column('select body from role_highlights order by id');

	await admin.button('+ Add a role').click();
	const role = admin.item('Role 4');
	for (const label of ['Job title', 'Company', 'Location', 'Dates', 'Summary']) {
		await role.getByLabel(label).fill(`New ${label.toLowerCase()}`);
	}
	await role.getByRole('button', { name: '+ Add a highlight' }).click();
	await role.getByRole('textbox', { name: 'Highlight 1' }).fill('Second');
	await role.getByRole('button', { name: '+ Add a highlight' }).click();
	await role.getByRole('textbox', { name: 'Highlight 2' }).fill('First');
	await admin.button('Move First earlier').click();
	await admin.save();
	expect(
		await column(`
			select h.body from role_highlights h join roles r on r.id = h.role_id
			where r.company = 'New company' order by h.sort_order
		`),
	).toEqual(['First', 'Second']);

	await admin.button('Delete New job title').click();
	await admin.save();
	expect(await column('select body from role_highlights order by id')).toEqual(highlightsBefore);

	await page.goto('/work');
	await expect(page.getByText('New company')).toHaveCount(0);
});

test('tiles keep their photos when they move, and can’t be added or deleted', async ({ admin }) => {
	const photos = () =>
		query('select slug, media_id from activities where media_id is not null order by slug');
	const before = await photos();

	await admin.open('things-i-do');
	await expect(admin.button('+ Add a tile')).toHaveCount(0);
	await expect(admin.button('Delete Code')).toHaveCount(0);
	await admin.button('Move Code later').click();
	const design = admin.item('Tile 3');
	await design.getByRole('button', { name: '+ Add a tag' }).click();
	await design.getByRole('textbox', { name: 'Tag 1' }).fill('Jerseys');
	await design.getByLabel('Make it stand out').check();
	await admin.save();

	expect(await column('select slug from activities order by sort_order')).toEqual([
		'disc-golf',
		'code',
		'design',
		'home-and-away',
	]);
	expect(await photos()).toEqual(before);
	expect(await column("select highlight from activity_tags where label = 'Jerseys'")).toEqual([
		true,
	]);
});

test('plain lists keep at least one item', async ({ admin }) => {
	await admin.open('off-the-clock');
	await admin.button('Delete French').click();
	await expect(admin.button('Delete English')).toBeDisabled();
	await admin.button('Move Hockey earlier').click();
	await admin.save();
	expect(
		await query(
			"select content -> 'languages' as languages, content -> 'interests' ->> 1 as second from sections where key = 'offTheClock'",
		),
	).toEqual([{ languages: ['English'], second: 'Hockey' }]);
});

test('the menu and the 404 page share a table without mixing', async ({ admin }) => {
	const notFound = () =>
		column("select label from links where menu = 'notFound' order by sort_order");
	const before = await notFound();

	await admin.open('not-found');
	await expect(admin.page.getByRole('group', { name: /^Button \d/ })).toHaveCount(before.length);

	await admin.open('menu-and-footer');
	await expect(admin.page.getByRole('group', { name: /^Link \d/ })).toHaveCount(1);
	await admin.button('Delete Work History').click();
	await admin.save();
	expect(await column("select label from links where menu = 'nav'")).toEqual([]);
	expect(await notFound()).toEqual(before);
});

test('saving is refused when an item was deleted somewhere else', async ({ admin }) => {
	await admin.open('employers');
	await query("delete from employers where name = 'Widerfunnel'");
	await admin.item('Employer 1').getByLabel('Years').fill('Changed');
	await admin.saveRefused('changed somewhere else');
	expect(await column("select name from employers where years = 'Changed'")).toEqual([]);
});
