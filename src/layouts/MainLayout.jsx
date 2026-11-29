import { Outlet } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFDF5] text-[#1C1917]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}
