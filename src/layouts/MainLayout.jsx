import { Outlet } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FC] text-[#19152B]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}
