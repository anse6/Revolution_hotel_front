import { Bell } from "lucide-react";

const Notification = () => {
  return (
    <div className="relative text-white">
      <div className="p-1 rounded-full">
        <Bell className="text-purple-800 w-6 h-6 cursor-pointer" />
      </div>
    </div>
  );
};

export default Notification;
