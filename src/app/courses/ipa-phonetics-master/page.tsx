import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import IpaPhoneticsLandingClient from './IpaPhoneticsLandingClient';

export default function IpaPhoneticsCourseLandingPage() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
            <Navbar dark />
            <IpaPhoneticsLandingClient />
            <Footer />
        </div>
    );
}
