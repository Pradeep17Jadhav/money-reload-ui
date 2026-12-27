import TasksRoutePage from "./TasksRoutePage";

const title = "Tasks - MoneyReload";
const description = "Your bills, reminders and due dates on one calendar.";

export const metadata = {
  title,
  description,
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    description,
  },
};

export default TasksRoutePage;
