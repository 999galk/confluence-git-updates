export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { db } from '@/lib/db/db-adoption';
import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';
import AdoptionDashboardClient from '@/components/Adoption/AdoptionDashboardClient';

interface AdoptionDashboardPageProps {
  searchParams?: Record<string, string | string[]>;
}

const AdoptionDashboardPage = async function ({
  searchParams,
}: AdoptionDashboardPageProps) {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);

  // Session/user required
  if (!session || !session.user) {
    console.warn('[AdoptionDashboard] 401 - no session/user');
    notFound();
  }

  const params = searchParams ?? {};
  const queryIdRaw = params.id;

  const queryId =
    typeof queryIdRaw === 'string'
      ? parseInt(queryIdRaw, 10)
      : Array.isArray(queryIdRaw)
        ? parseInt(queryIdRaw[0], 10)
        : undefined;

  // Use accessCustomers instead of accounts
  const accessCustomers = Array.isArray(session.user!.accessCustomers)
    ? session.user!.accessCustomers
    : [];
  const isEmployee = session.user!.type === 'employee';
  const isAdmin = session.user!.consoleAdmin === true;

  // Role gate: only employees or console admins
  if (!isEmployee && !isAdmin) {
    console.warn('[AdoptionDashboard] 401 - unauthorized role', { type: session.user!.type });
    notFound();
  }

  // Pull ONLY approved accounts (onboarded)
  const allApproved = await db.adoptionDashboardStatus.findMany({
    where: { approved: true },
    select: {
      console_account_id: true,
      salesforce_account_id: true,
      privacy_consent: true,
    },
  });

  const toInt = (v: any) => {
    const n = parseInt(String(v), 10);
    return Number.isFinite(n) ? n : undefined;
  };
  const first = <T,>(arr: T[]) => (Array.isArray(arr) && arr.length ? arr[0] : undefined);

  const approvedIds = allApproved
    .map(r => toInt(r.console_account_id))
    .filter((n): n is number => Number.isFinite(n));
  const approvedIdSet = new Set<number>(approvedIds);

  // Resolve id by role
  let idToCheck: number | undefined;

  if (isEmployee) {
    // Employees: query id OR first approved; final id must be approved
    idToCheck = queryId ?? toInt(first(allApproved)?.console_account_id);
    if (!idToCheck || !approvedIdSet.has(idToCheck)) {
      console.warn('[AdoptionDashboard] 401 - employee id not approved', { idToCheck, queryId });
      notFound();
    }
  } else {
    // Non-employee console admin:
    // query id OR first from accessCustomers; must be in BOTH accessCustomers and approved
    const fallback =
      typeof accessCustomers[0] === 'number'
        ? accessCustomers[0]
        : toInt(accessCustomers[0]);
    const requested = queryId ?? fallback;

    if (!requested) {
      console.warn('[AdoptionDashboard] 401 - consoleAdmin no candidate id');
      notFound();
    }

    const inAccessCustomers = accessCustomers.includes(requested);
    const inApproved = approvedIdSet.has(requested);

    if (!inAccessCustomers || !inApproved) {
      console.warn('[AdoptionDashboard] 401 - consoleAdmin id not allowed', {
        requested,
        inAccessCustomers,
        inApproved,
      });
      notFound();
    }

    idToCheck = requested;
  }

  // Look up chosen account in approved list
  const account = allApproved.find(
    (row) => toInt(row.console_account_id) === idToCheck
  );

  if (!account) {
    console.warn('[AdoptionDashboard] 401 - account not found in approved', { idToCheck });
    notFound();
  }

  const salesforceAccountId = account.salesforce_account_id;
  const hasPrivacyConsent = isEmployee ? true : account.privacy_consent === true;

  // NEW: allow non-employees through even if privacy consent is missing; still require SFDC id
  if (!salesforceAccountId) {
    console.warn('[AdoptionDashboard] 401 - missing SFDC', {
      idToCheck,
      hasPrivacyConsent,
      salesforceAccountId,
    });
    notFound();
  }

  // Optional: log when proceeding without consent for non-employees
  if (!isEmployee && !hasPrivacyConsent) {
    console.info('[AdoptionDashboard] proceeding without privacy consent for non-employee', {
      email: session.user!.email,
      id: idToCheck,
    });
  }

  // Optional: log final id for tracing
  console.info('[AdoptionDashboard] ALLOW', {
    email: session.user!.email,
    type: session.user!.type,
    consoleAdmin: !!session.user!.consoleAdmin,
    id: idToCheck,
    approved: true,
    privacyConsent: hasPrivacyConsent,
  });

  return (
    <AdoptionDashboardClient
      id={String(idToCheck)}
      salesforceAccountId={salesforceAccountId}
      hasPrivacyConsent={hasPrivacyConsent}
    />
  );
};

// @ts-ignore – suppress incorrect PageProps type inference for searchParams
export default AdoptionDashboardPage as any;
