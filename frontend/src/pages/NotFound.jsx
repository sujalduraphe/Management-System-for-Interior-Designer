import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="p-10 text-center">
      <h1>Page not found</h1>
      <Link to="/" className="link">
        Go home
      </Link>
    </div>
  );
}
