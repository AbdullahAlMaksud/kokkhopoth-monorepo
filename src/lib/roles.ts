export const roleNames = {
  owner: "মালিক",
  editor: "সম্পাদক",
  viewer: "পর্যবেক্ষক",
  disabled: "বন্ধ",
} as const;
export type Role = keyof typeof roleNames;
export type MemberRole = Exclude<Role, "owner">;
export type ActiveRole = Exclude<Role, "disabled">;
export type Person = {
  id: string;
  email: string;
  name: string;
  role: MemberRole;
};
export function canVisit(role: ActiveRole, path: string) {
  if (path === "/admin/team") return role === "owner";
  if (path === "/admin/views" || path === "/admin/account") return true;
  return role !== "viewer";
}
export function defaultPage(role: ActiveRole) {
  return role === "viewer" ? "/admin/views" : "/admin/posts";
}
