/** Shows any piece of content, read-only. Phase 4 replaces it with a form for each section. */
export default function ContentView({ value }: { value: unknown }) {
	if (Array.isArray(value)) {
		return (
			<ol className="flex flex-col gap-3">
				{value.map((item, index) => (
					<li key={index} className="rounded-xl border-[1.5px] border-line/60 p-4">
						<ContentView value={item} />
					</li>
				))}
			</ol>
		);
	}

	if (typeof value === 'object' && value !== null) {
		return (
			<dl className="flex flex-col gap-4">
				{Object.entries(value)
					.filter(([, field]) => field !== undefined)
					.map(([name, field]) => (
						<div key={name}>
							<dt className="mb-1 text-sm font-bold text-label">{name}</dt>
							<dd>
								<ContentView value={field} />
							</dd>
						</div>
					))}
			</dl>
		);
	}

	if (value === '') return <span className="text-sand italic">Empty</span>;
	return <span className="break-words text-cream">{String(value)}</span>;
}
