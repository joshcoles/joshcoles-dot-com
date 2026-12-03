import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
	apiKey: 'AIzaSyB-4P06QufSahjA9DeL8i7dkgHkOMPZ_pw',
	authDomain: 'portfolio-site-5672a.firebaseapp.com',
	projectId: 'portfolio-site-5672a',
	storageBucket: 'portfolio-site-5672a.appspot.com',
	messagingSenderId: '243100634534',
	appId: '1:243100634534:web:4cd00e40fedbc15e79d367',
	measurementId: 'G-EMW78LM3NM',
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export default { app, analytics };
