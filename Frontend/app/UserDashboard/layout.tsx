import AccountFoot from "components/UserDashboardCompo/AccountFoot";
import BottomNav from "components/UserDashboardCompo/BottomNav";

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* <div className=" w-full md:px-0"> */}
      <div className="justify-center flex flex-col gap-3 shadow-gray-500 shadow-sm mx-auto w-full md:max-w-2xl md:px-0">
        {children}
        {/* <div className="fixed bottom-0 border-b-2 border-green-600 mx-auto justify-center shadow-gray-500 shadow-sm mx-auto w-full md:max-w-2xl md:px-0"> */}
          {/* <AccountFoot /> */}
          <div className="mt-6">
             <BottomNav />
          </div>
        {/* </div> */}
      </div>
    </>
  );
}
