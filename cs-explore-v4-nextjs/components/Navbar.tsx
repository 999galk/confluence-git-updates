import Image from 'next/image';
import Link from 'next/link';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import LogoutButton from '@/components/LogoutButton';

interface NavbarProps {
  isPublic: boolean;
}

const adminUsernames = (process.env.CS_ADMIN_USERNAMES || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export default async function Navbar({ isPublic }: NavbarProps) {
  let userType: string | undefined = undefined;
  let consoleAdmin = false;
  let csxAdmin = false;
  let projects: any[] = [];
  let accounts: number[] = [];

  if (!isPublic) {
    const req = await getRequestFromHeaders();
    const session = await cachedSession(req);

    if (session) {
      try {
        userType = session.user?.type;
        const userEmail = session.user?.email?.toLowerCase() || '';

        consoleAdmin = !!session.user?.consoleAdmin;
        csxAdmin = adminUsernames.includes(userEmail);

        projects = session.projects || [];
        accounts = session.accounts || [];
      } catch {
        // Silent fail for legacy safety
      }
    }
  }

  const isAdminOrEmployee = csxAdmin || userType === 'employee';
  const adoptionPath = isAdminOrEmployee ? '/adoption-admin' : '/adoption-dashboard';
  const adoptionLabel = isAdminOrEmployee ? 'ADOPTION ADMIN' : 'ADOPTION DASHBOARD';

  return (
    <nav className="bg-[#18165f] p-0 sticky top-0 overflow-visible z-[9999] flex items-center h-[62px]">
      <Link href="/" className="flex items-center h-full pr-6 pl-10">
        <div className="h-full flex items-center">
          <Image
            src="/images/logo.png"
            alt="Company Logo"
            width={120}
            height={40}
            className="h-[40px] object-contain"
            priority
          />
        </div>
      </Link>
      <ul className="float-left flex m-0 p-0">
        {/* {userType === 'employee' && (
          <li className="relative group block float-left p-[12px_20px]">
            <a href="#" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white leading-tight">
              CS <span className="block">REPORTING</span>
            </a>
            <ul className="hidden absolute ml-[-20px] bg-[#18165f] group-hover:block">
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/reports/error-reporting" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  ERROR REPORTING
                </Link>
              </li>
              <li className="float-none p-[5px_10px]">
                <Link href="/reports/revenue-opportunity" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  REVENUE OPPORTUNITY
                </Link>
              </li>
              <li className="float-none p-[5px_10px]">
                <Link href="/reports/frustration-score" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  FRUSTRATION SCORE
                </Link>
              </li>
              <li className="float-none p-[5px_10px]">
                <Link href="/reports/csm-reports" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  CSM REPORTS
                </Link>
              </li>
            </ul>
          </li>
        )} */}
        <li className="relative group block float-left p-[12px_20px]">
          <a href="#" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
            CS <br />
            DASHBOARDS
          </a>
          <ul className="hidden absolute ml-[-20px] bg-[#18165f] group-hover:block">


            <li className="float-none p-[5px_10px]">
              <Link href="/dhi" className="block text-[14px] text-white/70 p-2 hover:text-white">
                DIGITAL HAPPINESS INDEX
              </Link>
            </li>
            <li className="float-none p-[5px_10px]">
              <Link href="/custom-dashboard" className="block text-[14px] text-white/70 p-2 hover:text-white">
                CUSTOM DASHBOARD
              </Link>
            </li>
            <li className="float-none p-[5px_10px]">
                  <Link href={adoptionPath} className="block text-[14px] text-white/70 p-2 hover:text-white">
                    {adoptionLabel}
                  </Link>
                </li>


          </ul>
        </li>

        {/* {projects.length > 0 && (
          <li className="relative group block float-left p-[12px_20px]">
            <a href="#" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              PAGE <br />
              COMPARATOR
            </a>
            <ul className="hidden absolute ml-[-20px] bg-[#18165f] group-hover:block">
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/reports/page-comparator" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  PAGE COMPARATOR
                </Link>
              </li>
            </ul>
          </li>
        )} */}

        {/* {userType === 'employee' && (
          <li className="relative group block float-left p-[12px_20px]">
            <a href="#" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              PROSERVE <br />
              PROCESSES
            </a>
            <ul className="hidden absolute ml-[-20px] bg-[#18165f] group-hover:block">
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/proserve/mission-request-form" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  MISSION REQUEST
                </Link>
              </li>
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/proserve/implementation-forms" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  IMPLEMENTATION SERVICES
                </Link>
              </li>
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/reports/ps-docs" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  PROSERVE DOCUMENTATION
                </Link>
              </li>
            </ul>
          </li>
        )} */}

        {/* {(userType === 'employee' || accounts.includes(52448)) && (
          <li className="relative group block float-left p-[12px_20px]">
            <Link href="/thg-bookings" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              THG <br />
              BOOKINGS
            </Link>
          </li>
        )} */}

        {/* {(userType === 'employee' || accounts.includes(21912)) && (
          <li className="relative group block float-left p-[12px_20px]">
            <Link href="/reports/out-of-stock-report" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              STOCK <br />
              REPORT
            </Link>
          </li>
        )} */}

        {(userType === 'employee' || accounts.includes(20978)) && (
          <li className="relative group block float-left p-[12px_20px]">
            <Link href="/reports/hsbc-report" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              HSBC <br />
              REPORT
            </Link>
          </li>
        )}

        {/* {csxAdmin && (
          <li className="relative group block float-left p-[12px_20px]">
            <a href="#" className="block text-[14px] text-white/70 uppercase min-w-[100px] hover:text-white">
              ADMIN <br />
              DASHBOARD
            </a>
            <ul className="hidden absolute ml-[-20px] bg-[#18165f] group-hover:block">
              <li className="float-none pt-[10px] pb-[5px] px-[10px]">
                <Link href="/admin-pages/email-templates" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  Email Templates
                </Link>
              </li>
              <li className="float-none p-[5px_10px]">
                <Link href="/admin-pages/activity-log" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  Activity Log
                </Link>
              </li>
              <li className="float-none p-[5px_10px]">
                <Link href="/admin-pages/kantata-missions" className="block text-[14px] text-white/70 p-2 hover:text-white">
                  Kantata Missions
                </Link>
              </li>
            </ul>
          </li>
        )} */}

        {!isPublic && (
          <li className="relative group block float-left p-[12px_20px] flex justify-center items-center">
            <LogoutButton />
          </li>
        )}
      </ul>
    </nav>
  );
}