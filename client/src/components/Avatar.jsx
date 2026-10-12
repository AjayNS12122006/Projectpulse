export default function Avatar({ user, size = "h-10 w-10", text = "text-sm" }) {
  if (user?.profileImage) {
    return (
      <img
        src={user.profileImage}
        alt={user.name || ""}
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    );
  }
  return (
    <div
      className={`${size} ${text} flex shrink-0 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white`}
    >
      {user?.name?.[0]?.toUpperCase()}
    </div>
  );
}