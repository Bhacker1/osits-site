import { OwnerPage } from "../../../_kit/owner";
import { ClassesAdmin } from "../../_ui/ClassesAdmin";

export const metadata = { title: "Classes" };

export default function OwnerClassesPage() {
  return (
    <OwnerPage
      title="Classes"
      lede="Every session this week with its roster. Change a capacity or cancel a session and the public timetable changes with it."
    >
      <ClassesAdmin />
    </OwnerPage>
  );
}
