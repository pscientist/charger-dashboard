import Dashboard from "./dashboard";
import { homes } from "./data";

export default function Page() {
  return <Dashboard homes={homes} />;
}
