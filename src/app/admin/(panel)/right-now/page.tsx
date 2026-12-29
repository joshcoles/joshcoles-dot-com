import { requireAdmin } from '@/auth/session';
import { getPool } from '@/db/pool';
import { readRightNow } from '@/db/rightNow';
import RightNowEditor from './RightNowEditor';

export default async function RightNowPage() {
	await requireAdmin();

	return (
		<>
			<h1 className="mb-6 text-3xl font-bold text-cream">Right now</h1>
			<RightNowEditor initial={await readRightNow(getPool())} />
		</>
	);
}
