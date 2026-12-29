import { runScript } from './database';

export default function setup() {
	runScript('migrate');
}
