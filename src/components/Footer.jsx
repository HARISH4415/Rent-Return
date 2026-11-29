import { ArrowUpRight, Mail, MapPin, Phone, Repeat, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t-2 border-[#FACC15] bg-white text-[#1C1917]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FACC15] text-[#1C1917]">
                <Repeat className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-[#1C1917]">
                  Rent <span className="text-[#CA8A04]">&amp;</span> Return
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B6559]">
                  Borrow First, Buy Later
                </p>
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#6B6559]">
              A trusted neighborhood peer-to-peer rental marketplace for cameras, power tools, outdoor kits, gaming gear, and everyday essentials.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE047] bg-[#FEF9C3] px-3.5 py-1.5 text-xs font-bold text-[#1C1917]">
              <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
              Deposit-Protected Local Rentals
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
              Marketplace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6B6559]">
              <li><Link to="/explore" className="hover:text-[#1C1917]">Explore Gear</Link></li>
              <li><Link to="/explore?category=cameras-photo" className="hover:text-[#1C1917]">Cameras &amp; Lenses</Link></li>
              <li><Link to="/explore?category=power-tools" className="hover:text-[#1C1917]">Power Tools</Link></li>
              <li><Link to="/explore?category=gaming-vr" className="hover:text-[#1C1917]">Gaming &amp; VR</Link></li>
              <li><Link to="/list-item" className="inline-flex items-center gap-1 font-bold text-[#B45309] hover:text-[#1C1917]">List an Item <ArrowUpRight className="h-3.5 w-3.5" /></Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
              Dashboards
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6B6559]">
              <li><Link to="/my-rentals" className="hover:text-[#1C1917]">Borrower Rentals</Link></li>
              <li><Link to="/my-listings" className="hover:text-[#1C1917]">Lender Listings</Link></li>
              <li><Link to="/returns" className="hover:text-[#1C1917]">Return Inspections</Link></li>
              <li><Link to="/wallet" className="hover:text-[#1C1917]">Wallet &amp; Payouts</Link></li>
              <li><Link to="/profile" className="hover:text-[#1C1917]">Profile &amp; ID Trust</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
              Support &amp; HQ
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#6B6559]">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#CA8A04]" />
                support@rentandreturn.app
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#CA8A04]" />
                +91 80 4123 8890
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#CA8A04]" />
                Neighborhood Peer Network
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#EFE9D5] pt-6 text-xs text-[#6B6559] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Rent &amp; Return Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Escrow Deposit Guarantee</span>
            <span>Verified Community</span>
            <span>Terms &amp; Privacy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
