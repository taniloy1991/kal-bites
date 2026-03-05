import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav";

const AppLayout = () => {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-background">
      <main className="pb-28">
        <Outlet />
      </main>
      <div className="pb-20 text-center py-3 text-[10px] text-muted-foreground">
        Designed and Developed by: Tanvir Ahmed Niloy
        <br />
        <a href="mailto:taniloy334@gmail.com" className="underline">taniloy334@gmail.com</a>
      </div>
      <BottomNav />
    </div>
  );
};

export default AppLayout;
