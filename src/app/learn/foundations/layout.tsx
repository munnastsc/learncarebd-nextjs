import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import FoundationsNav from './FoundationsNav';

export default function FoundationsLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <FoundationsNav />
            <div className="flex-1">{children}</div>
            <Footer />
        </div>
    );
}
