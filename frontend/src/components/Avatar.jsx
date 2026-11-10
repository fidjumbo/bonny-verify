
import { Link } from "react-router-dom";

export default function Avatar({
  user,
  size = "md",
  showName = true,
  className = "",
}) {
  if (!user) return null;

  const userId = user._id || user.id;

  const name =
    [
      user.firstName,
      user.middleName,
      user.surname,
    ]
      .filter(Boolean)
      .join(" ") ||
    user.fullName ||
    user.name ||
    "User";

  const image =
    user.profilePictureUrl ||
    user.profilePicture ||
    user.avatar ||
    "";

  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-lg",
  };

  const avatar = (
    <div
      className={`flex items-center gap-2 ${className}`}
    >
      {image ? (
        <img
          src={image}
          alt={name}
          className={`${sizes[size] || sizes.md} shrink-0 rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${sizes[size] || sizes.md} flex shrink-0 items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-600`}
        >
          {name.charAt(0).toUpperCase()}
        </div>
      )}

      {showName && (
        <span className="truncate font-medium text-gray-900">
          {name}
        </span>
      )}
    </div>
  );

  if (!userId) return avatar;

  return (
    <Link
      to={`/profile/${userId}`}
      className="inline-flex max-w-full"
    >
      {avatar}
    </Link>
  );
}
