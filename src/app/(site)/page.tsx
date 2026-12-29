import Contact from '@/components/sections/Contact';
import Hero from '@/components/sections/Hero';
import OffTheClock from '@/components/sections/OffTheClock';
import RightNow from '@/components/sections/RightNow';
import ThingsIDo from '@/components/sections/ThingsIDo';
import WorkStrip from '@/components/sections/WorkStrip';

export default function Home() {
	return (
		<>
			<Hero />
			<WorkStrip />
			<RightNow />
			<ThingsIDo />
			<OffTheClock />
			<Contact />
		</>
	);
}
