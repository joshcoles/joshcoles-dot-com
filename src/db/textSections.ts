import type pg from 'pg';
import {
	type TextSection,
	type TextSectionForm,
	type TextSectionKey,
	textSections,
} from '@/admin/textSections';
import { sectionSchemas } from '@/content/schemas';

/** Reads and saves the text sections, whose fields all live in one row's JSON. */

type Json = { [key: string]: unknown };

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;

function toForm(key: TextSectionKey, row: { version: string; content: Json }): TextSectionForm {
	const section: TextSection = textSections[key];
	const values = section.fields.map(({ name }) => {
		const value = name
			.split('.')
			.reduce<unknown>(
				(part, step) => (isObject(part) ? part[step] : undefined),
				row.content,
			);
		return [name, typeof value === 'string' ? value : ''];
	});
	return { version: row.version, values: Object.fromEntries(values) };
}

/** The section's JSON with the form's values put in. Anything the form doesn't have is kept. */
function withValues(key: TextSectionKey, content: Json, values: Record<string, string>): Json {
	const section: TextSection = textSections[key];
	const result = structuredClone(content);
	for (const { name, omitEmpty } of section.fields) {
		const steps = name.split('.');
		const last = steps.pop() ?? name;
		let target = result;
		for (const step of steps) {
			const next = isObject(target[step]) ? target[step] : {};
			target[step] = next;
			target = next;
		}
		if (omitEmpty && values[name] === '') delete target[last];
		else target[last] = values[name];
	}
	return result;
}

export async function readTextSection(
	pool: pg.Pool,
	key: TextSectionKey,
): Promise<TextSectionForm> {
	const { rows } = await pool.query<{ version: string; content: Json }>(
		'select updated_at::text as version, content from sections where key = $1',
		[key],
	);
	if (rows.length === 0) throw new Error(`The ${key} section is missing.`);
	return toForm(key, rows[0]);
}

/**
 * Saves the section and returns it as saved. Returns null, changing nothing, if it was edited
 * somewhere else since the form was opened.
 */
export async function writeTextSection(
	pool: pg.Pool,
	key: TextSectionKey,
	form: TextSectionForm,
): Promise<TextSectionForm | null> {
	const client = await pool.connect();
	try {
		await client.query('begin');
		// `for update` locks the row until this transaction ends, so the content can't change between
		// reading it here and writing it below.
		const current = await client.query<{ content: Json }>(
			`select content from sections
			where key = $1 and updated_at = $2::timestamptz
			for update`,
			[key, form.version],
		);
		if (current.rows.length === 0) {
			await client.query('rollback');
			return null;
		}

		const content = withValues(key, current.rows[0].content, form.values);
		// The site checks this when it reads the section, so never store something it would refuse.
		sectionSchemas[key].parse(content);

		const saved = await client.query<{ version: string; content: Json }>(
			`update sections set content = $2 where key = $1
			returning updated_at::text as version, content`,
			[key, JSON.stringify(content)],
		);
		await client.query('commit');
		return toForm(key, saved.rows[0]);
	} catch (error) {
		await client.query('rollback').catch(() => {});
		throw error;
	} finally {
		client.release();
	}
}
