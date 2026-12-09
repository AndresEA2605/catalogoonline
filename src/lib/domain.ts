export const ROOT_DOMAIN = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "catalogoonline.com")
  .toLowerCase()
  .replace(/^\.+|\.+$/g, "");
