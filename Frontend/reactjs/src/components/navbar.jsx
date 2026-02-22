import { MenuIcon, XIcon, ChevronDown, FileTextIcon, ImageUpIcon, FileVideo, AudioLines, LightbulbIcon, Dice1, SparkleIcon, SparklesIcon, FoldHorizontalIcon, FolderEditIcon, GalleryHorizontalEndIcon, DollarSignIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useClerk, useUser, UserButton, useAuth } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import api from '../configs/axios';
import { toast } from "react-hot-toast";


export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const { user } = useUser();
    const { openSignIn, openSignUp } = useClerk();
    const navigator = useNavigate();

    const [credits, setCredits] = useState(0);
    const { pathname } = useLocation();
    const { getToken } = useAuth();

    const links = [
        { name: 'Home', href: '/' },
        { name: 'Create', href: '/generate' },
        { name: 'Community', href: '/community' },
        { name: 'Plans', href: '/plans' },
    ];

    const getUserCredits = async () => {
        try {
            const token = await getToken();
            const { data } = await api.get('/api/user/credits', { headers: { Authorization: `Bearer ${token}` } })
            setCredits(data.credits)
            
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message)
            console.log(error)
        }
    }
    useEffect(() => {
        if (user) {
            (async () => await getUserCredits())();
        }
    }, [user, pathname])

    return (
        <>
            <nav className='sticky top-0 z-50 flex w-full items-center justify-between border-b border-gray-200/70 bg-white/50 px-4 py-3.5 backdrop-blur-md md:px-16 lg:px-24'>
                <Link to='/' onClick={() => scrollTo(0, 0)}>
                    <img src='/assets/logo.svg' alt='logo' className='h-7.5 w-auto' width={205} height={48} />
                </Link>

                <div className='hidden items-center space-x-6 text-gray-700 md:flex'>
                    {links.map((link) => link.subLinks ? (
                        <div key={link.name} className='group relative' onMouseEnter={() => setOpenDropdown(link.name)} onMouseLeave={() => setOpenDropdown(null)}>
                            <div className='flex cursor-pointer items-center gap-1 hover:text-black'>
                                {link.name}
                                <ChevronDown className={`mt-px size-4 transition-transform duration-200 ${openDropdown === link.name ? 'rotate-180' : ''}`} />
                            </div>

                            <div className={`absolute top-6 left-0 z-40 w-lg rounded-md border border-gray-100 bg-white p-3 shadow-lg transition-all duration-200 ease-in-out ${openDropdown === link.name ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}>
                                <p>Explore our AI tools</p>
                                <div className='mt-3 grid grid-cols-2 gap-2'>
                                    {link.subLinks.map((sub) => (
                                        <Link to={sub.href} key={sub.name} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className='group/link flex items-center gap-2 rounded-md p-2 transition hover:bg-gray-100'>
                                            <div className='w-max gap-1 rounded-md bg-gray-800 p-2'>
                                                <sub.icon className='size-4.5 text-white transition duration-300 group-hover/link:scale-110' />
                                            </div>
                                            <div>
                                                <p className='font-medium'>{sub.name}</p>
                                                <p className='font-light text-gray-400'>{sub.description}</p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Link key={link.name} to={link.href} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className='transition hover:text-black'>
                            {link.name}
                        </Link>
                    ))}
                </div>
                {user ? (
                    <div className='flex gap-2'>
                        <button
                            onClick={() => navigator('/plans')}
                            className="rounded-full bg-gray-100 px-8 py-2.5 font-medium text-gray-800 transition hover:bg-gray-200 md:inline-block"
                        >
                            credits:{credits}
                        </button>
                        <UserButton>
                            <UserButton.MenuItems>
                                <UserButton.Action label="Generated" labelIcon={<SparklesIcon size={14} />} onClick={() => navigator('/generated')} />
                                <UserButton.Action label="My Generations" labelIcon={<FolderEditIcon size={14} />} onClick={() => navigator('/my-generations')} />
                                <UserButton.Action label="Community" labelIcon={<GalleryHorizontalEndIcon size={14} />} onClick={() => navigator('/community')} />
                                <UserButton.Action label="Plans" labelIcon={<DollarSignIcon size={14} />} onClick={() => navigator('/plans')} />

                            </UserButton.MenuItems>
                        </UserButton>

                    </div>

                ) : (
                    <div className='hidden md:flex items-center gap-3'>
                        <button onClick={() => openSignIn()} className='hidden rounded-full bg-gray-100 px-8 py-2.5 font-medium text-gray-800 transition hover:bg-gray-200 md:inline-block'>
                            Sign in
                        </button>
                        <button onClick={() => openSignUp()} className='hidden rounded-full bg-gray-900 px-8 py-2.5 font-medium text-white transition hover:opacity-90 md:inline-block'>
                            Get Started
                        </button>

                    </div>
                )}
                {!user &&
                    <button onClick={() => setIsOpen(true)} className='transition active:scale-90 md:hidden'>
                        <MenuIcon className='size-6.5' />
                    </button>
                }

            </nav>

            <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-white/20 text-lg font-medium backdrop-blur-2xl transition duration-300 md:hidden ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {links.map((link) => (
                    <div key={link.name} className='text-center'>
                        {link.subLinks ? (
                            <>
                                <button onClick={() => setOpenDropdown(openDropdown === link.name ? null : link.name)} className='flex items-center justify-center gap-1 text-gray-800'>
                                    {link.name}
                                    <ChevronDown className={`size-4 transition-transform ${openDropdown === link.name ? 'rotate-180' : ''}`} />
                                </button>
                                {openDropdown === link.name && (
                                    <div className='mt-2 flex flex-col gap-2 text-left text-sm'>
                                        {link.subLinks.map((sub) => (
                                            <Link key={sub.name} to={sub.href} className='block text-gray-600 transition hover:text-black' onClick={() => setIsOpen(false)}>
                                                {sub.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <Link to={link.href} className='block text-gray-800 transition hover:text-black' onClick={() => setIsOpen(false)}>
                                {link.name}
                            </Link>
                        )}
                    </div>
                ))}

                <button onClick={() => {
                    setIsOpen(false);
                    openSignIn();
                }} className='rounded-full bg-gray-100 px-8 py-2.5 font-medium text-gray-800 transition hover:bg-gray-200 md:inline-block'>
                    Sign in
                </button>
                <button onClick={() => { setIsOpen(false); openSignUp(); }} className='rounded-full bg-gray-900 px-8 py-2.5 font-medium text-white transition hover:opacity-90 md:inline-block'>
                    Get Started
                </button>

                <button onClick={() => setIsOpen(false)} className='rounded-md bg-gray-900 p-2 text-white ring-white active:ring-2'>
                    <XIcon />
                </button>
            </div>
        </>
    );
}
