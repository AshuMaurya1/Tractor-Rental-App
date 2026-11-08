import { ArrowRight, CheckCircle2, ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

const navLinks = [
  { label: 'About', id: 'about' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Request demo', id: 'demo' },
  { label: 'Contacts', id: 'contact' },
];

const features = [
  {
    title: 'Verified equipment',
    text: 'Every tractor is inspected for field readiness, power, and safety before it is listed.',
    icon: ShieldCheck,
  },
  {
    title: 'Fast on-field delivery',
    text: 'Reserve machines quickly through trusted hubs and get support without extra friction.',
    icon: Truck,
  },
  {
    title: 'Transparent pricing',
    text: 'Clear daily and seasonal rentals with straightforward terms and no hidden surprises.',
    icon: CheckCircle2,
  },
];

const Home = () => {
  const handleSectionClick = (event, sectionId) => {
    event.preventDefault();
    const target = document.getElementById(sectionId);

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  return (
    <div className='min-h-screen bg-[#d9d9d6] px-4 py-5 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-[1280px] overflow-hidden rounded-[30px] border border-[#cfcfcf] bg-[#f4f3f1] shadow-[0_18px_34px_rgba(15,23,42,0.08)]'>
        <header className='flex flex-col gap-4 border-b border-[#d6d3d0] bg-[#f5f5f4] px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between'>
          <div className='flex items-center justify-between gap-4'>
            <div className='text-[1.7rem] font-black tracking-[-0.05em] text-slate-900 sm:text-[1.9rem]'>AgroHub</div>

            <nav className='hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex'>
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={`#${link.id}`}
                  onClick={(event) => handleSectionClick(event, link.id)}
                  className='cursor-pointer transition hover:text-slate-900'
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className='flex w-full items-center gap-3 md:w-auto'>
            <Link
              to='/login'
              className='flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 md:flex-none'
            >
              Log In
            </Link>
            <Link
              to='/signup'
              className='flex-1 rounded-xl border border-slate-300 bg-[#efefed] px-4 py-2 text-center text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-200 md:flex-none'
            >
              Sign Up
            </Link>
          </div>
        </header>

        <main className='grid min-h-[760px] grid-cols-1 lg:grid-cols-[1.08fr_0.92fr]'>
          <section className='border-b border-[#d6d3d0] bg-[#f6f5f4] lg:border-b-0 lg:border-r'>
            <div className='flex h-full flex-col justify-between'>
              <div className='px-5 pb-8 pt-12 sm:px-8 lg:px-10'>
                <h1 className='max-w-[540px] text-[3.3rem] font-black leading-[0.9] tracking-[-0.07em] text-slate-900 sm:text-[5rem]'>
                  Bridging the gap
                  <span className='mt-2 block'>in agribusiness</span>
                </h1>

                <p className='mt-7 max-w-[520px] text-[1.08rem] leading-7 text-slate-600'>
                  Connect farmers and businesses through effortless machinery rentals and lending.
                </p>

                <div className='mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap'>
                  <Link
                    to='/signup'
                    className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#4fcf7d] px-6 py-4 text-base font-semibold text-white shadow-[0_10px_20px_rgba(46,125,72,0.18)] transition hover:bg-[#42bf6d]'>
                    Create your first announcement!
                    <ArrowRight className='h-4 w-4' />
                  </Link>
                  <Link
                    to='/login'
                    className='inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition hover:bg-slate-100'>
                    Existing user? Login
                  </Link>
                </div>

                <div className='mt-12 grid gap-4 md:grid-cols-3'>
                  {features.map(({ title, text, icon: Icon }) => (
                    <div key={title} className='rounded-2xl border border-[#d7d3d0] bg-white/80 p-4 shadow-sm'>
                      <div className='mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#ecfdf5] text-[#1d8f5f]'>
                        <Icon className='h-5 w-5' />
                      </div>
                      <h3 className='text-sm font-semibold text-slate-900'>{title}</h3>
                      <p className='mt-2 text-xs leading-5 text-slate-600'>{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className='border-t border-[#d6d3d0] px-5 py-5 sm:px-8 lg:px-10'>
                <div className='text-[2rem] font-black tracking-[-0.06em] text-slate-900'>AgroHub</div>
              </div>
            </div>
          </section>

          <section className='relative bg-[#f4f3f2]'>
            <div className='absolute inset-0 opacity-60' style={{ backgroundImage: 'linear-gradient(to right, rgba(148,163,184,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.15) 1px, transparent 1px)', backgroundSize: '96px 96px' }} />

            <div className='relative flex h-full flex-col justify-between p-5 sm:p-8 lg:p-10'>
              <div className='flex justify-center'>
                <div className='w-full max-w-[440px] rounded-[22px] border border-[#d7d3d0] bg-[#f7f7f5] p-4 shadow-[0_18px_28px_rgba(15,23,42,0.07)]'>
                  <div className='grid grid-cols-2 gap-3'>
                    <div className='rounded-xl border border-[#d9d3cf] bg-white px-3 py-2 text-sm text-slate-500'>Equipment type</div>
                    <div className='rounded-xl border border-[#d9d3cf] bg-white px-3 py-2 text-sm text-slate-500'>Model</div>
                    <div className='rounded-xl border border-[#d9d3cf] bg-white px-3 py-2 text-sm text-slate-500'>Budget</div>
                    <div className='rounded-xl border border-[#d9d3cf] bg-white px-3 py-2 text-sm text-slate-500'>Location</div>
                  </div>

                  <div className='mt-5 rounded-[16px] border border-[#d7d3d0] bg-[#dfe9dc] p-2'>
                    <div className='overflow-hidden rounded-[12px] border border-[#c7d6c5] bg-[#bfe1d2]'>
                      <img src={assets.Ace} alt='tractor' className='h-[200px] w-full object-cover object-center' />
                    </div>
                  </div>

                  <div className='mt-4 flex items-center justify-between gap-3'>
                    <div>
                      <div className='text-[1rem] font-semibold text-slate-700'>John Deere 9R 440-640</div>
                      <div className='mt-1 flex items-center gap-2 text-xs text-slate-500'>
                        <span>2024</span>
                        <span className='h-1 w-1 rounded-full bg-slate-400' />
                        <span>Plough, Disc Harrow, Seeder</span>
                      </div>
                    </div>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg border border-[#d5d1ce] bg-white text-lg text-slate-600'>✓</div>
                  </div>
                </div>
              </div>

              <div className='mt-8 flex justify-end'>
                <div className='w-full max-w-[420px] rounded-[22px] border border-[#d3d0cd] bg-[#f3f2f1] p-5 shadow-[0_12px_22px_rgba(15,23,42,0.05)]'>
                  <div className='text-center'>
                    <div className='text-[3rem] font-black leading-none tracking-[-0.08em] text-slate-900'>500+</div>
                    <div className='mt-2 text-base text-slate-600'>Deals processed</div>
                  </div>
                </div>
              </div>

              <div className='mt-8 flex items-center justify-between border-t border-[#d6d3d0] pt-4 text-sm text-slate-600'>
                <span>Terms of Use</span>
                <span>Privacy Policy</span>
              </div>
            </div>
          </section>
        </main>
      </div>

      <section id='about' className='mx-auto mt-6 max-w-[1280px] rounded-[28px] border border-[#d7d3d0] bg-[#f6f5f4] px-5 py-8 sm:px-8 lg:px-10'>
        <div className='mb-6 flex items-center justify-between gap-3'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700'>About</p>
            <h2 className='mt-2 text-3xl font-black tracking-[-0.06em] text-slate-900 sm:text-4xl'>Tractor rental made simple</h2>
          </div>
        </div>

        <div className='grid gap-5 lg:grid-cols-3'>
          <div className='rounded-2xl border border-[#d7d3d0] bg-white p-5 shadow-sm'>
            <div className='mb-3 inline-flex rounded-xl bg-emerald-100 p-2 text-emerald-700'>
              <Truck className='h-5 w-5' />
            </div>
            <h3 className='text-xl font-semibold text-slate-900'>For farmers</h3>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              Book verified tractors, combine harvesters, and field implements from trusted local owners without long delays or uncertain pricing.
            </p>
          </div>

          <div className='rounded-2xl border border-[#d7d3d0] bg-white p-5 shadow-sm'>
            <div className='mb-3 inline-flex rounded-xl bg-blue-100 p-2 text-blue-700'>
              <CheckCircle2 className='h-5 w-5' />
            </div>
            <h3 className='text-xl font-semibold text-slate-900'>For owners</h3>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              List available machinery, manage bookings, and grow recurring rental demand through a transparent, easy-to-use platform.
            </p>
          </div>

          <div className='rounded-2xl border border-[#d7d3d0] bg-white p-5 shadow-sm'>
            <div className='mb-3 inline-flex rounded-xl bg-amber-100 p-2 text-amber-700'>
              <ShieldCheck className='h-5 w-5' />
            </div>
            <h3 className='text-xl font-semibold text-slate-900'>Why AgroHub</h3>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              We simplify equipment access with verified listings, transparent daily rates, and responsive support for modern farm operations.
            </p>
          </div>
        </div>
      </section>

      <section id='faq' className='mx-auto mt-6 max-w-[1280px] rounded-[28px] border border-[#d7d3d0] bg-[#f4f3f1] px-5 py-8 sm:px-8 lg:px-10'>
        <p className='text-xs font-semibold uppercase tracking-[0.22em] text-slate-500'>FAQ</p>
        <h2 className='mt-2 text-3xl font-black tracking-[-0.06em] text-slate-900'>Everything you need to know</h2>
        <div className='mt-6 grid gap-4 md:grid-cols-3'>
          <div className='rounded-2xl border border-[#d7d3d0] bg-white p-5'>
            <h3 className='text-base font-semibold text-slate-900'>How does rental work?</h3>
            <p className='mt-2 text-sm leading-6 text-slate-600'>Choose equipment, confirm dates, and complete a secure booking with transparent pricing.</p>
          </div>
          <div className='rounded-2xl border border-[#d7d3d0] bg-white p-5'>
            <h3 className='text-base font-semibold text-slate-900'>Is the equipment verified?</h3>
            <p className='mt-2 text-sm leading-6 text-slate-600'>Yes. Each tractor and implement is checked for readiness, maintenance, and reliability before listing.</p>
          </div>
          <div id='demo' className='rounded-2xl border border-[#d7d3d0] bg-white p-5'>
            <h3 className='text-base font-semibold text-slate-900'>Need a demo?</h3>
            <p className='mt-2 text-sm leading-6 text-slate-600'>Partners can request a walkthrough to learn how to list tractors, manage bookings, and track revenue.</p>
          </div>
        </div>
      </section>

      <section id='contact' className='mx-auto mt-6 mb-8 max-w-[1280px] rounded-[28px] border border-[#d7d3d0] bg-[#0f172a] px-5 py-8 text-white sm:px-8 lg:px-10'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300'>Contact</p>
            <h2 className='mt-2 text-3xl font-black tracking-[-0.06em]'>Ready to rent smarter?</h2>
          </div>
          <Link to='/signup' className='inline-flex items-center justify-center rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300'>
            Start now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
