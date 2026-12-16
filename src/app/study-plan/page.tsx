import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import StudyPlanClient from './StudyPlanClient';

export default function StudyPlanPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#f8fafc]">
            <Navbar />
            <StudyPlanClient />
            <Footer />
        </div>
    );
}
