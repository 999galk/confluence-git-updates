import { getRequestFromHeaders } from '@/lib/auth/getRequestFromHeaders';
import { cachedSession } from '@/lib/auth/cachedSession';

export default async function HomePage() {
  const req = await getRequestFromHeaders();
  const session = await cachedSession(req);
  const name = session.user?.firstname ?? 'User';

  return (
    <main
      className="flex flex-col items-center justify-center bg-cover bg-center bg-no-repeat relative min-h-screen pb-[80px]"
      style={{ backgroundImage: "url('/images/homeBg.jpg')" }}
    >
      <div className="app min-h-screen flex items-center justify-center">
        <div className="app-container bg-transparent">
          <div className="app-header grid grid-cols-1 lg:grid-cols-2 items-center px-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold mb-4">Welcome to CS Explore, {name}!</h1>
              <p className="text-gray-600 mb-2">
                CS Explore (CSX) is a Contentsquare platform<br />
                for new or customized projects, both internal and external.<br />
                Please use the navigation above to get started.
              </p>
              <p className="text-sm mt-2">App Version: 1.0.0</p>
            </div>
            <div className="flex justify-center">
              <img
                src="/images/homePageImg.svg"
                alt="Home Illustration"
                className="max-w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
