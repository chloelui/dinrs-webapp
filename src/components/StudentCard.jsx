import { Link } from "react-router-dom";

function StudentCard({ student, isConnected, isPending, onToggleConnect }) {
  const meta = `${student.year} · ${student.major}`;

  return (
    <article className="student-card">
      <Link to={`/students/${student.id}`} className="avatar" aria-label={`View ${student.name}'s profile`}>
        {student.profilePicture ? (
          <img src={student.profilePicture} alt="" />
        ) : (
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="31" r="11" />
            <path d="M16 80 C16 58 28 48 40 48 C52 48 64 58 64 80 Z" />
          </svg>
        )}
      </Link>

      <h2 className="student-name">
        <Link
          to={`/students/${student.id}`}
          className="student-card-link"
          title={student.name}
        >
          {student.name}
        </Link>
      </h2>
      <p className="student-meta" title={meta}>{meta}</p>

      <button
        className={`btn-connect${isConnected ? " connected" : ""}${isPending ? " pending" : ""}`}
        onClick={() => onToggleConnect(student.id)}
      >
        {isConnected ? "Connected" : isPending ? "Pending" : "Connect"}
      </button>
    </article>
  );
}

export default StudentCard;