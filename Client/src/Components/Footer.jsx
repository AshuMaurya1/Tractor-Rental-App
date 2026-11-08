import { Link } from "react-router-dom";
import { Tractor, PhoneCall, Mail, MapPin, ShieldCheck, ArrowRight } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const Footer = () => {
  const { language = 'en', user } = useAppContext();

  const handleFooterLinkClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const role = user?.role || 'public';
  const isOwnerRole = role === 'owner';
  const isAdminRole = role === 'admin';
  const isFarmerRole = role === 'farmer';

  const linkSections = isAdminRole
    ? [
        {
          title: language === 'hi' ? 'प्रबंधन' : 'Management',
          links: [
            { label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', href: '/admin/dashboard' },
            { label: language === 'hi' ? 'उपयोगकर्ता' : 'Users', href: '/admin/dashboard' },
            { label: language === 'hi' ? 'बुकिंग' : 'Bookings', href: '/admin/dashboard' },
            { label: language === 'hi' ? 'ट्रैक्टर' : 'Tractors', href: '/admin/dashboard' },
          ],
        },
        {
          title: language === 'hi' ? 'सुरक्षा' : 'Security',
          links: [
            { label: language === 'hi' ? 'प्रशासन लॉग' : 'Admin Logs', href: '/admin/dashboard' },
            { label: language === 'hi' ? 'समायोजन' : 'Settings', href: '/admin/dashboard' },
            { label: language === 'hi' ? 'कर्मचारी सहायता' : 'Support Desk', href: '/' },
            { label: language === 'hi' ? 'नीतियां' : 'Policies', href: '/' },
          ],
        },
      ]
    : isOwnerRole
      ? [
          {
            title: language === 'hi' ? 'प्रबंधन' : 'Operations',
            links: [
              { label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', href: '/owner/dashboard' },
              { label: language === 'hi' ? 'ट्रैक्टर जोड़ें' : 'Add Tractor', href: '/owner/add-tractor' },
              { label: language === 'hi' ? 'प्रबंधन' : 'Manage Fleet', href: '/owner/manage-tractor' },
              { label: language === 'hi' ? 'बुकिंग' : 'Bookings', href: '/owner/manage-booking' },
            ],
          },
          {
            title: language === 'hi' ? 'सहायता' : 'Support',
            links: [
              { label: language === 'hi' ? 'आय रिपोर्ट' : 'Earnings', href: '/owner/earnings' },
              { label: language === 'hi' ? 'प्रोफ़ाइल' : 'Profile', href: '/owner/profile' },
              { label: language === 'hi' ? 'संदेश' : 'Notifications', href: '/owner/notifications' },
              { label: language === 'hi' ? 'कॉल सपोर्ट' : 'Call Support', href: '/' },
            ],
          },
        ]
      : isFarmerRole
        ? [
            {
              title: language === 'hi' ? 'मेरी सेवाएँ' : 'My Services',
              links: [
                { label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', href: '/farmer/dashboard' },
                { label: language === 'hi' ? 'मेरी बुकिंग' : 'My Bookings', href: '/mybooking' },
                { label: language === 'hi' ? 'सभी ट्रैक्टर' : 'Browse Tractors', href: '/tractor' },
                { label: language === 'hi' ? 'खोजें' : 'Explore', href: '/explore-tractor' },
              ],
            },
            {
              title: language === 'hi' ? 'सहायता' : 'Support',
              links: [
                { label: language === 'hi' ? 'कृषि सहायता' : 'Agri Help', href: '/' },
                { label: language === 'hi' ? 'प्रश्न' : 'FAQs', href: '/' },
                { label: language === 'hi' ? 'शेड्यूलिंग' : 'Scheduling', href: '/mybooking' },
                { label: language === 'hi' ? 'सम्पर्क' : 'Contact', href: '/' },
              ],
            },
          ]
        : [
            {
              title: language === 'hi' ? 'कृषि फ्लीट' : 'Agri Fleet',
              links: [
                { label: language === 'hi' ? 'मुख्य पृष्ठ' : 'Home', href: '/' },
                { label: language === 'hi' ? 'सभी ट्रैक्टर' : 'All Tractors', href: '/tractor' },
                { label: language === 'hi' ? 'मेरी बुकिंग' : 'My Reservations', href: '/mybooking' },
                { label: language === 'hi' ? 'मालिक डैशबोर्ड' : 'Partner Dashboard', href: '/owner' },
              ],
            },
            {
              title: language === 'hi' ? 'प्रमुख कृषि हब' : 'Regional Hubs',
              links: [
                { label: 'Sonbhadra Agri Hub', href: '/tractor' },
                { label: 'Gorakhpur Fleet Center', href: '/tractor' },
                { label: 'Varanasi Custom Hiring Hub', href: '/tractor' },
                { label: 'Prayagraj Machinery Depot', href: '/tractor' },
              ],
            },
          ];

  return (
    <footer className="mt-12 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 pb-8 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
          <div className="space-y-4">
            <Link to='/' className='flex items-center gap-3'>
              <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm'>
                <Tractor className='h-5 w-5' />
              </div>
              <div>
                <div className='text-lg font-black tracking-tight text-slate-900'>TractorRental</div>
                <div className='text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700'>
                  {language === 'hi' ? 'भारतीय कृषि यंत्र नेटवर्क' : 'India Agri Fleet'}
                </div>
              </div>
            </Link>

            <p className='max-w-md text-sm leading-6 text-slate-600'>
              {language === 'hi'
                ? 'कृषकों और पार्टनर शिपिंग नेटवर्क के बीच भरोसेमंद, पारदर्शी और तेज़ ट्रैक्टर किराये की सेवा।'
                : 'Trusted machinery rental support for farmers, fleet operators, and partner owners with transparent pricing and verified equipment.'}
            </p>

            <div className='flex flex-wrap items-center gap-3 text-xs text-slate-500'>
              <span className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5'>
                <ShieldCheck className='h-3.5 w-3.5 text-emerald-600' />
                {language === 'hi' ? 'सत्यापित फ्लीट' : 'Verified Fleet'}
              </span>
              <span className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5'>
                <ArrowRight className='h-3.5 w-3.5 text-blue-600' />
                {language === 'hi' ? 'तत्काल सेवा' : 'Fast Support'}
              </span>
            </div>
          </div>

          {linkSections.map((section, index) => (
            <div key={index} className='space-y-3'>
              <h3 className='text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500'>{section.title}</h3>
              <ul className='space-y-2 text-sm text-slate-600'>
                {section.links.map((link, i) => (
                  <li key={i}>
                    <Link to={link.href} onClick={handleFooterLinkClick} className='transition-colors hover:text-blue-700'>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className='border-t border-slate-200 pt-5 text-sm text-slate-500'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4'>
              <p className='flex items-center gap-2'>
                <PhoneCall className='h-3.5 w-3.5 text-slate-400' />
                <span>1800-2026-AGRI</span>
              </p>
              <p className='flex items-center gap-2'>
                <Mail className='h-3.5 w-3.5 text-slate-400' />
                <span>support@tractorrental.in</span>
              </p>
            </div>

            <p className='flex items-center gap-2'>
              <MapPin className='h-3.5 w-3.5 text-slate-400' />
              <span>Sonbhadra, Uttar Pradesh</span>
            </p>
          </div>

          <div className='mt-4 flex flex-col gap-1 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between'>
            <p>© 2026 TractorRental India Private Limited.</p>
            <p>All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
